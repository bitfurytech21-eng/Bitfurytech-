import { randomBytes, randomUUID } from "node:crypto";
import type pg from "pg";
import { databasePool, isDatabaseConfigured, queryDatabase } from "../db/pool.ts";
import {
  evaluateCustomerOfferEligibility,
  OPTION_LABELS,
  SLOT_LABELS,
  validatePartnerCountForBatch,
  type CustomerOfferEvaluationSummary,
  type OfferOption,
  type OfferSlot,
  type OfferStatus,
} from "../lib/offerLogic.ts";
import {
  addMockAuditLog,
  addMockUserNotification,
  creditMockOfferReward,
  getMockAdminData,
  getMockCustomerOfferBaseMetrics,
} from "./inMemoryFinancialMock.ts";

export interface OfferApplicationDTO {
  id: string;
  userId: string;
  userEmail: string;
  customerName: string;
  slot: OfferSlot;
  slotLabel: string;
  optionKey: OfferOption;
  optionLabel: string;
  status: OfferStatus;
  accessDigit: string | null;
  rewardUsd: number;
  destination: string;
  partnerCount: number;
  assetSelection: string;
  propertyAddress: string;
  overrideUsed: boolean;
  overrideReason: string;
  adminNote: string;
  eligibilitySnapshot: CustomerOfferEvaluationSummary | null;
  ledgerTransactionId: string | null;
  ledgerReference: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

export interface CustomerOfferEvaluationResponse {
  customer: {
    uid: string;
    email: string;
    displayName: string;
    accountStatus: string;
    accessDigit: string | null;
  };
  evaluation: CustomerOfferEvaluationSummary;
  applications: OfferApplicationDTO[];
}

export interface AdminOffersDashboardResponse {
  stats: {
    totalApplications: number;
    pendingReviewCount: number;
    approvedOrDisbursedCount: number;
    creditedCount: number;
    totalCreditedUsd: number;
  };
  applications: OfferApplicationDTO[];
  accessDigits: Array<{
    uid: string;
    email: string;
    displayName: string;
    accessDigit: string;
  }>;
}

export interface CustomerOffersStatusResponse {
  accessDigit: string | null;
  evaluation: CustomerOfferEvaluationSummary;
  applications: OfferApplicationDTO[];
}

const VALID_SLOTS = new Set<OfferSlot>(["slot_a", "slot_b", "slot_3"]);
const VALID_OPTIONS_BY_SLOT: Record<OfferSlot, Set<OfferOption>> = {
  slot_a: new Set(["beginners_30"]),
  slot_b: new Set(["batch_a", "batch_b", "batch_c"]),
  slot_3: new Set(["automobile", "home", "cash_conversion"]),
};

const mockOfferApplications: OfferApplicationDTO[] = [];
const mockAccessDigitsByUser = new Map<string, string>();
let ensureSchemaPromise: Promise<void> | null = null;

function httpError(message: string, statusCode: number): Error {
  return Object.assign(new Error(message), { statusCode });
}

function money(value: number): number {
  return Number((Number.isFinite(value) ? value : 0).toFixed(2));
}

function generateOfferDigit(): string {
  const token = randomBytes(4).toString("hex").toUpperCase();
  return `BF-OFFER-${token}`;
}

async function ensureOfferSchema(): Promise<void> {
  if (!isDatabaseConfigured || !databasePool) return;
  if (!ensureSchemaPromise) {
    ensureSchemaPromise = (async () => {
      await queryDatabase(
        `ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS offer_access_digit text`
      );
      await queryDatabase(
        `CREATE UNIQUE INDEX IF NOT EXISTS user_profiles_offer_access_digit_idx
         ON user_profiles (upper(offer_access_digit))
         WHERE offer_access_digit IS NOT NULL`
      );
      await queryDatabase(
        `CREATE TABLE IF NOT EXISTS offer_applications (
          id text PRIMARY KEY,
          user_id text NOT NULL REFERENCES "user"(id) ON DELETE RESTRICT,
          user_email text NOT NULL,
          customer_name text NOT NULL,
          slot text NOT NULL CHECK (slot IN ('slot_a', 'slot_b', 'slot_3')),
          option_key text NOT NULL CHECK (option_key IN ('beginners_30', 'batch_a', 'batch_b', 'batch_c', 'automobile', 'home', 'cash_conversion')),
          status text NOT NULL DEFAULT 'Pending Review' CHECK (status IN ('Pending Review', 'Approved', 'Credited', 'Disbursed', 'Rejected')),
          access_digit text,
          reward_usd numeric(20, 2) NOT NULL DEFAULT 0 CHECK (reward_usd >= 0),
          destination text NOT NULL DEFAULT '',
          partner_count integer NOT NULL DEFAULT 0 CHECK (partner_count >= 0),
          asset_selection text NOT NULL DEFAULT '',
          property_address text NOT NULL DEFAULT '',
          override_used boolean NOT NULL DEFAULT false,
          override_reason text NOT NULL DEFAULT '',
          admin_note text NOT NULL DEFAULT '',
          eligibility_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
          ledger_transaction_id text REFERENCES transactions(id),
          ledger_reference text,
          created_by text REFERENCES "user"(id),
          resolved_by text REFERENCES "user"(id),
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now(),
          resolved_at timestamptz
        )`
      );
      await queryDatabase(
        `CREATE INDEX IF NOT EXISTS offer_applications_user_created_idx ON offer_applications(user_id, created_at DESC)`
      );
      await queryDatabase(
        `CREATE INDEX IF NOT EXISTS offer_applications_slot_status_idx ON offer_applications(slot, status, created_at DESC)`
      );
    })().catch((err) => {
      ensureSchemaPromise = null;
      throw err;
    });
  }
  await ensureSchemaPromise;
}

function mapSqlRow(row: Record<string, unknown>): OfferApplicationDTO {
  const slot = String(row.slot) as OfferSlot;
  const optionKey = String(row.option_key) as OfferOption;
  const rawSnap = row.eligibility_snapshot;
  let parsedSnap: CustomerOfferEvaluationSummary | null = null;
  if (rawSnap && typeof rawSnap === "object" && "metrics" in rawSnap) {
    parsedSnap = rawSnap as CustomerOfferEvaluationSummary;
  }
  return {
    id: String(row.id),
    userId: String(row.user_id),
    userEmail: String(row.user_email),
    customerName: String(row.customer_name),
    slot,
    slotLabel: SLOT_LABELS[slot] ?? slot,
    optionKey,
    optionLabel: OPTION_LABELS[optionKey] ?? optionKey,
    status: String(row.status) as OfferStatus,
    accessDigit: row.access_digit ? String(row.access_digit) : null,
    rewardUsd: money(Number(row.reward_usd ?? 0)),
    destination: String(row.destination ?? ""),
    partnerCount: Number(row.partner_count ?? 0) || 0,
    assetSelection: String(row.asset_selection ?? ""),
    propertyAddress: String(row.property_address ?? ""),
    overrideUsed: Boolean(row.override_used),
    overrideReason: String(row.override_reason ?? ""),
    adminNote: String(row.admin_note ?? ""),
    eligibilitySnapshot: parsedSnap,
    ledgerTransactionId: row.ledger_transaction_id ? String(row.ledger_transaction_id) : null,
    ledgerReference: row.ledger_reference ? String(row.ledger_reference) : null,
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : new Date().toISOString(),
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : new Date().toISOString(),
    resolvedAt: row.resolved_at ? new Date(String(row.resolved_at)).toISOString() : null,
  };
}

async function loadCustomerMetricsSql(userId: string) {
  await ensureOfferSchema();
  const [userRes, txRes, invRes, walletRes] = await Promise.all([
    queryDatabase<{
      id: string;
      email: string;
      name: string;
      createdAt: string | Date;
      account_status: string | null;
      offer_access_digit: string | null;
    }>(
      `SELECT u.id, u.email, u.name, u."createdAt",
              COALESCE(p.account_status, 'Active') AS account_status,
              p.offer_access_digit
       FROM "user" u
       LEFT JOIN user_profiles p ON p.user_id = u.id
       WHERE u.id = $1
         AND NOT EXISTS (
           SELECT 1 FROM blocked_users bu WHERE bu.user_id = u.id OR lower(bu.email) = lower(u.email)
         )
       LIMIT 1`,
      [userId]
    ),
    queryDatabase<{ total_deposit: string | number }>(
      `SELECT COALESCE(SUM(amount), 0) AS total_deposit
       FROM transactions
       WHERE user_id = $1 AND lower(type) = 'deposit' AND lower(status) = 'completed'`,
      [userId]
    ),
    queryDatabase<{ principal: string | number; plan_name: string | null }>(
      `SELECT principal, COALESCE(plan_snapshot->>'name', '') AS plan_name
       FROM investments
       WHERE user_id = $1 AND lower(status) IN ('active', 'completed')`,
      [userId]
    ),
    queryDatabase<{ available_balance: string | number }>(
      `SELECT available_balance FROM wallets WHERE user_id = $1 AND currency = 'USD' LIMIT 1`,
      [userId]
    ),
  ]);

  const user = userRes.rows[0];
  if (!user) return null;

  const totalDeposit = money(Number(txRes.rows[0]?.total_deposit ?? 0));
  const totalInvest = money(
    invRes.rows.reduce((sum, r) => sum + Number(r.principal ?? 0), 0)
  );
  const planNames = Array.from(
    new Set(invRes.rows.map((r) => String(r.plan_name ?? "").trim()).filter(Boolean))
  );
  const walletBalance = money(Number(walletRes.rows[0]?.available_balance ?? 0));
  const accountCreatedAt = user.createdAt
    ? new Date(user.createdAt).toISOString()
    : null;

  return {
    uid: user.id,
    email: user.email,
    displayName: user.name,
    accountStatus: user.account_status || "Active",
    accessDigit: user.offer_access_digit || null,
    accountCreatedAt,
    walletBalance,
    totalDeposit,
    totalInvest,
    planNames,
  };
}

export async function listAdminOffersDashboard(): Promise<AdminOffersDashboardResponse> {
  if (!isDatabaseConfigured) {
    const customers = getMockAdminData().customers;
    const accessDigits = customers
      .filter((c) => mockAccessDigitsByUser.has(c.uid))
      .map((c) => ({
        uid: c.uid,
        email: c.email,
        displayName: c.displayName,
        accessDigit: mockAccessDigitsByUser.get(c.uid)!,
      }));

    return {
      stats: {
        totalApplications: mockOfferApplications.length,
        pendingReviewCount: mockOfferApplications.filter((a) => a.status === "Pending Review").length,
        approvedOrDisbursedCount: mockOfferApplications.filter(
          (a) => a.status === "Approved" || a.status === "Disbursed"
        ).length,
        creditedCount: mockOfferApplications.filter((a) => a.status === "Credited").length,
        totalCreditedUsd: money(
          mockOfferApplications
            .filter((a) => a.status === "Credited")
            .reduce((sum, a) => sum + a.rewardUsd, 0)
        ),
      },
      applications: [...mockOfferApplications].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      ),
      accessDigits,
    };
  }

  await ensureOfferSchema();
  const [appsRes, digitsRes] = await Promise.all([
    queryDatabase<Record<string, unknown>>(
      `SELECT * FROM offer_applications ORDER BY created_at DESC LIMIT 250`
    ),
    queryDatabase<{
      id: string;
      email: string;
      name: string;
      offer_access_digit: string;
    }>(
      `SELECT u.id, u.email, u.name, p.offer_access_digit
       FROM user_profiles p
       JOIN "user" u ON u.id = p.user_id
       WHERE p.offer_access_digit IS NOT NULL
         AND NOT EXISTS (
           SELECT 1 FROM blocked_users bu WHERE bu.user_id = u.id OR lower(bu.email) = lower(u.email)
         )
       ORDER BY p.updated_at DESC`
    ),
  ]);

  const applications = appsRes.rows.map(mapSqlRow);
  return {
    stats: {
      totalApplications: applications.length,
      pendingReviewCount: applications.filter((a) => a.status === "Pending Review").length,
      approvedOrDisbursedCount: applications.filter(
        (a) => a.status === "Approved" || a.status === "Disbursed"
      ).length,
      creditedCount: applications.filter((a) => a.status === "Credited").length,
      totalCreditedUsd: money(
        applications
          .filter((a) => a.status === "Credited")
          .reduce((sum, a) => sum + a.rewardUsd, 0)
      ),
    },
    applications,
    accessDigits: digitsRes.rows.map((r) => ({
      uid: r.id,
      email: r.email,
      displayName: r.name,
      accessDigit: r.offer_access_digit,
    })),
  };
}

export async function evaluateAdminCustomerOffers(
  uid: string
): Promise<CustomerOfferEvaluationResponse | null> {
  if (!isDatabaseConfigured) {
    const base = getMockCustomerOfferBaseMetrics(uid);
    if (!base) return null;
    const evaluation = evaluateCustomerOfferEligibility({
      totalDeposit: base.totalDeposit,
      totalInvest: base.totalInvest,
      walletBalance: base.walletBalance,
      accountCreatedAt: base.accountCreatedAt,
      planNames: base.planNames,
    });
    return {
      customer: {
        uid: base.uid,
        email: base.email,
        displayName: base.displayName,
        accountStatus: base.accountStatus,
        accessDigit: mockAccessDigitsByUser.get(base.uid) ?? null,
      },
      evaluation,
      applications: mockOfferApplications.filter((a) => a.userId === uid),
    };
  }

  const metrics = await loadCustomerMetricsSql(uid);
  if (!metrics) return null;
  const evaluation = evaluateCustomerOfferEligibility({
    totalDeposit: metrics.totalDeposit,
    totalInvest: metrics.totalInvest,
    walletBalance: metrics.walletBalance,
    accountCreatedAt: metrics.accountCreatedAt,
    planNames: metrics.planNames,
  });
  const appsRes = await queryDatabase<Record<string, unknown>>(
    `SELECT * FROM offer_applications WHERE user_id = $1 ORDER BY created_at DESC`,
    [uid]
  );

  return {
    customer: {
      uid: metrics.uid,
      email: metrics.email,
      displayName: metrics.displayName,
      accountStatus: metrics.accountStatus,
      accessDigit: metrics.accessDigit,
    },
    evaluation,
    applications: appsRes.rows.map(mapSqlRow),
  };
}

export async function issueCustomerOfferAccessDigit(
  uid: string,
  actorId: string,
  actorEmail: string
): Promise<{ uid: string; accessDigit: string }> {
  const newDigit = generateOfferDigit();

  if (!isDatabaseConfigured) {
    const base = getMockCustomerOfferBaseMetrics(uid);
    if (!base) throw httpError("Customer account not found.", 404);
    mockAccessDigitsByUser.set(uid, newDigit);
    for (const app of mockOfferApplications) {
      if (app.userId === uid) {
        app.accessDigit = newDigit;
      }
    }
    addMockUserNotification(
      uid,
      "Settlement",
      "Offer Qualification Access Digit Issued",
      `Your BitfuryTech Offer qualification access digit is ${newDigit}. You can view it in your Exclusive Offers portal.`
    );
    addMockAuditLog(actorId, actorEmail, "ISSUE_OFFER_ACCESS_DIGIT", "user", uid, {
      accessDigit: newDigit,
    });
    return { uid, accessDigit: newDigit };
  }

  await ensureOfferSchema();
  if (!databasePool) throw httpError("Database unavailable.", 503);
  const client = await databasePool.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query<{ id: string; email: string }>(
      `SELECT u.id, u.email
       FROM "user" u
       WHERE u.id = $1
         AND NOT EXISTS (
           SELECT 1 FROM blocked_users bu WHERE bu.user_id = u.id OR lower(bu.email) = lower(u.email)
         )
       FOR UPDATE OF u`,
      [uid]
    );
    if (!found.rows[0]) throw httpError("Customer account not found or restricted.", 404);
    await client.query(
      `INSERT INTO user_profiles (user_id, offer_access_digit, updated_at)
       VALUES ($1, $2, now())
       ON CONFLICT (user_id) DO UPDATE SET
         offer_access_digit = EXCLUDED.offer_access_digit,
         updated_at = now()`,
      [uid, newDigit]
    );
    await client.query(
      `UPDATE offer_applications SET access_digit = $2, updated_at = now() WHERE user_id = $1`,
      [uid, newDigit]
    );
    await client.query(
      `INSERT INTO notifications (id, user_id, category, title, body)
       VALUES ($1, $2, 'Settlement', 'Offer Qualification Access Digit Issued', $3)`,
      [
        randomUUID(),
        uid,
        `Your BitfuryTech Offer qualification access digit is ${newDigit}. View your status in the Exclusive Offers section.`,
      ]
    );
    await client.query(
      `INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, details)
       VALUES ($1, 'ISSUE_OFFER_ACCESS_DIGIT', 'user', $2, $3::jsonb)`,
      [actorId, uid, JSON.stringify({ accessDigit: newDigit })]
    );
    await client.query("COMMIT");
    return { uid, accessDigit: newDigit };
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export async function createAdminOfferApplication(
  input: {
    userId: string;
    slot: OfferSlot;
    optionKey: OfferOption;
    rewardUsd?: number;
    destination?: string;
    partnerCount?: number;
    assetSelection?: string;
    propertyAddress?: string;
    overrideUsed?: boolean;
    overrideReason?: string;
    adminNote?: string;
    issueAccessDigit?: boolean;
  },
  actorId: string,
  actorEmail: string
): Promise<OfferApplicationDTO> {
  if (!VALID_SLOTS.has(input.slot)) {
    throw httpError("Invalid offer slot specified.", 400);
  }
  if (!VALID_OPTIONS_BY_SLOT[input.slot].has(input.optionKey)) {
    throw httpError("Selected offer option does not belong to the chosen slot.", 400);
  }

  const overrideUsed = input.overrideUsed === true;
  const overrideReason = (input.overrideReason ?? "").trim().slice(0, 500);
  const adminNote = (input.adminNote ?? "").trim().slice(0, 500);
  const destination = (input.destination ?? "").trim().slice(0, 160);
  const partnerCount = Number(input.partnerCount ?? 0);
  const assetSelection = (input.assetSelection ?? "").trim().slice(0, 160);
  const propertyAddress = (input.propertyAddress ?? "").trim().slice(0, 240);

  if (overrideUsed && overrideReason.length < 4) {
    throw httpError("An administrative override reason (minimum 4 characters) is required.", 400);
  }

  if (input.slot === "slot_b") {
    if (!destination) {
      throw httpError("Provide a war-free destination city or state for Slot B holiday review.", 400);
    }
    const partnerErr = validatePartnerCountForBatch(input.optionKey, partnerCount);
    if (partnerErr && !overrideUsed) {
      throw httpError(partnerErr, 400);
    }
  }

  if (input.slot === "slot_3" && input.optionKey === "home" && !propertyAddress) {
    throw httpError("Provide a showcase or allocation property address for Batch B Homes.", 400);
  }
  if (input.slot === "slot_3" && input.optionKey === "automobile" && !assetSelection) {
    throw httpError("Specify the automobile selection for Batch A Automobiles.", 400);
  }

  const evaluated = await evaluateAdminCustomerOffers(input.userId);
  if (!evaluated) {
    throw httpError("Customer account not found.", 404);
  }

  const matchedEval =
    input.slot === "slot_3"
      ? evaluated.evaluation.evaluations.find((e) => e.slot === "slot_3")
      : evaluated.evaluation.evaluations.find(
          (e) => e.slot === input.slot && e.option === input.optionKey
        );

  if (!matchedEval) {
    throw httpError("Unable to evaluate selected offer tier.", 400);
  }

  if (!matchedEval.eligible && !overrideUsed) {
    const failedLabels = matchedEval.rules
      .filter((r) => !r.passed)
      .map((r) => r.label)
      .join(", ");
    throw httpError(
      `Account does not yet meet automatic qualification rules (${failedLabels}). Enable Administrative Override with a reason to enroll.`,
      400
    );
  }

  let rewardUsd = 0;
  if (input.slot === "slot_a") {
    const defaultReward = matchedEval.recommendedRewardUsd;
    rewardUsd =
      input.rewardUsd !== undefined && Number(input.rewardUsd) > 0
        ? money(Number(input.rewardUsd))
        : defaultReward;
    if (!(rewardUsd > 0)) {
      throw httpError("Enter a positive 30% reward USD value for Slot A.", 400);
    }
  } else if (input.slot === "slot_3" && input.optionKey === "cash_conversion") {
    rewardUsd = money(Number(input.rewardUsd ?? 0));
    if (!(rewardUsd > 0)) {
      throw httpError("Enter a positive USD cash conversion settlement amount for Slot 3.", 400);
    }
  } else if (input.slot === "slot_3") {
    rewardUsd = Math.max(0, money(Number(input.rewardUsd ?? 0)));
  }

  let accessDigit = evaluated.customer.accessDigit;
  if (input.issueAccessDigit && !accessDigit) {
    const issued = await issueCustomerOfferAccessDigit(input.userId, actorId, actorEmail);
    accessDigit = issued.accessDigit;
  }

  const nowIso = new Date().toISOString();
  const id = `ofr_${randomUUID().slice(0, 12)}`;
  const dto: OfferApplicationDTO = {
    id,
    userId: evaluated.customer.uid,
    userEmail: evaluated.customer.email,
    customerName: evaluated.customer.displayName,
    slot: input.slot,
    slotLabel: SLOT_LABELS[input.slot],
    optionKey: input.optionKey,
    optionLabel: OPTION_LABELS[input.optionKey],
    status: "Pending Review",
    accessDigit,
    rewardUsd,
    destination,
    partnerCount: Number.isInteger(partnerCount) && partnerCount >= 0 ? partnerCount : 0,
    assetSelection,
    propertyAddress,
    overrideUsed,
    overrideReason,
    adminNote,
    eligibilitySnapshot: evaluated.evaluation,
    ledgerTransactionId: null,
    ledgerReference: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    resolvedAt: null,
  };

  if (!isDatabaseConfigured) {
    mockOfferApplications.unshift(dto);
    addMockUserNotification(
      dto.userId,
      "Settlement",
      "Offer application recorded",
      `Your ${dto.slotLabel} (${dto.optionLabel}) application is now under administrative review.`
    );
    addMockAuditLog(actorId, actorEmail, "CREATE_OFFER_APPLICATION", "offer_application", dto.id, {
      userId: dto.userId,
      slot: dto.slot,
      optionKey: dto.optionKey,
      overrideUsed,
      rewardUsd,
    });
    return dto;
  }

  await ensureOfferSchema();
  await queryDatabase(
    `INSERT INTO offer_applications (
      id, user_id, user_email, customer_name, slot, option_key, status, access_digit,
      reward_usd, destination, partner_count, asset_selection, property_address,
      override_used, override_reason, admin_note, eligibility_snapshot, created_by
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb,$18
    )`,
    [
      dto.id,
      dto.userId,
      dto.userEmail,
      dto.customerName,
      dto.slot,
      dto.optionKey,
      dto.status,
      dto.accessDigit,
      dto.rewardUsd,
      dto.destination,
      dto.partnerCount,
      dto.assetSelection,
      dto.propertyAddress,
      dto.overrideUsed,
      dto.overrideReason,
      dto.adminNote,
      JSON.stringify(evaluated.evaluation),
      actorId,
    ]
  );

  await queryDatabase(
    `INSERT INTO notifications (id, user_id, category, title, body)
     VALUES ($1, $2, 'Settlement', 'Offer application recorded', $3)`,
    [
      randomUUID(),
      dto.userId,
      `Your ${dto.slotLabel} (${dto.optionLabel}) application has been logged and is pending final administrative review.`,
    ]
  );

  await queryDatabase(
    `INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, details)
     VALUES ($1, 'CREATE_OFFER_APPLICATION', 'offer_application', $2, $3::jsonb)`,
    [
      actorId,
      dto.id,
      JSON.stringify({
        userId: dto.userId,
        slot: dto.slot,
        optionKey: dto.optionKey,
        overrideUsed: dto.overrideUsed,
        rewardUsd: dto.rewardUsd,
      }),
    ]
  );

  return dto;
}

export async function resolveAdminOfferApplication(
  id: string,
  decisionInput: {
    action: "approve_credit" | "approve_award" | "mark_disbursed" | "reject";
    rewardUsd?: number;
    note?: string;
    overrideUsed?: boolean;
    overrideReason?: string;
  },
  actorId: string,
  actorEmail: string
): Promise<OfferApplicationDTO> {
  const note = (decisionInput.note ?? "").trim().slice(0, 500);
  const overrideUsed = decisionInput.overrideUsed === true;
  const overrideReason = (decisionInput.overrideReason ?? "").trim().slice(0, 500);

  if (decisionInput.action === "reject" && note.length < 3) {
    throw httpError("Provide a rejection note (at least 3 characters).", 400);
  }
  if (overrideUsed && overrideReason.length < 4) {
    throw httpError("Provide an administrative override justification (at least 4 characters).", 400);
  }

  if (!isDatabaseConfigured) {
    const app = mockOfferApplications.find((a) => a.id === id);
    if (!app) throw httpError("Offer application not found.", 404);
    if (app.status === "Credited" || app.status === "Rejected") {
      throw httpError(`Offer application is already finalized as ${app.status}.`, 409);
    }

    const nowIso = new Date().toISOString();
    if (decisionInput.action === "reject") {
      app.status = "Rejected";
      app.adminNote = note;
      app.resolvedAt = nowIso;
      app.updatedAt = nowIso;
      addMockUserNotification(
        app.userId,
        "Settlement",
        "Offer application update",
        `Your ${app.slotLabel} application was declined. Note: ${note}`
      );
      addMockAuditLog(actorId, actorEmail, "REJECT_OFFER_APPLICATION", "offer_application", id, {
        note,
      });
      return app;
    }

    if (decisionInput.action === "approve_credit") {
      const canCredit =
        app.slot === "slot_a" ||
        (app.slot === "slot_3" && app.optionKey === "cash_conversion");
      if (!canCredit) {
        throw httpError("Only Slot A 30% rewards and Slot 3 USD Cash Conversions credit the wallet ledger.", 400);
      }
      const creditAmount = money(
        decisionInput.rewardUsd !== undefined && Number(decisionInput.rewardUsd) > 0
          ? Number(decisionInput.rewardUsd)
          : app.rewardUsd
      );
      if (!(creditAmount > 0)) {
        throw httpError("A positive USD reward amount is required for wallet credit.", 400);
      }
      const reference = `OFR-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
      const credited = creditMockOfferReward({
        userId: app.userId,
        amount: creditAmount,
        method:
          app.slot === "slot_a"
            ? "Slot A · 30% Deposit Interest Reward"
            : "Slot 3 · Master Pro Cash Conversion",
        reference,
        description: `${app.slotLabel} (${app.optionLabel}) approved & credited`,
        notificationTitle: `${app.slotLabel} reward credited`,
        notificationBody: `$${creditAmount.toFixed(2)} has been credited to your BitfuryTech wallet (${reference}).`,
      });
      if (!credited) throw httpError("Unable to credit customer wallet.", 500);
      app.status = "Credited";
      app.rewardUsd = creditAmount;
      app.ledgerTransactionId = credited.transactionId;
      app.ledgerReference = credited.reference;
      if (overrideUsed) {
        app.overrideUsed = true;
        app.overrideReason = overrideReason;
      }
      if (note) app.adminNote = note;
      app.resolvedAt = nowIso;
      app.updatedAt = nowIso;
      addMockAuditLog(actorId, actorEmail, "CREDIT_OFFER_REWARD", "offer_application", id, {
        creditAmount,
        reference,
        overrideUsed,
      });
      return app;
    }

    const nextStatus: OfferStatus =
      decisionInput.action === "mark_disbursed" ? "Disbursed" : "Approved";
    app.status = nextStatus;
    if (overrideUsed) {
      app.overrideUsed = true;
      app.overrideReason = overrideReason;
    }
    if (note) app.adminNote = note;
    app.resolvedAt = nowIso;
    app.updatedAt = nowIso;
    addMockUserNotification(
      app.userId,
      "Settlement",
      `${app.slotLabel} ${nextStatus.toLowerCase()}`,
      app.slot === "slot_b"
        ? `Your ${app.optionLabel} holiday trip to ${app.destination || "selected destination"} (${app.partnerCount} partner(s)) is ${nextStatus.toLowerCase()} with $0.00 deducted from your account.`
        : `Your ${app.optionLabel} award status has been updated to ${nextStatus}.`
    );
    addMockAuditLog(actorId, actorEmail, "RESOLVE_OFFER_AWARD", "offer_application", id, {
      status: nextStatus,
      overrideUsed,
      note,
    });
    return app;
  }

  await ensureOfferSchema();
  if (!databasePool) throw httpError("Database unavailable.", 503);

  const client: pg.PoolClient = await databasePool.connect();
  try {
    await client.query("BEGIN");
    const foundRes = await client.query<Record<string, unknown>>(
      `SELECT * FROM offer_applications WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const existing = foundRes.rows[0];
    if (!existing) throw httpError("Offer application not found.", 404);

    const currentStatus = String(existing.status);
    if (currentStatus === "Credited" || currentStatus === "Rejected") {
      throw httpError(`Offer application is already finalized as ${currentStatus}.`, 409);
    }

    const slot = String(existing.slot) as OfferSlot;
    const optionKey = String(existing.option_key) as OfferOption;
    const userId = String(existing.user_id);

    if (decisionInput.action === "reject") {
      const updated = await client.query<Record<string, unknown>>(
        `UPDATE offer_applications
         SET status = 'Rejected',
             admin_note = COALESCE(NULLIF($2, ''), admin_note),
             resolved_by = $3,
             resolved_at = now(),
             updated_at = now()
         WHERE id = $1
         RETURNING *`,
        [id, note, actorId]
      );
      await client.query(
        `INSERT INTO notifications (id, user_id, category, title, body)
         VALUES ($1, $2, 'Settlement', 'Offer application update', $3)`,
        [
          randomUUID(),
          userId,
          `Your ${SLOT_LABELS[slot]} application was declined. Note: ${note}`,
        ]
      );
      await client.query(
        `INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, details)
         VALUES ($1, 'REJECT_OFFER_APPLICATION', 'offer_application', $2, $3::jsonb)`,
        [actorId, id, JSON.stringify({ note })]
      );
      await client.query("COMMIT");
      return mapSqlRow(updated.rows[0]);
    }

    if (decisionInput.action === "approve_credit") {
      const canCredit =
        slot === "slot_a" || (slot === "slot_3" && optionKey === "cash_conversion");
      if (!canCredit) {
        throw httpError("Only Slot A 30% rewards and Slot 3 USD Cash Conversions credit the wallet ledger.", 400);
      }
      const creditAmount = money(
        decisionInput.rewardUsd !== undefined && Number(decisionInput.rewardUsd) > 0
          ? Number(decisionInput.rewardUsd)
          : Number(existing.reward_usd ?? 0)
      );
      if (!(creditAmount > 0)) {
        throw httpError("A positive USD reward amount is required for wallet credit.", 400);
      }

      const idempotencyKey = `offer-reward-${id}`;
      const dupCheck = await client.query<{ id: string }>(
        `SELECT id FROM transactions WHERE idempotency_key = $1 LIMIT 1`,
        [idempotencyKey]
      );
      if (dupCheck.rowCount) {
        throw httpError("Reward for this offer application has already been credited.", 409);
      }

      const txId = randomUUID();
      const reference = `OFR-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
      const methodLabel =
        slot === "slot_a"
          ? "Slot A · 30% Deposit Interest Reward"
          : "Slot 3 · Master Pro Cash Conversion";
      const memo = `${SLOT_LABELS[slot]} (${OPTION_LABELS[optionKey]}) approved credit`;

      await client.query(
        `INSERT INTO wallets (user_id, currency, available_balance)
         VALUES ($1, 'USD', $2)
         ON CONFLICT (user_id, currency) DO UPDATE
           SET available_balance = wallets.available_balance + EXCLUDED.available_balance,
               updated_at = now()`,
        [userId, creditAmount]
      );

      await client.query(
        `INSERT INTO transactions (
          id, user_id, type, amount, currency, method, destination, reference, status, idempotency_key, metadata
        ) VALUES ($1, $2, 'return', $3, 'USD', $4, 'Deposit Interest & Custody Wallet', $5, 'completed', $6, $7::jsonb)`,
        [
          txId,
          userId,
          creditAmount,
          methodLabel,
          reference,
          idempotencyKey,
          JSON.stringify({ offerApplicationId: id, slot, optionKey, overrideUsed }),
        ]
      );

      await client.query(
        `INSERT INTO ledger_entries (transaction_id, user_id, account_code, direction, amount, currency, memo)
         VALUES
           ($1, $2, 'platform_custody', 'debit', $3, 'USD', $4),
           ($1, $2, 'customer_available', 'credit', $3, 'USD', $4)`,
        [txId, userId, creditAmount, memo]
      );

      const updated = await client.query<Record<string, unknown>>(
        `UPDATE offer_applications
         SET status = 'Credited',
             reward_usd = $2,
             ledger_transaction_id = $3,
             ledger_reference = $4,
             override_used = CASE WHEN $5::boolean THEN true ELSE override_used END,
             override_reason = CASE WHEN $5::boolean THEN $6 ELSE override_reason END,
             admin_note = COALESCE(NULLIF($7, ''), admin_note),
             resolved_by = $8,
             resolved_at = now(),
             updated_at = now()
         WHERE id = $1
         RETURNING *`,
        [id, creditAmount, txId, reference, overrideUsed, overrideReason, note, actorId]
      );

      await client.query(
        `INSERT INTO notifications (id, user_id, category, title, body)
         VALUES ($1, $2, 'Settlement', $3, $4)`,
        [
          randomUUID(),
          userId,
          `${SLOT_LABELS[slot]} reward credited`,
          `$${creditAmount.toFixed(2)} has been credited to your BitfuryTech wallet (${reference}).`,
        ]
      );

      await client.query(
        `INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, details)
         VALUES ($1, 'CREDIT_OFFER_REWARD', 'offer_application', $2, $3::jsonb)`,
        [
          actorId,
          id,
          JSON.stringify({
            creditAmount,
            reference,
            ledgerTransactionId: txId,
            overrideUsed,
          }),
        ]
      );

      await client.query("COMMIT");
      return mapSqlRow(updated.rows[0]);
    }

    const nextStatus: OfferStatus =
      decisionInput.action === "mark_disbursed" ? "Disbursed" : "Approved";

    const updated = await client.query<Record<string, unknown>>(
      `UPDATE offer_applications
       SET status = $2,
           override_used = CASE WHEN $3::boolean THEN true ELSE override_used END,
           override_reason = CASE WHEN $3::boolean THEN $4 ELSE override_reason END,
           admin_note = COALESCE(NULLIF($5, ''), admin_note),
           resolved_by = $6,
           resolved_at = now(),
           updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [id, nextStatus, overrideUsed, overrideReason, note, actorId]
    );

    const dest = String(existing.destination ?? "");
    const partners = Number(existing.partner_count ?? 0);
    await client.query(
      `INSERT INTO notifications (id, user_id, category, title, body)
       VALUES ($1, $2, 'Settlement', $3, $4)`,
      [
        randomUUID(),
        userId,
        `${SLOT_LABELS[slot]} ${nextStatus.toLowerCase()}`,
        slot === "slot_b"
          ? `Your ${OPTION_LABELS[optionKey]} holiday trip to ${dest || "selected destination"} (${partners} partner(s)) is ${nextStatus.toLowerCase()} with $0.00 deducted from your account.`
          : `Your ${OPTION_LABELS[optionKey]} status has been updated to ${nextStatus}.`,
      ]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, details)
       VALUES ($1, 'RESOLVE_OFFER_AWARD', 'offer_application', $2, $3::jsonb)`,
      [actorId, id, JSON.stringify({ status: nextStatus, overrideUsed, note })]
    );

    await client.query("COMMIT");
    return mapSqlRow(updated.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export async function getCustomerOfferStatus(
  userId: string
): Promise<CustomerOffersStatusResponse | null> {
  const evaluated = await evaluateAdminCustomerOffers(userId);
  if (!evaluated) return null;
  return {
    accessDigit: evaluated.customer.accessDigit,
    evaluation: evaluated.evaluation,
    applications: evaluated.applications,
  };
}
