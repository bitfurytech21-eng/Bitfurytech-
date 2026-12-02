import { randomUUID } from "node:crypto";
import { databasePool, isDatabaseConfigured, queryDatabase } from "../db/pool.ts";
import { BOOTSTRAP_ADMIN_EMAIL } from "../lib/blockedUsers.ts";
import {
  addMockAuditLog,
  addMockUserNotification,
  getMockUserProfile,
  updateMockUserProfile,
} from "./inMemoryFinancialMock.ts";
import { enqueueMailEvent, getMailDeliveryStatus } from "./mailOutbox.ts";

export type AccountOwnershipType = "individual" | "joint";
export type OwnershipUpdateSource = "dashboard_settings" | "registration" | "admin_panel";

export interface AccountOwnershipState {
  accountType: AccountOwnershipType;
  jointHolderName: string;
  jointHolderEmail: string;
  jointActivatedAt: string | null;
}

export interface JointNotificationSummary {
  triggered: boolean;
  primarySent: boolean;
  coHolderSent: boolean;
  adminSent: boolean;
  mailConfigured: boolean;
  adminRecipientsCount: number;
}

const STRICT_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_CHAR_RE = /[\r\n\0]/;

let ensureOwnershipSchemaPromise: Promise<void> | null = null;

export async function ensureAccountOwnershipSchema(): Promise<void> {
  if (!isDatabaseConfigured || !databasePool) return;
  if (!ensureOwnershipSchemaPromise) {
    ensureOwnershipSchemaPromise = (async () => {
      await queryDatabase(
        `ALTER TABLE user_profiles
         ADD COLUMN IF NOT EXISTS account_type text NOT NULL DEFAULT 'individual' CHECK (account_type IN ('individual', 'joint'))`
      );
      await queryDatabase(
        `ALTER TABLE user_profiles
         ADD COLUMN IF NOT EXISTS joint_holder_name text NOT NULL DEFAULT ''`
      );
      await queryDatabase(
        `ALTER TABLE user_profiles
         ADD COLUMN IF NOT EXISTS joint_holder_email text NOT NULL DEFAULT ''`
      );
      await queryDatabase(
        `ALTER TABLE user_profiles
         ADD COLUMN IF NOT EXISTS joint_activated_at timestamptz`
      );
      await queryDatabase(
        `CREATE INDEX IF NOT EXISTS user_profiles_account_type_idx ON user_profiles(account_type)`
      );
    })().catch((err) => {
      ensureOwnershipSchemaPromise = null;
      throw err;
    });
  }
  await ensureOwnershipSchemaPromise;
}

export function validateAccountOwnershipInput(params: {
  accountType: unknown;
  jointHolderName?: unknown;
  jointHolderEmail?: unknown;
  primaryEmail: string;
}):
  | {
      ok: true;
      accountType: AccountOwnershipType;
      jointHolderName: string;
      jointHolderEmail: string;
    }
  | { ok: false; error: string } {
  const rawType = typeof params.accountType === "string" ? params.accountType.trim().toLowerCase() : "";
  if (rawType !== "individual" && rawType !== "joint") {
    return { ok: false, error: "Account ownership type must be Individual or Joint." };
  }

  if (rawType === "individual") {
    return {
      ok: true,
      accountType: "individual",
      jointHolderName: "",
      jointHolderEmail: "",
    };
  }

  const rawName = typeof params.jointHolderName === "string" ? params.jointHolderName : "";
  const rawEmail = typeof params.jointHolderEmail === "string" ? params.jointHolderEmail : "";

  if (CONTROL_CHAR_RE.test(rawName) || CONTROL_CHAR_RE.test(rawEmail)) {
    return { ok: false, error: "Invalid characters detected in co-holder details." };
  }

  const cleanName = rawName.trim().slice(0, 120);
  const cleanEmail = rawEmail.trim().toLowerCase().slice(0, 200);

  if (cleanName.length < 2 || cleanName.length > 120) {
    return { ok: false, error: "Co-holder full name must be between 2 and 120 characters." };
  }
  if (!cleanEmail || !STRICT_EMAIL_RE.test(cleanEmail)) {
    return { ok: false, error: "Enter a valid co-holder email address." };
  }
  if (cleanEmail === params.primaryEmail.trim().toLowerCase()) {
    return {
      ok: false,
      error: "Co-holder email must be different from your primary account email.",
    };
  }

  return {
    ok: true,
    accountType: "joint",
    jointHolderName: cleanName,
    jointHolderEmail: cleanEmail,
  };
}

async function resolveAdminNotificationRecipients(): Promise<string[]> {
  const recipients = new Set<string>();
  if (BOOTSTRAP_ADMIN_EMAIL && STRICT_EMAIL_RE.test(BOOTSTRAP_ADMIN_EMAIL)) {
    recipients.add(BOOTSTRAP_ADMIN_EMAIL);
  }
  if (isDatabaseConfigured) {
    try {
      const admins = await queryDatabase<{ email: string }>(
        `SELECT DISTINCT lower(u.email) AS email
         FROM "user" u
         JOIN user_roles ur ON ur.user_id = u.id
         WHERE ur.role = 'admin' AND COALESCE(u.email, '') <> ''
         LIMIT 10`
      );
      for (const row of admins.rows) {
        const clean = row.email?.trim().toLowerCase();
        if (clean && STRICT_EMAIL_RE.test(clean)) {
          recipients.add(clean);
        }
      }
    } catch (error) {
      console.warn("Unable to query additional admin email recipients:", error);
    }
  }
  return Array.from(recipients);
}

function sourceToHumanLabel(source: OwnershipUpdateSource): string {
  if (source === "registration") return "New Investor Registration";
  if (source === "admin_panel") return "Administration Console";
  return "Client Dashboard Settings";
}

export async function applyAccountOwnershipUpdate(params: {
  userId: string;
  primaryName: string;
  primaryEmail: string;
  accountType: AccountOwnershipType;
  jointHolderName: string;
  jointHolderEmail: string;
  source: OwnershipUpdateSource;
  actorUid?: string;
  actorEmail?: string;
  role?: "admin" | "support" | "investor";
}): Promise<{
  ownership: AccountOwnershipState;
  notifications: JointNotificationSummary;
}> {
  const cleanPrimaryEmail = params.primaryEmail.trim().toLowerCase();
  const cleanPrimaryName = params.primaryName.trim() || cleanPrimaryEmail.split("@")[0] || "Client";
  const nowIso = new Date().toISOString();

  let previousState: AccountOwnershipState = {
    accountType: "individual",
    jointHolderName: "",
    jointHolderEmail: "",
    jointActivatedAt: null,
  };

  if (!isDatabaseConfigured) {
    const existing = getMockUserProfile(params.userId, {
      email: cleanPrimaryEmail,
      name: cleanPrimaryName,
      role: params.role || "investor",
    });
    previousState = {
      accountType: existing.accountType === "joint" ? "joint" : "individual",
      jointHolderName: existing.jointHolderName || "",
      jointHolderEmail: existing.jointHolderEmail || "",
      jointActivatedAt: existing.jointActivatedAt || null,
    };
  } else {
    await ensureAccountOwnershipSchema();
    const existingRow = await queryDatabase<{
      accountType: string | null;
      jointHolderName: string | null;
      jointHolderEmail: string | null;
      jointActivatedAt: Date | string | null;
    }>(
      `SELECT account_type AS "accountType",
              joint_holder_name AS "jointHolderName",
              joint_holder_email AS "jointHolderEmail",
              joint_activated_at AS "jointActivatedAt"
       FROM user_profiles
       WHERE user_id = $1
       LIMIT 1`,
      [params.userId]
    );
    const row = existingRow.rows[0];
    if (row) {
      previousState = {
        accountType: row.accountType === "joint" ? "joint" : "individual",
        jointHolderName: (row.jointHolderName || "").trim(),
        jointHolderEmail: (row.jointHolderEmail || "").trim().toLowerCase(),
        jointActivatedAt: row.jointActivatedAt
          ? new Date(row.jointActivatedAt).toISOString()
          : null,
      };
    }
  }

  const nextState: AccountOwnershipState =
    params.accountType === "joint"
      ? {
          accountType: "joint",
          jointHolderName: params.jointHolderName.trim(),
          jointHolderEmail: params.jointHolderEmail.trim().toLowerCase(),
          jointActivatedAt:
            previousState.accountType === "joint" && previousState.jointActivatedAt
              ? previousState.jointActivatedAt
              : nowIso,
        }
      : {
          accountType: "individual",
          jointHolderName: "",
          jointHolderEmail: "",
          jointActivatedAt: null,
        };

  const shouldNotifyJoint =
    nextState.accountType === "joint" &&
    (previousState.accountType !== "joint" ||
      previousState.jointHolderEmail !== nextState.jointHolderEmail ||
      previousState.jointHolderName !== nextState.jointHolderName);

  if (shouldNotifyJoint) {
    nextState.jointActivatedAt = nowIso;
  }

  if (!isDatabaseConfigured) {
    updateMockUserProfile(
      params.userId,
      {
        accountType: nextState.accountType,
        jointHolderName: nextState.jointHolderName,
        jointHolderEmail: nextState.jointHolderEmail,
        jointActivatedAt: nextState.jointActivatedAt,
      },
      { email: cleanPrimaryEmail, name: cleanPrimaryName, role: params.role || "investor" }
    );
    if (shouldNotifyJoint) {
      addMockUserNotification(
        params.userId,
        "Security",
        "Joint Account Ownership Activated",
        `Your account is now active as a Joint Account with ${nextState.jointHolderName} (${nextState.jointHolderEmail}). Confirmation notices have been issued to you, your co-holder, and BitfuryTech administration.`
      );
      addMockAuditLog(
        params.actorUid || params.userId,
        params.actorEmail || cleanPrimaryEmail,
        "JOINT_ACCOUNT_ACTIVATED",
        "user",
        params.userId,
        {
          source: params.source,
          accountType: nextState.accountType,
          jointHolderName: nextState.jointHolderName,
          jointHolderEmail: nextState.jointHolderEmail,
        }
      );
    } else if (previousState.accountType !== nextState.accountType) {
      addMockAuditLog(
        params.actorUid || params.userId,
        params.actorEmail || cleanPrimaryEmail,
        "ACCOUNT_OWNERSHIP_UPDATED",
        "user",
        params.userId,
        {
          source: params.source,
          accountType: nextState.accountType,
        }
      );
    }
  } else {
    await queryDatabase(
      `INSERT INTO user_profiles (
         user_id,
         account_type,
         joint_holder_name,
         joint_holder_email,
         joint_activated_at,
         updated_at
       )
       VALUES ($1, $2, $3, $4, $5, now())
       ON CONFLICT (user_id) DO UPDATE SET
         account_type = EXCLUDED.account_type,
         joint_holder_name = EXCLUDED.joint_holder_name,
         joint_holder_email = EXCLUDED.joint_holder_email,
         joint_activated_at = EXCLUDED.joint_activated_at,
         updated_at = now()`,
      [
        params.userId,
        nextState.accountType,
        nextState.jointHolderName,
        nextState.jointHolderEmail,
        nextState.jointActivatedAt,
      ]
    );

    if (shouldNotifyJoint) {
      await queryDatabase(
        `INSERT INTO notifications (id, user_id, category, title, body)
         VALUES ($1, $2, 'Security', 'Joint Account Ownership Activated', $3)`,
        [
          randomUUID(),
          params.userId,
          `Your account is now active as a Joint Account with ${nextState.jointHolderName} (${nextState.jointHolderEmail}). Email notices have been dispatched to your primary email, co-holder, and platform administration.`,
        ]
      ).catch((err) => console.warn("Joint in-app notification insert warning:", err));

      await queryDatabase(
        `INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, details)
         VALUES ($1, 'JOINT_ACCOUNT_ACTIVATED', 'user', $2, $3::jsonb)`,
        [
          params.actorUid || params.userId,
          params.userId,
          JSON.stringify({
            source: params.source,
            accountType: nextState.accountType,
            jointHolderName: nextState.jointHolderName,
            jointHolderEmail: nextState.jointHolderEmail,
          }),
        ]
      ).catch((err) => console.warn("Joint audit log insert warning:", err));
    } else if (previousState.accountType !== nextState.accountType) {
      await queryDatabase(
        `INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, details)
         VALUES ($1, 'ACCOUNT_OWNERSHIP_UPDATED', 'user', $2, $3::jsonb)`,
        [
          params.actorUid || params.userId,
          params.userId,
          JSON.stringify({
            source: params.source,
            accountType: nextState.accountType,
          }),
        ]
      ).catch((err) => console.warn("Ownership audit log insert warning:", err));
    }
  }

  const mailStatus = getMailDeliveryStatus();
  if (!shouldNotifyJoint) {
    return {
      ownership: nextState,
      notifications: {
        triggered: false,
        primarySent: false,
        coHolderSent: false,
        adminSent: false,
        mailConfigured: mailStatus.configured,
        adminRecipientsCount: 0,
      },
    };
  }

  const activatedLabel = `${nowIso.slice(0, 16).replace("T", " ")} UTC`;
  const sourceLabel = sourceToHumanLabel(params.source);
  const templateValues = {
    userId: params.userId,
    primaryName: cleanPrimaryName,
    primaryEmail: cleanPrimaryEmail,
    coHolderName: nextState.jointHolderName,
    coHolderEmail: nextState.jointHolderEmail,
    sourceLabel,
    activatedAt: activatedLabel,
  };

  let primarySent = false;
  let coHolderSent = false;
  let adminSent = false;

  const adminRecipients = await resolveAdminNotificationRecipients();

  const [primaryRes, coHolderRes, adminResults] = await Promise.all([
    enqueueMailEvent({
      eventType: "joint_account_activated_holder",
      userId: params.userId,
      recipient: cleanPrimaryEmail,
      values: templateValues,
    }).catch((err) => {
      console.error("Joint primary holder email failed:", err);
      return false;
    }),
    enqueueMailEvent({
      eventType: "joint_account_activated_coholder",
      userId: params.userId,
      recipient: nextState.jointHolderEmail,
      values: templateValues,
    }).catch((err) => {
      console.error("Joint co-holder email failed:", err);
      return false;
    }),
    Promise.all(
      adminRecipients.map((adminEmail) =>
        enqueueMailEvent({
          eventType: "joint_account_activated_admin",
          userId: params.userId,
          recipient: adminEmail,
          values: templateValues,
        }).catch((err) => {
          console.error("Joint admin notification email failed:", err);
          return false;
        })
      )
    ),
  ]);

  primarySent = Boolean(primaryRes);
  coHolderSent = Boolean(coHolderRes);
  adminSent = adminResults.some(Boolean);

  return {
    ownership: nextState,
    notifications: {
      triggered: true,
      primarySent,
      coHolderSent,
      adminSent,
      mailConfigured: mailStatus.configured,
      adminRecipientsCount: adminRecipients.length,
    },
  };
}
