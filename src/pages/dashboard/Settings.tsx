import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, LogOut, Mail, Monitor, Moon, Shield, Sun, Trash2, User, Users } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useDashboardTheme } from "../../context/DashboardThemeContext";
import {
  Button,
  buttonClasses,
  Card,
  CardBody,
  CardHeader,
  DashboardSymbol,
  FormField,
  NotificationBanner,
  SelectInput,
  TextInput,
} from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { sessionApiRequest } from "../../services/dashboardApi";

interface ActiveSessionDTO {
  id: string;
  current: boolean;
  createdAt: string | null;
  expiresAt: string | null;
  ipAddress: string | null;
  userAgent: string | null;
}

export default function Settings() {
  const navigate = useNavigate();
  const {
    user,
    profile,
    backendSession,
    hasPasswordProvider,
    updateAccountPassword,
    sendPasswordReset,
    signOutUser,
  } = useAuth();
  const { isNavyTheme, setTheme, toggleTheme } = useDashboardTheme();

  const [preferredRail, setPreferredRail] = useState(
    profile?.preferredRail || "USDT (TRC20)"
  );
  const [emailAlerts, setEmailAlerts] = useState(profile?.emailAlerts ?? true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    profile?.twoFactorEnabled ?? false
  );
  const [accountType, setAccountType] = useState<"individual" | "joint">(
    profile?.accountType === "joint" ? "joint" : "individual"
  );
  const [jointHolderName, setJointHolderName] = useState(
    profile?.jointHolderName || ""
  );
  const [jointHolderEmail, setJointHolderEmail] = useState(
    profile?.jointHolderEmail || ""
  );
  const [activeOwnership, setActiveOwnership] = useState<{
    accountType: "individual" | "joint";
    jointHolderName: string;
    jointHolderEmail: string;
    jointActivatedAt: string | null;
  }>({
    accountType: profile?.accountType === "joint" ? "joint" : "individual",
    jointHolderName: profile?.jointHolderName || "",
    jointHolderEmail: profile?.jointHolderEmail || "",
    jointActivatedAt: profile?.jointActivatedAt || null,
  });
  const [ownershipBusy, setOwnershipBusy] = useState(false);
  const [ownershipError, setOwnershipError] = useState<string | null>(null);
  const [ownershipFeedback, setOwnershipFeedback] = useState<{
    tone: "success" | "info" | "warning";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState<string | null>(null);
  const [resetBusy, setResetBusy] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ActiveSessionDTO[]>([]);
  const [sessionsBusy, setSessionsBusy] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    if (!user) return;
    setSessionsBusy(true);
    try {
      const res = await sessionApiRequest<{ sessions?: ActiveSessionDTO[] }>("/api/account/sessions");
      setSessions(res.sessions ?? []);
    } catch {
      // ignore transient session load failure
    } finally {
      setSessionsBusy(false);
    }
  }, [user]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    if (profile) {
      setPreferredRail(profile.preferredRail);
      setEmailAlerts(profile.emailAlerts);
      setTwoFactorEnabled(profile.twoFactorEnabled);
      const nextType = profile.accountType === "joint" ? "joint" : "individual";
      setAccountType(nextType);
      setJointHolderName(profile.jointHolderName || "");
      setJointHolderEmail(profile.jointHolderEmail || "");
      setActiveOwnership({
        accountType: nextType,
        jointHolderName: profile.jointHolderName || "",
        jointHolderEmail: profile.jointHolderEmail || "",
        jointActivatedAt: profile.jointActivatedAt || null,
      });
      return;
    }
    if (!user) return;
    let active = true;
    void sessionApiRequest<{
      profile?: {
        preferredRail?: "USDT (TRC20)" | "Bitcoin (BTC)" | "Ethereum (ETH)" | "Bank Wire";
        emailAlerts?: boolean;
        twoFactorEnabled?: boolean;
        accountType?: "individual" | "joint";
        jointHolderName?: string;
        jointHolderEmail?: string;
        jointActivatedAt?: string | null;
      };
    }>("/api/profile")
      .then((res) => {
        if (!active || !res.profile) return;
        if (res.profile.preferredRail) setPreferredRail(res.profile.preferredRail);
        if (typeof res.profile.emailAlerts === "boolean") setEmailAlerts(res.profile.emailAlerts);
        if (typeof res.profile.twoFactorEnabled === "boolean") {
          setTwoFactorEnabled(res.profile.twoFactorEnabled);
        }
        const nextType = res.profile.accountType === "joint" ? "joint" : "individual";
        setAccountType(nextType);
        setJointHolderName(res.profile.jointHolderName || "");
        setJointHolderEmail(res.profile.jointHolderEmail || "");
        setActiveOwnership({
          accountType: nextType,
          jointHolderName: res.profile.jointHolderName || "",
          jointHolderEmail: res.profile.jointHolderEmail || "",
          jointActivatedAt: res.profile.jointActivatedAt || null,
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [profile, user]);

  const handleSaveOwnership = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setOwnershipError(null);
    setOwnershipFeedback(null);

    const cleanName = jointHolderName.trim();
    const cleanEmail = jointHolderEmail.trim().toLowerCase();

    if (accountType === "joint") {
      if (cleanName.length < 2 || cleanName.length > 120) {
        setOwnershipError("Enter the co-holder's full name (2 to 120 characters).");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setOwnershipError("Enter a valid co-holder email address.");
        return;
      }
      if (user.email && cleanEmail === user.email.trim().toLowerCase()) {
        setOwnershipError("Co-holder email must be different from your primary account email.");
        return;
      }
    }

    setOwnershipBusy(true);
    try {
      const res = await sessionApiRequest<{
        ok: boolean;
        ownership?: {
          accountType: "individual" | "joint";
          jointHolderName: string;
          jointHolderEmail: string;
          jointActivatedAt: string | null;
        };
        notifications?: {
          triggered: boolean;
          primarySent: boolean;
          coHolderSent: boolean;
          adminSent: boolean;
          mailConfigured: boolean;
        };
      }>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          accountType,
          jointHolderName: accountType === "joint" ? cleanName : "",
          jointHolderEmail: accountType === "joint" ? cleanEmail : "",
          ownershipSource: "dashboard_settings",
        }),
      });

      const updated = res.ownership ?? {
        accountType,
        jointHolderName: accountType === "joint" ? cleanName : "",
        jointHolderEmail: accountType === "joint" ? cleanEmail : "",
        jointActivatedAt: accountType === "joint" ? new Date().toISOString() : null,
      };
      setActiveOwnership(updated);
      setAccountType(updated.accountType);
      setJointHolderName(updated.jointHolderName);
      setJointHolderEmail(updated.jointHolderEmail);

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("bitfury:profile-updated"));
      }

      if (updated.accountType === "joint") {
        const notice = res.notifications;
        if (notice?.triggered) {
          if (notice.primarySent && notice.coHolderSent && notice.adminSent) {
            setOwnershipFeedback({
              tone: "success",
              text: `Joint Account activated immediately with ${updated.jointHolderName}. Confirmation emails were sent to your primary email, ${updated.jointHolderEmail}, and platform administration.`,
            });
          } else {
            setOwnershipFeedback({
              tone: notice.mailConfigured ? "warning" : "info",
              text: `Joint Account activated immediately with ${updated.jointHolderName}. Notice events for your primary email, co-holder (${updated.jointHolderEmail}), and platform administration have been recorded in the mail outbox.`,
            });
          }
        } else {
          setOwnershipFeedback({
            tone: "success",
            text: `Joint Account ownership with ${updated.jointHolderName} (${updated.jointHolderEmail}) is active.`,
          });
        }
      } else {
        setOwnershipFeedback({
          tone: "success",
          text: "Account ownership updated immediately to Individual Account.",
        });
      }
    } catch (err) {
      setOwnershipError(err instanceof Error ? err.message : "Unable to update account ownership.");
    } finally {
      setOwnershipBusy(false);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await sessionApiRequest("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          preferredRail,
          emailAlerts,
          twoFactorEnabled,
        }),
      });
      setSaved(true);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("bitfury:profile-updated"));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update settings.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = useCallback(async () => {
    if (!user?.email) return;
    setResetBusy(true);
    setError(null);
    setResetSent(null);
    try {
      const res = await sendPasswordReset(user.email);
      if (res.ok) {
        setResetSent(
          `Password recovery instructions sent to ${user.email}.`
        );
      } else {
        setError(res.error || "Unable to trigger password recovery email.");
      }
    } finally {
      setResetBusy(false);
    }
  }, [user, sendPasswordReset]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(null);

    if (hasPasswordProvider && !currentPassword) {
      setPwdError("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPwdError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwdError("New password and confirmation do not match.");
      return;
    }

    setPwdBusy(true);
    try {
      const res = await updateAccountPassword(newPassword, currentPassword);
      if (res.ok) {
        setPwdSuccess(
          hasPasswordProvider
            ? "Account password updated."
            : "Password sign-in enabled on your BitfuryTech account."
        );
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        setPwdError(res.error || "Unable to update account password.");
      }
    } finally {
      setPwdBusy(false);
    }
  };

  const handleSignOutAll = async () => {
    await signOutUser();
    navigate("/login", { replace: true });
  };

  const handleRevokeSession = async (sessionId: string) => {
    setSessionNotice(null);
    setSessionsBusy(true);
    try {
      await sessionApiRequest(`/api/account/sessions/${encodeURIComponent(sessionId)}`, {
        method: "DELETE",
      });
      setSessionNotice("Selected session revoked.");
      await loadSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to revoke session.");
    } finally {
      setSessionsBusy(false);
    }
  };

  const handleRevokeOtherSessions = async () => {
    setSessionNotice(null);
    setSessionsBusy(true);
    try {
      const res = await sessionApiRequest<{ revokedCount?: number }>("/api/account/sessions/revoke-others", {
        method: "POST",
      });
      setSessionNotice(
        res.revokedCount
          ? `Signed out ${res.revokedCount} other active session${res.revokedCount === 1 ? "" : "s"}.`
          : "No other active sessions were found."
      );
      await loadSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to revoke other sessions.");
    } finally {
      setSessionsBusy(false);
    }
  };

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Activate Individual or Joint Account ownership, configure your settlement rail and email alerts, and manage authentication security."
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 min-w-0 space-y-6">
          <Card>
            <CardHeader
              title="Account Ownership Mode (Individual / Joint)"
              subtitle="Switch immediately between Individual custody and Joint Account co-ownership"
              action={<DashboardSymbol icon={Users} tone="navy" size="md" />}
            />
            <CardBody className="space-y-5">
              {ownershipError && (
                <NotificationBanner
                  tone="error"
                  message={ownershipError}
                  onDismiss={() => setOwnershipError(null)}
                />
              )}
              {ownershipFeedback && (
                <NotificationBanner
                  tone={ownershipFeedback.tone}
                  message={ownershipFeedback.text}
                  onDismiss={() => setOwnershipFeedback(null)}
                />
              )}

              <div className="rounded-[5px] bg-[#F6F8FA] border border-[#DCE4EC] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A6B7C]">
                    Active Custody Status
                  </p>
                  <p className="font-semibold text-[#102030] mt-0.5">
                    {activeOwnership.accountType === "joint"
                      ? `Joint Account · Co-Holder: ${activeOwnership.jointHolderName || "Registered"}`
                      : "Individual Account (Sole Primary Holder)"}
                  </p>
                  {activeOwnership.accountType === "joint" && activeOwnership.jointHolderEmail && (
                    <p className="font-mono text-[11px] text-[#4A5B6C] mt-0.5">
                      {activeOwnership.jointHolderEmail}
                      {activeOwnership.jointActivatedAt
                        ? ` · Activated ${activeOwnership.jointActivatedAt.slice(0, 10)}`
                        : ""}
                    </p>
                  )}
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-[4px] border text-[11px] font-semibold ${
                    activeOwnership.accountType === "joint"
                      ? "bg-[#1B4962] text-white border-[#1B4962]"
                      : "bg-white text-[#102030] border-[#DCE4EC]"
                  }`}
                >
                  {activeOwnership.accountType === "joint" ? "Joint Active" : "Individual"}
                </span>
              </div>

              <form onSubmit={handleSaveOwnership} className="space-y-4">
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#102030]">
                    Select Ownership Mode
                  </span>
                  <div
                    role="group"
                    aria-label="Account ownership mode"
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                  >
                    <button
                      type="button"
                      aria-pressed={accountType === "individual"}
                      onClick={() => setAccountType("individual")}
                      className={`flex items-center justify-center gap-2 rounded-[5px] border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        accountType === "individual"
                          ? "border-[#1B4962] bg-[#1B4962] text-white"
                          : "border-[#DCE4EC] bg-white text-[#102030] hover:border-[#1B4962]"
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Individual Account</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={accountType === "joint"}
                      onClick={() => setAccountType("joint")}
                      className={`flex items-center justify-center gap-2 rounded-[5px] border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        accountType === "joint"
                          ? "border-[#1B4962] bg-[#1B4962] text-white"
                          : "border-[#DCE4EC] bg-white text-[#102030] hover:border-[#1B4962]"
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Joint Account</span>
                    </button>
                  </div>
                </div>

                {accountType === "joint" ? (
                  <div className="rounded-[5px] bg-[#F6F8FA] border border-[#DCE4EC] p-4 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField id="set-joint-name" label="Co-Holder Full Name">
                        <TextInput
                          id="set-joint-name"
                          required
                          maxLength={120}
                          value={jointHolderName}
                          onChange={(e) => setJointHolderName(e.target.value)}
                          placeholder="Full legal name"
                        />
                      </FormField>
                      <FormField id="set-joint-email" label="Co-Holder Email Address">
                        <TextInput
                          id="set-joint-email"
                          type="email"
                          required
                          maxLength={200}
                          value={jointHolderEmail}
                          onChange={(e) => setJointHolderEmail(e.target.value)}
                          placeholder="coholder@domain.com"
                        />
                      </FormField>
                    </div>
                    <p className="text-xs text-[#4A5B6C] leading-relaxed">
                      Joint Account status activates immediately upon saving and automatically sends an email confirmation notice to your primary address, your co-holder, and BitfuryTech administration.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[#4A5B6C] leading-relaxed">
                    Individual accounts operate under sole primary holder custody without a listed co-holder.
                  </p>
                )}

                <Button type="submit" loading={ownershipBusy}>
                  {accountType === "joint"
                    ? activeOwnership.accountType === "joint"
                      ? "Update Joint Co-Holder & Notify"
                      : "Activate Joint Account"
                    : "Save Individual Account"}
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Notification & Payout Security Preferences"
              subtitle="Saved securely through authenticated backend profile validation"
              action={<DashboardSymbol icon={Shield} tone="navy" size="md" />}
            />
            <CardBody className="space-y-5">
              {error && (
                <NotificationBanner
                  tone="error"
                  message={error}
                  onDismiss={() => setError(null)}
                />
              )}
              {saved && (
                <NotificationBanner
                  tone="success"
                  message="Security and notification settings updated."
                  onDismiss={() => setSaved(false)}
                />
              )}

              <form onSubmit={handleSavePreferences} className="space-y-4">
                <FormField id="set-rail" label="Default Settlement Rail">
                  <SelectInput
                    id="set-rail"
                    value={preferredRail}
                    onChange={(e) =>
                      setPreferredRail(
                        e.target.value as
                          | "USDT (TRC20)"
                          | "Bitcoin (BTC)"
                          | "Ethereum (ETH)"
                          | "Bank Wire"
                      )
                    }
                  >
                    <option value="USDT (TRC20)">USDT (TRC20)</option>
                    <option value="Bitcoin (BTC)">Bitcoin (BTC)</option>
                    <option value="Ethereum (ETH)">Ethereum (ETH)</option>
                    <option value="Bank Wire">Bank Wire</option>
                  </SelectInput>
                </FormField>

                <label className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 cursor-pointer">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Settlement &amp; Ledger Email Alerts
                    </p>
                    <p className="text-xs text-slate-500">
                      Receive alerts when deposits, withdrawals, or allocations settle.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                    className="w-4 h-4 accent-[#1B4962]"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Enhanced Payout Verification Flag
                    </p>
                    <p className="text-xs text-slate-500">
                      Require manual confirmation sign-off prior to outbound withdrawal settlement.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={twoFactorEnabled}
                    onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#1B4962]"
                  />
                </label>

                <Button type="submit" loading={saving}>
                  Save Preferences
                </Button>
              </form>
            </CardBody>
          </Card>
        </div>

        <div className="lg:col-span-5 min-w-0 space-y-6">
          <Card>
            <CardHeader
              title="Dashboard Background Appearance"
              subtitle="Switch across all investor & admin dashboard sections"
              action={
                <DashboardSymbol
                  icon={isNavyTheme ? Moon : Sun}
                  tone={isNavyTheme ? "navy" : "amber"}
                  size="md"
                />
              }
            />
            <CardBody className="space-y-4 text-xs">
              <div className="flex items-center justify-between gap-4 rounded-[5px] bg-[#F6F8FA] border border-[#DCE4EC] px-3.5 py-3">
                <div className="min-w-0">
                  <p className="font-semibold text-[#102030]">
                    Navy Dark Blue Background
                  </p>
                  <p className="text-[#4A5B6C] mt-0.5">
                    {isNavyTheme
                      ? "Active across all dashboard sections"
                      : "Currently using Light Canvas"}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isNavyTheme}
                  aria-label="Toggle Navy Dark Blue dashboard background"
                  onClick={toggleTheme}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                    isNavyTheme
                      ? "bg-[#E94D65] border-[#E94D65]"
                      : "bg-[#CBD6E2] border-[#B4C3D2]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                      isNavyTheme ? "translate-x-5.5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div
                role="group"
                aria-label="Dashboard background theme options"
                className="grid grid-cols-2 gap-2.5"
              >
                <button
                  type="button"
                  aria-pressed={!isNavyTheme}
                  onClick={() => setTheme("light")}
                  className={`flex items-center justify-center gap-2 rounded-[5px] border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    !isNavyTheme
                      ? "border-[#1B4962] bg-[#1B4962] text-white"
                      : "border-[#DCE4EC] bg-white text-[#102030] hover:border-[#1B4962]"
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light Canvas</span>
                </button>
                <button
                  type="button"
                  aria-pressed={isNavyTheme}
                  onClick={() => setTheme("navy")}
                  className={`flex items-center justify-center gap-2 rounded-[5px] border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isNavyTheme
                      ? "border-[#E94D65] bg-[#1B4962] text-white"
                      : "border-[#DCE4EC] bg-white text-[#102030] hover:border-[#1B4962]"
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Navy Dark Blue</span>
                </button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Password & Authentication Security"
              action={<DashboardSymbol icon={KeyRound} tone="amber" size="md" />}
            />
            <CardBody className="space-y-4 text-xs">
              {pwdError && (
                <NotificationBanner
                  tone="error"
                  message={pwdError}
                  onDismiss={() => setPwdError(null)}
                />
              )}
              {pwdSuccess && (
                <NotificationBanner
                  tone="success"
                  message={pwdSuccess}
                  onDismiss={() => setPwdSuccess(null)}
                />
              )}
              {resetSent && (
                <NotificationBanner
                  tone="success"
                  message={resetSent}
                  onDismiss={() => setResetSent(null)}
                />
              )}

              {hasPasswordProvider ? (
                <form onSubmit={handlePasswordChange} className="space-y-3">
                  <FormField id="set-cur-pwd" label="Current Password">
                    <TextInput
                      id="set-cur-pwd"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                    />
                  </FormField>
                  <FormField id="set-new-pwd" label="New Password">
                    <TextInput
                      id="set-new-pwd"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                    />
                  </FormField>
                  <FormField id="set-conf-pwd" label="Confirm New Password">
                    <TextInput
                      id="set-conf-pwd"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Repeat new password"
                    />
                  </FormField>
                  <Button type="submit" size="sm" loading={pwdBusy}>
                    Update Password
                  </Button>
                </form>
              ) : (
                <div className="rounded-md bg-slate-50 border border-slate-200 p-3 text-slate-600 leading-relaxed">
                  Your account signs in with Google Authentication and does not have an email password set yet. Use the reset link below to configure a password.
                </div>
              )}

              <div className={hasPasswordProvider ? "pt-3 border-t border-slate-100 space-y-2.5" : "space-y-2.5"}>
                <p className="text-slate-600 leading-relaxed">
                  {hasPasswordProvider ? "Or send a password recovery link to" : "Send a secure password setup link to"}{" "}
                  <strong className="text-slate-900 break-all">{user?.email}</strong>.
                </p>
                <Button
                  variant={hasPasswordProvider ? "outline" : "primary"}
                  size="sm"
                  loading={resetBusy}
                  onClick={() => void handlePasswordReset()}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{hasPasswordProvider ? "Send Password Reset Email" : "Send Password Setup Email"}</span>
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Active Sessions & Support"
              action={<DashboardSymbol icon={Monitor} tone="navy" size="md" />}
            />
            <CardBody className="space-y-3 text-xs">
              {sessionNotice && (
                <NotificationBanner
                  tone="success"
                  message={sessionNotice}
                  onDismiss={() => setSessionNotice(null)}
                />
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-slate-500">Authenticated Identity</span>
                <span className="font-mono text-slate-800 break-all">{user?.email}</span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-slate-500">Session Expiration</span>
                <span className="font-mono text-slate-800">
                  {backendSession?.expiresAt
                    ? new Date(backendSession.expiresAt * 1000).toISOString().slice(0, 16).replace("T", " ") + " UTC"
                    : "Active"}
                </span>
              </div>

              {sessions.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Active Browser Sessions ({sessions.length})
                  </p>
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {sessions.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50/70 px-2.5 py-2"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate">
                            {s.current ? "Current Browser Session" : "Signed-In Device"}
                            {s.ipAddress ? ` · ${s.ipAddress}` : ""}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {s.userAgent ? s.userAgent.slice(0, 48) : "Web Client"}
                          </p>
                        </div>
                        {s.current ? (
                          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                            Active
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={sessionsBusy}
                            onClick={() => void handleRevokeSession(s.id)}
                            aria-label="Revoke session"
                            className="shrink-0 p-1 text-slate-500 hover:text-[#E94D65] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap gap-2">
                <Button variant="danger" size="sm" onClick={() => void handleSignOutAll()}>
                  <LogOut className="w-3.5 h-3.5" />
                  <span>End Current Session</span>
                </Button>
                {sessions.length > 1 && (
                  <Button
                    variant="outline"
                    size="sm"
                    loading={sessionsBusy}
                    onClick={() => void handleRevokeOtherSessions()}
                  >
                    <span>Sign Out Other Devices</span>
                  </Button>
                )}
                <Link to="/contact" className={buttonClasses({ variant: "outline", size: "sm" })}>
                  Account Support
                </Link>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
