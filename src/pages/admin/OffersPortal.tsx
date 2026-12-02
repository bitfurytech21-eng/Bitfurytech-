import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  Home,
  KeyRound,
  Plane,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  DashboardSymbol,
  DataTable,
  ErrorState,
  FormField,
  Modal,
  NotificationBanner,
  SelectInput,
  SkeletonBlock,
  TableColumn,
  TextAreaInput,
  TextInput,
} from "../../components/ui";
import { formatIsoDate, sessionApiRequest } from "../../services/dashboardApi";
import { formatUsd } from "../../trading/tradingPage";
import {
  MASTER_PRO_AUTOMOBILES,
  MASTER_PRO_HOMES,
  OPTION_LABELS,
  SLOT_LABELS,
  type CustomerOfferEvaluationSummary,
  type OfferOption,
  type OfferSlot,
  type OfferStatus,
  validatePartnerCountForBatch,
} from "../../lib/offerLogic";

interface CustomerChoice {
  uid: string;
  email: string;
  displayName: string;
  accountStatus: string;
  walletBalance: number;
  totalDeposit: number;
}

interface OfferApplicationDTO {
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

interface AdminOffersDashboardResponse {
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

interface CustomerOfferEvaluationResponse {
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

const SLOT_OPTIONS: Record<OfferSlot, OfferOption[]> = {
  slot_a: ["beginners_30"],
  slot_b: ["batch_a", "batch_b", "batch_c"],
  slot_3: ["automobile", "home", "cash_conversion"],
};

function OfferStatusIndicator({ status }: { status: OfferStatus }) {
  if (status === "Credited") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[4px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Credited</span>
      </span>
    );
  }
  if (status === "Approved" || status === "Disbursed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#B8CBD9] bg-[#EDF3F7] px-2 py-0.5 text-[11px] font-semibold text-[#1B4962] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === "Rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#E94D65]/40 bg-[#FDF1F3] px-2 py-0.5 text-[11px] font-semibold text-[#9F1239] whitespace-nowrap">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        <span>Rejected</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-[4px] border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" />
      <span>Pending Review</span>
    </span>
  );
}

export default function AdminOffersPortal() {
  const [dashboard, setDashboard] = useState<AdminOffersDashboardResponse | null>(null);
  const [customers, setCustomers] = useState<CustomerChoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ tone: "success" | "error" | "info"; text: string } | null>(
    null
  );

  const [activeTab, setActiveTab] = useState<"queue" | "evaluate" | "digits">("queue");
  const [slotFilter, setSlotFilter] = useState<"all" | OfferSlot>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | OfferStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Evaluation & Enrollment state
  const [selectedUid, setSelectedUid] = useState("");
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalData, setEvalData] = useState<CustomerOfferEvaluationResponse | null>(null);
  const [issuingDigit, setIssuingDigit] = useState(false);
  const [copiedDigit, setCopiedDigit] = useState<string | null>(null);

  const [enrollSlot, setEnrollSlot] = useState<OfferSlot>("slot_a");
  const [enrollOption, setEnrollOption] = useState<OfferOption>("beginners_30");
  const [enrollRewardUsd, setEnrollRewardUsd] = useState("");
  const [enrollDestination, setEnrollDestination] = useState("");
  const [enrollPartnerCount, setEnrollPartnerCount] = useState("1");
  const [enrollAutoPreset, setEnrollAutoPreset] = useState(MASTER_PRO_AUTOMOBILES[0].id);
  const [enrollHomePreset, setEnrollHomePreset] = useState(MASTER_PRO_HOMES[0].id);
  const [enrollAssetSelection, setEnrollAssetSelection] = useState(MASTER_PRO_AUTOMOBILES[0].label);
  const [enrollPropertyAddress, setEnrollPropertyAddress] = useState(MASTER_PRO_HOMES[0].address);
  const [issueDigitOnEnroll, setIssueDigitOnEnroll] = useState(true);
  const [enrollOverrideUsed, setEnrollOverrideUsed] = useState(false);
  const [enrollOverrideReason, setEnrollOverrideReason] = useState("");
  const [enrollAdminNote, setEnrollAdminNote] = useState("");
  const [submittingEnroll, setSubmittingEnroll] = useState(false);

  // Review / Settlement modal state
  const [reviewApp, setReviewApp] = useState<OfferApplicationDTO | null>(null);
  const [reviewRewardUsd, setReviewRewardUsd] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [reviewOverrideUsed, setReviewOverrideUsed] = useState(false);
  const [reviewOverrideReason, setReviewOverrideReason] = useState("");
  const [resolvingAction, setResolvingAction] = useState<string | null>(null);

  const loadPortal = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [offersRes, customersRes] = await Promise.all([
        sessionApiRequest<AdminOffersDashboardResponse>("/api/admin/offers"),
        sessionApiRequest<{ customers: CustomerChoice[] }>("/api/admin/customers"),
      ]);
      setDashboard(offersRes);
      setCustomers(customersRes.customers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load Admin Offer Portal.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadPortal(false);
  }, [loadPortal]);

  const loadCustomerEvaluation = useCallback(async (uid: string) => {
    if (!uid) {
      setEvalData(null);
      return;
    }
    setEvalLoading(true);
    try {
      const res = await sessionApiRequest<CustomerOfferEvaluationResponse>(
        `/api/admin/offers/evaluate/${encodeURIComponent(uid)}`
      );
      setEvalData(res);
      const slotAEval = res.evaluation.evaluations.find((e) => e.slot === "slot_a");
      if (slotAEval && slotAEval.recommendedRewardUsd > 0) {
        setEnrollRewardUsd(String(slotAEval.recommendedRewardUsd));
      } else {
        setEnrollRewardUsd("");
      }
      setEnrollOverrideUsed(false);
      setEnrollOverrideReason("");
    } catch (err) {
      setBanner({
        tone: "error",
        text: err instanceof Error ? err.message : "Unable to evaluate customer eligibility.",
      });
      setEvalData(null);
    } finally {
      setEvalLoading(false);
    }
  }, []);

  const handleSelectCustomer = (uid: string) => {
    setSelectedUid(uid);
    void loadCustomerEvaluation(uid);
  };

  const applyTierToForm = (slot: OfferSlot, option: OfferOption) => {
    setEnrollSlot(slot);
    setEnrollOption(option);
    if (slot === "slot_a") {
      const matched = evalData?.evaluation.evaluations.find((e) => e.slot === "slot_a");
      setEnrollRewardUsd(
        matched && matched.recommendedRewardUsd > 0 ? String(matched.recommendedRewardUsd) : ""
      );
    } else if (slot === "slot_b") {
      setEnrollRewardUsd("0");
      setEnrollPartnerCount(option === "batch_a" ? "0" : "1");
    } else if (slot === "slot_3") {
      if (option === "automobile") {
        const autoPreset = MASTER_PRO_AUTOMOBILES[0];
        setEnrollAutoPreset(autoPreset.id);
        setEnrollAssetSelection(autoPreset.label);
        setEnrollPropertyAddress("");
        setEnrollRewardUsd("0");
      } else if (option === "home") {
        const homePreset = MASTER_PRO_HOMES[0];
        setEnrollHomePreset(homePreset.id);
        setEnrollAssetSelection(homePreset.label);
        setEnrollPropertyAddress(homePreset.address);
        setEnrollRewardUsd("0");
      } else {
        const matched = evalData?.evaluation.evaluations.find((e) => e.slot === "slot_3");
        setEnrollAssetSelection("Withdrawable USD Cash Conversion");
        setEnrollPropertyAddress("");
        setEnrollRewardUsd(
          matched && matched.recommendedRewardUsd > 0 ? String(matched.recommendedRewardUsd) : "150000"
        );
      }
    }
  };

  const selectedTierEval = useMemo(() => {
    if (!evalData) return null;
    if (enrollSlot === "slot_3") {
      return evalData.evaluation.evaluations.find((e) => e.slot === "slot_3") ?? null;
    }
    return (
      evalData.evaluation.evaluations.find(
        (e) => e.slot === enrollSlot && e.option === enrollOption
      ) ?? null
    );
  }, [evalData, enrollSlot, enrollOption]);

  const handleCopyDigit = async (digit: string) => {
    try {
      await navigator.clipboard.writeText(digit);
      setCopiedDigit(digit);
      setTimeout(() => setCopiedDigit(null), 2000);
    } catch {
      setBanner({ tone: "info", text: `Qualification Access Digit: ${digit}` });
    }
  };

  const handleIssueAccessDigit = async (uid: string) => {
    if (!uid) return;
    setIssuingDigit(true);
    setBanner(null);
    try {
      const res = await sessionApiRequest<{ ok: boolean; uid: string; accessDigit: string }>(
        `/api/admin/offers/customers/${encodeURIComponent(uid)}/access-digit`,
        { method: "POST" }
      );
      setBanner({
        tone: "success",
        text: `Issued qualification access digit ${res.accessDigit}. The client can now view it in their Exclusive Offers dashboard.`,
      });
      await Promise.all([loadPortal(true), loadCustomerEvaluation(uid)]);
    } catch (err) {
      setBanner({
        tone: "error",
        text: err instanceof Error ? err.message : "Unable to issue access digit.",
      });
    } finally {
      setIssuingDigit(false);
    }
  };

  const handleEnrollSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedUid) {
      setBanner({ tone: "error", text: "Select a customer account before enrolling an offer." });
      return;
    }

    if (enrollSlot === "slot_b") {
      if (!enrollDestination.trim()) {
        setBanner({ tone: "error", text: "Enter a war-free destination city or state for Slot B." });
        return;
      }
      const pCount = Number(enrollPartnerCount);
      const partnerErr = validatePartnerCountForBatch(enrollOption, pCount);
      if (partnerErr && !enrollOverrideUsed) {
        setBanner({ tone: "error", text: `${partnerErr} Enable Administrative Override to bypass.` });
        return;
      }
    }

    if (selectedTierEval && !selectedTierEval.eligible && !enrollOverrideUsed) {
      setBanner({
        tone: "error",
        text: "This customer does not meet automatic rules for the chosen tier. Check Administrative Override and enter a justification to proceed.",
      });
      return;
    }

    if (enrollOverrideUsed && enrollOverrideReason.trim().length < 4) {
      setBanner({
        tone: "error",
        text: "Provide an Administrative Override reason (at least 4 characters).",
      });
      return;
    }

    setSubmittingEnroll(true);
    setBanner(null);
    try {
      const payload = {
        userId: selectedUid,
        slot: enrollSlot,
        optionKey: enrollOption,
        rewardUsd: enrollRewardUsd ? Number(enrollRewardUsd) : 0,
        destination: enrollSlot === "slot_b" ? enrollDestination.trim() : "",
        partnerCount: enrollSlot === "slot_b" ? Number(enrollPartnerCount || 0) : 0,
        assetSelection: enrollSlot === "slot_3" ? enrollAssetSelection.trim() : "",
        propertyAddress:
          enrollSlot === "slot_3" && enrollOption === "home" ? enrollPropertyAddress.trim() : "",
        issueAccessDigit: issueDigitOnEnroll,
        overrideUsed: enrollOverrideUsed,
        overrideReason: enrollOverrideUsed ? enrollOverrideReason.trim() : "",
        adminNote: enrollAdminNote.trim(),
      };

      const res = await sessionApiRequest<{ ok: boolean; application: OfferApplicationDTO }>(
        "/api/admin/offers",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      setBanner({
        tone: "success",
        text: `Enrolled ${res.application.customerName} in ${res.application.slotLabel} (${res.application.optionLabel}). Review and settle it in the Applications Queue.`,
      });
      setEnrollDestination("");
      setEnrollAdminNote("");
      setEnrollOverrideUsed(false);
      setEnrollOverrideReason("");
      await Promise.all([loadPortal(true), loadCustomerEvaluation(selectedUid)]);
      setActiveTab("queue");
    } catch (err) {
      setBanner({
        tone: "error",
        text: err instanceof Error ? err.message : "Unable to create offer application.",
      });
    } finally {
      setSubmittingEnroll(false);
    }
  };

  const openReviewModal = (app: OfferApplicationDTO) => {
    setReviewApp(app);
    setReviewRewardUsd(app.rewardUsd > 0 ? String(app.rewardUsd) : "");
    setReviewNote(app.adminNote || "");
    setReviewOverrideUsed(false);
    setReviewOverrideReason("");
  };

  const handleResolveApplication = async (
    action: "approve_credit" | "approve_award" | "mark_disbursed" | "reject"
  ) => {
    if (!reviewApp) return;
    if (action === "reject" && reviewNote.trim().length < 3) {
      setBanner({ tone: "error", text: "Enter a rejection note (at least 3 characters)." });
      return;
    }
    if (reviewOverrideUsed && reviewOverrideReason.trim().length < 4) {
      setBanner({
        tone: "error",
        text: "Provide an override justification (at least 4 characters).",
      });
      return;
    }

    setResolvingAction(action);
    setBanner(null);
    try {
      const res = await sessionApiRequest<{ ok: boolean; application: OfferApplicationDTO }>(
        `/api/admin/offers/${encodeURIComponent(reviewApp.id)}/resolve`,
        {
          method: "POST",
          body: JSON.stringify({
            action,
            rewardUsd: reviewRewardUsd ? Number(reviewRewardUsd) : undefined,
            note: reviewNote.trim(),
            overrideUsed: reviewOverrideUsed,
            overrideReason: reviewOverrideUsed ? reviewOverrideReason.trim() : "",
          }),
        }
      );
      setReviewApp(null);
      setBanner({
        tone: "success",
        text:
          action === "approve_credit"
            ? `Credited ${formatUsd(res.application.rewardUsd)} to ${res.application.customerName}'s wallet (${res.application.ledgerReference}).`
            : `Updated ${res.application.slotLabel} application to ${res.application.status}.`,
      });
      await loadPortal(true);
      if (selectedUid && selectedUid === res.application.userId) {
        await loadCustomerEvaluation(selectedUid);
      }
    } catch (err) {
      setBanner({
        tone: "error",
        text: err instanceof Error ? err.message : "Unable to resolve offer application.",
      });
    } finally {
      setResolvingAction(null);
    }
  };

  const filteredApplications = useMemo(() => {
    const apps = dashboard?.applications ?? [];
    const q = searchQuery.trim().toLowerCase();
    return apps.filter((app) => {
      if (slotFilter !== "all" && app.slot !== slotFilter) return false;
      if (statusFilter !== "all" && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        app.customerName.toLowerCase().includes(q) ||
        app.userEmail.toLowerCase().includes(q) ||
        (app.accessDigit ?? "").toLowerCase().includes(q) ||
        app.optionLabel.toLowerCase().includes(q) ||
        app.destination.toLowerCase().includes(q) ||
        app.assetSelection.toLowerCase().includes(q)
      );
    });
  }, [dashboard, slotFilter, statusFilter, searchQuery]);

  const queueColumns: TableColumn<OfferApplicationDTO>[] = [
    {
      key: "customer",
      header: "Client & Access Digit",
      render: (app) => (
        <div className="min-w-0">
          <p className="font-semibold text-[#102030] truncate max-w-[180px]">{app.customerName}</p>
          <p className="text-[11px] text-[#5A6B7C] truncate max-w-[180px]">{app.userEmail}</p>
          {app.accessDigit ? (
            <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#1B4962]">
              {app.accessDigit}
            </p>
          ) : (
            <p className="mt-0.5 text-[11px] text-[#718096]">No digit issued</p>
          )}
        </div>
      ),
    },
    {
      key: "slot",
      header: "Slot & Program Option",
      render: (app) => (
        <div>
          <p className="font-semibold text-[#102030]">{app.slotLabel}</p>
          <p className="text-[11px] text-[#5A6B7C]">{app.optionLabel}</p>
        </div>
      ),
    },
    {
      key: "details",
      header: "Award / Holiday Detail",
      render: (app) => {
        if (app.slot === "slot_b") {
          return (
            <div>
              <p className="font-medium text-[#102030]">{app.destination || "Destination pending"}</p>
              <p className="text-[11px] text-[#5A6B7C]">
                {app.partnerCount} partner(s) · $0.00 balance deduction
              </p>
            </div>
          );
        }
        if (app.slot === "slot_3" && app.optionKey !== "cash_conversion") {
          return (
            <div>
              <p className="font-medium text-[#102030]">{app.assetSelection || "Asset allocation"}</p>
              {app.propertyAddress && (
                <p className="text-[11px] text-[#5A6B7C] truncate max-w-[220px]">
                  {app.propertyAddress}
                </p>
              )}
            </div>
          );
        }
        return (
          <div>
            <p className="font-mono tabular-nums font-bold text-[#102030]">
              {formatUsd(app.rewardUsd)}
            </p>
            {app.ledgerReference && (
              <p className="font-mono text-[11px] text-emerald-700">{app.ledgerReference}</p>
            )}
          </div>
        );
      },
    },
    {
      key: "governance",
      header: "Governance",
      render: (app) =>
        app.overrideUsed ? (
          <span className="inline-flex items-center gap-1 rounded-[4px] border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900 whitespace-nowrap">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>Override</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#DCE4EC] bg-[#F6F8FA] px-2 py-0.5 text-[11px] font-medium text-[#3B4C5E] whitespace-nowrap">
            <UserCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Rule Verified</span>
          </span>
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (app) => <OfferStatusIndicator status={app.status} />,
    },
    {
      key: "created",
      header: "Created",
      render: (app) => (
        <span className="font-mono text-[#5A6B7C] whitespace-nowrap">
          {formatIsoDate(app.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (app) => (
        <Button variant="outline" size="sm" onClick={() => openReviewModal(app)}>
          <span>{app.status === "Credited" || app.status === "Rejected" ? "View" : "Review"}</span>
        </Button>
      ),
    },
  ];

  const canModalCredit =
    reviewApp !== null &&
    (reviewApp.slot === "slot_a" ||
      (reviewApp.slot === "slot_3" && reviewApp.optionKey === "cash_conversion")) &&
    reviewApp.status !== "Credited" &&
    reviewApp.status !== "Rejected";

  const canModalNonCashAction =
    reviewApp !== null &&
    !canModalCredit &&
    reviewApp.status !== "Disbursed" &&
    reviewApp.status !== "Credited" &&
    reviewApp.status !== "Rejected";

  return (
    <AdminLayout
      title="BitfuryTech Offer Portal"
      subtitle="Evaluate Slot A, Slot B, and Slot 3 eligibility, issue qualification access digits, apply governed overrides, and process settlements."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            loading={refreshing}
            onClick={() => void loadPortal(true)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setActiveTab("evaluate")}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Evaluate &amp; Enroll Client</span>
          </Button>
        </div>
      }
    >
      {banner && (
        <NotificationBanner
          tone={banner.tone}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      {error ? (
        <ErrorState
          title="Unable to Load Offer Portal"
          message={error}
          onRetry={() => void loadPortal(false)}
        />
      ) : loading || !dashboard ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} padding="md">
                <SkeletonBlock className="h-16 w-full" />
              </Card>
            ))}
          </div>
          <Card padding="lg">
            <SkeletonBlock className="h-64 w-full" />
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top KPI Row */}
          <section
            aria-label="Offer portal metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            <Card padding="md" className="flex min-w-0 items-center gap-4 border-[#DCE4EC]">
              <DashboardSymbol icon={Award} tone="navy" size="lg" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5A6B7C]">Total Applications</p>
                <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#102030]">
                  {dashboard.stats.totalApplications}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5A6B7C]">
                  {dashboard.accessDigits.length} digits issued
                </p>
              </div>
            </Card>

            <Card padding="md" className="flex min-w-0 items-center gap-4 border-[#DCE4EC]">
              <DashboardSymbol icon={Clock} tone="amber" size="lg" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5A6B7C]">Pending Review</p>
                <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#102030]">
                  {dashboard.stats.pendingReviewCount}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5A6B7C]">Awaiting governance sign-off</p>
              </div>
            </Card>

            <Card padding="md" className="flex min-w-0 items-center gap-4 border-[#DCE4EC]">
              <DashboardSymbol icon={Plane} tone="navy" size="lg" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5A6B7C]">Approved / Disbursed Awards</p>
                <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#102030]">
                  {dashboard.stats.approvedOrDisbursedCount}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5A6B7C]">Slot B trips &amp; physical assets</p>
              </div>
            </Card>

            <Card padding="md" className="flex min-w-0 items-center gap-4 border-[#DCE4EC]">
              <DashboardSymbol icon={DollarSign} tone="green" size="lg" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5A6B7C]">Credited Offer Rewards</p>
                <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#102030] truncate">
                  {formatUsd(dashboard.stats.totalCreditedUsd)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5A6B7C]">
                  {dashboard.stats.creditedCount} ledger settlement(s)
                </p>
              </div>
            </Card>
          </section>

          {/* Segmented Portal Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Offer portal sections"
            className="flex flex-wrap gap-2 border-b border-[#DCE4EC] pb-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "queue"}
              onClick={() => setActiveTab("queue")}
              className={`px-4 py-2 text-xs font-semibold rounded-[5px] border transition-colors cursor-pointer ${
                activeTab === "queue"
                  ? "bg-[#1B4962] border-[#1B4962] text-white"
                  : "bg-white border-[#DCE4EC] text-[#3B4C5E] hover:bg-[#F6F8FA]"
              }`}
            >
              Applications &amp; Settlement Queue ({dashboard.applications.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "evaluate"}
              onClick={() => setActiveTab("evaluate")}
              className={`px-4 py-2 text-xs font-semibold rounded-[5px] border transition-colors cursor-pointer ${
                activeTab === "evaluate"
                  ? "bg-[#1B4962] border-[#1B4962] text-white"
                  : "bg-white border-[#DCE4EC] text-[#3B4C5E] hover:bg-[#F6F8FA]"
              }`}
            >
              Evaluate Customer &amp; Enroll Offer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "digits"}
              onClick={() => setActiveTab("digits")}
              className={`px-4 py-2 text-xs font-semibold rounded-[5px] border transition-colors cursor-pointer ${
                activeTab === "digits"
                  ? "bg-[#1B4962] border-[#1B4962] text-white"
                  : "bg-white border-[#DCE4EC] text-[#3B4C5E] hover:bg-[#F6F8FA]"
              }`}
            >
              Qualification Access Digits ({dashboard.accessDigits.length})
            </button>
          </div>

          {/* TAB 1: APPLICATIONS & SETTLEMENT QUEUE */}
          {activeTab === "queue" && (
            <Card>
              <CardHeader
                title="Offer Applications & Settlement Queue"
                action={
                  <span className="text-xs font-medium text-[#5A6B7C]">
                    Showing {filteredApplications.length} of {dashboard.applications.length}
                  </span>
                }
              />
              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5 relative">
                    <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search client, email, access digit, destination..."
                      aria-label="Search offer applications"
                      className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-[#DCE4EC] rounded-[5px] text-[#102030] focus:outline-none focus:ring-2 focus:ring-[#1B4962]/25 focus:border-[#1B4962]"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <SelectInput
                      value={slotFilter}
                      onChange={(e) => setSlotFilter(e.target.value as "all" | OfferSlot)}
                      aria-label="Filter by offer slot"
                    >
                      <option value="all">All Offer Slots</option>
                      <option value="slot_a">Slot A · Beginners Offer</option>
                      <option value="slot_b">Slot B · Holiday / Vacation</option>
                      <option value="slot_3">Slot 3 · Master Pro Offer</option>
                    </SelectInput>
                  </div>
                  <div className="md:col-span-3">
                    <SelectInput
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as "all" | OfferStatus)}
                      aria-label="Filter by status"
                    >
                      <option value="all">All Statuses</option>
                      <option value="Pending Review">Pending Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Credited">Credited</option>
                      <option value="Disbursed">Disbursed</option>
                      <option value="Rejected">Rejected</option>
                    </SelectInput>
                  </div>
                </div>

                <DataTable
                  columns={queueColumns}
                  rows={filteredApplications}
                  rowKey={(app) => app.id}
                  emptyTitle="No Offer Applications Found"
                  emptyDescription="Evaluate a client account and enroll an application under Slots A, B, or 3."
                  emptyAction={
                    <Button variant="primary" size="sm" onClick={() => setActiveTab("evaluate")}>
                      Evaluate &amp; Enroll Client
                    </Button>
                  }
                />
              </CardBody>
            </Card>
          )}

          {/* TAB 2: EVALUATE CUSTOMER & ENROLL OFFER */}
          {activeTab === "evaluate" && (
            <div className="space-y-6">
              <Card>
                <CardHeader
                  title="1. Select Customer Account for Automated Eligibility Check"
                  action={
                    <span className="text-xs text-[#5A6B7C]">
                      {customers.length} active investor accounts
                    </span>
                  }
                />
                <CardBody className="space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
                    <div className="lg:col-span-7">
                      <FormField
                        id="offer-customer-select"
                        label="Customer Account"
                        hint="Select an investor to inspect real-time Total Deposit, Total Invest, active plan tiers, and account span."
                      >
                        <SelectInput
                          id="offer-customer-select"
                          value={selectedUid}
                          onChange={(e) => handleSelectCustomer(e.target.value)}
                        >
                          <option value="">-- Choose a client account --</option>
                          {customers.map((c) => (
                            <option key={c.uid} value={c.uid}>
                              {c.displayName} ({c.email}) — Deposit {formatUsd(c.totalDeposit)}
                            </option>
                          ))}
                        </SelectInput>
                      </FormField>
                    </div>

                    {evalData && (
                      <div className="lg:col-span-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[5px] border border-[#DCE4EC] bg-[#F6F8FA] p-3.5">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A6B7C]">
                            Qualification Access Digit
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <KeyRound className="h-4 w-4 text-[#1B4962] shrink-0" />
                            <span className="font-mono text-sm font-bold text-[#102030] truncate">
                              {evalData.customer.accessDigit ?? "Not yet issued"}
                            </span>
                            {evalData.customer.accessDigit && (
                              <button
                                type="button"
                                onClick={() => void handleCopyDigit(evalData.customer.accessDigit!)}
                                className="p-1 text-[#5A6B7C] hover:text-[#102030] cursor-pointer"
                                title="Copy access digit"
                              >
                                {copiedDigit === evalData.customer.accessDigit ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          loading={issuingDigit}
                          onClick={() => void handleIssueAccessDigit(evalData.customer.uid)}
                        >
                          {evalData.customer.accessDigit ? "Rotate Digit" : "Issue Digit"}
                        </Button>
                      </div>
                    )}
                  </div>

                  {evalLoading && <SkeletonBlock className="h-44 w-full" />}

                  {!evalLoading && evalData && (
                    <>
                      {/* Live Client Metrics Strip */}
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 border-t border-[#DCE4EC] pt-4">
                        <div className="rounded-[5px] border border-[#DCE4EC] p-3">
                          <p className="text-[11px] text-[#5A6B7C]">Total Deposit</p>
                          <p className="mt-1 text-base font-bold font-mono tabular-nums text-[#102030]">
                            {formatUsd(evalData.evaluation.metrics.totalDeposit)}
                          </p>
                        </div>
                        <div className="rounded-[5px] border border-[#DCE4EC] p-3">
                          <p className="text-[11px] text-[#5A6B7C]">Total Invest</p>
                          <p className="mt-1 text-base font-bold font-mono tabular-nums text-[#102030]">
                            {formatUsd(evalData.evaluation.metrics.totalInvest)}
                          </p>
                        </div>
                        <div className="rounded-[5px] border border-[#DCE4EC] p-3">
                          <p className="text-[11px] text-[#5A6B7C]">Wallet Balance</p>
                          <p className="mt-1 text-base font-bold font-mono tabular-nums text-[#102030]">
                            {formatUsd(evalData.evaluation.metrics.walletBalance)}
                          </p>
                        </div>
                        <div className="rounded-[5px] border border-[#DCE4EC] p-3">
                          <p className="text-[11px] text-[#5A6B7C]">Account Span</p>
                          <p className="mt-1 text-base font-bold font-mono tabular-nums text-[#102030]">
                            {evalData.evaluation.metrics.accountAgeMonths} mo
                          </p>
                        </div>
                        <div className="col-span-2 md:col-span-1 rounded-[5px] border border-[#DCE4EC] p-3">
                          <p className="text-[11px] text-[#5A6B7C]">Active / Past Plans</p>
                          <p className="mt-1 text-xs font-semibold text-[#102030] truncate">
                            {evalData.evaluation.metrics.planNames.length
                              ? evalData.evaluation.metrics.planNames.join(", ")
                              : "None"}
                          </p>
                        </div>
                      </div>

                      {/* Automated 5-Tier Eligibility Matrix */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold font-heading text-[#102030]">
                            Automated Qualification Matrix (click a tier to prefill enrollment)
                          </h3>
                          <span className="text-xs text-[#5A6B7C]">5 evaluated offer tiers</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {evalData.evaluation.evaluations.map((tier) => {
                            const isSelected =
                              enrollSlot === tier.slot &&
                              (tier.slot === "slot_3" || enrollOption === tier.option);
                            return (
                              <button
                                key={tier.key}
                                type="button"
                                onClick={() => applyTierToForm(tier.slot, tier.option)}
                                className={`text-left rounded-[5px] border p-4 transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-[#1B4962] bg-[#EDF3F7]/70 ring-1 ring-[#1B4962]"
                                    : "border-[#DCE4EC] bg-white hover:border-[#1B4962]/50"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold font-heading text-[#102030]">
                                      {tier.title}
                                    </p>
                                    <p className="text-[11px] text-[#5A6B7C] mt-0.5">
                                      {tier.subtitle}
                                    </p>
                                  </div>
                                  {tier.eligible ? (
                                    <span className="inline-flex items-center gap-1 rounded-[4px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 shrink-0">
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                      <span>Qualified</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#DCE4EC] bg-[#F6F8FA] px-2 py-0.5 text-[11px] font-semibold text-[#5A6B7C] shrink-0">
                                      <XCircle className="h-3.5 w-3.5" />
                                      <span>Not Met</span>
                                    </span>
                                  )}
                                </div>
                                <ul className="mt-3 space-y-1.5 border-t border-[#EDF2F7] pt-2.5 text-xs">
                                  {tier.rules.map((rule) => (
                                    <li
                                      key={rule.id}
                                      className="flex items-center justify-between gap-2"
                                    >
                                      <span className="flex items-center gap-1.5 text-[#3B4C5E] min-w-0">
                                        {rule.passed ? (
                                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                                        ) : (
                                          <XCircle className="h-3.5 w-3.5 text-[#BE123C] shrink-0" />
                                        )}
                                        <span className="truncate">{rule.label}</span>
                                      </span>
                                      <span className="font-mono text-[11px] text-[#5A6B7C] shrink-0">
                                        {rule.actual} / {rule.requirement}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </CardBody>
              </Card>

              {/* Step 2: Enrollment & Override Form */}
              {evalData && (
                <Card>
                  <CardHeader
                    title={`2. Enroll ${evalData.customer.displayName} in Offer Program`}
                    action={
                      selectedTierEval && (
                        <span className="text-xs font-semibold text-[#1B4962]">
                          {selectedTierEval.eligible
                            ? "Automatic rules satisfied"
                            : "Override required for this tier"}
                        </span>
                      )
                    }
                  />
                  <CardBody>
                    <form onSubmit={handleEnrollSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField id="enroll-slot" label="Offer Slot">
                          <SelectInput
                            id="enroll-slot"
                            value={enrollSlot}
                            onChange={(e) => {
                              const nextSlot = e.target.value as OfferSlot;
                              const nextOption = SLOT_OPTIONS[nextSlot][0];
                              applyTierToForm(nextSlot, nextOption);
                            }}
                          >
                            <option value="slot_a">{SLOT_LABELS.slot_a}</option>
                            <option value="slot_b">{SLOT_LABELS.slot_b}</option>
                            <option value="slot_3">{SLOT_LABELS.slot_3}</option>
                          </SelectInput>
                        </FormField>

                        <FormField id="enroll-option" label="Program Option / Batch">
                          <SelectInput
                            id="enroll-option"
                            value={enrollOption}
                            onChange={(e) =>
                              applyTierToForm(enrollSlot, e.target.value as OfferOption)
                            }
                          >
                            {SLOT_OPTIONS[enrollSlot].map((opt) => (
                              <option key={opt} value={opt}>
                                {OPTION_LABELS[opt]}
                              </option>
                            ))}
                          </SelectInput>
                        </FormField>
                      </div>

                      {/* Slot A Dynamic Fields */}
                      {enrollSlot === "slot_a" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-[5px] border border-[#DCE4EC] bg-[#F6F8FA] p-4">
                          <FormField
                            id="slot-a-reward"
                            label="30% Instant Deposit Reward (USD)"
                            hint="Calculated automatically as 30% of Total Deposit unless Administrative Override is active."
                          >
                            <TextInput
                              id="slot-a-reward"
                              type="number"
                              step="0.01"
                              min="0.01"
                              required
                              readOnly={!enrollOverrideUsed}
                              value={enrollRewardUsd}
                              onChange={(e) => setEnrollRewardUsd(e.target.value)}
                              className="font-mono tabular-nums"
                            />
                          </FormField>
                          <div className="flex items-center text-xs leading-relaxed text-[#3B4C5E]">
                            <p>
                              Slot A credits the deposit interest / custody wallet upon settlement
                              approval in the queue. Clients with Prime or Beginners Plan and
                              deposits between $10,000 and $20,000 qualify automatically.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Slot B Dynamic Fields */}
                      {enrollSlot === "slot_b" && (
                        <div className="space-y-4 rounded-[5px] border border-[#DCE4EC] bg-[#F6F8FA] p-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              id="slot-b-dest"
                              label="War-Free Destination (City / State)"
                            >
                              <TextInput
                                id="slot-b-dest"
                                required
                                placeholder="e.g. Zurich, Switzerland or Kyoto, Japan"
                                value={enrollDestination}
                                onChange={(e) => setEnrollDestination(e.target.value)}
                              />
                            </FormField>
                            <FormField
                              id="slot-b-partners"
                              label="Accompanying Partner Count"
                              hint={
                                enrollOption === "batch_a"
                                  ? "Batch A (Spring): maximum 1 partner (0 or 1)."
                                  : enrollOption === "batch_b"
                                    ? "Batch B (Summer): 1 to 3 partners required."
                                    : "Batch C (Winter / Family): 1 to 7 partners required."
                              }
                            >
                              <TextInput
                                id="slot-b-partners"
                                type="number"
                                min={0}
                                max={7}
                                step={1}
                                required
                                value={enrollPartnerCount}
                                onChange={(e) => setEnrollPartnerCount(e.target.value)}
                                className="font-mono tabular-nums"
                              />
                            </FormField>
                          </div>
                          <p className="text-xs font-medium text-[#1B4962]">
                            $0.00 balance deduction — Sponsored three-week holiday awards never
                            deduct from client wallet or investment balances.
                          </p>
                        </div>
                      )}

                      {/* Slot 3 Dynamic Fields */}
                      {enrollSlot === "slot_3" && (
                        <div className="space-y-4 rounded-[5px] border border-[#DCE4EC] bg-[#F6F8FA] p-4">
                          {enrollOption === "automobile" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <FormField id="slot-3-auto-preset" label="Automobile Showcase Preset">
                                <SelectInput
                                  id="slot-3-auto-preset"
                                  value={enrollAutoPreset}
                                  onChange={(e) => {
                                    const id = e.target.value;
                                    setEnrollAutoPreset(id);
                                    const found = MASTER_PRO_AUTOMOBILES.find((a) => a.id === id);
                                    if (found) setEnrollAssetSelection(found.label);
                                  }}
                                >
                                  {MASTER_PRO_AUTOMOBILES.map((a) => (
                                    <option key={a.id} value={a.id}>
                                      {a.label}
                                    </option>
                                  ))}
                                  <option value="custom">Custom Automobile Specification</option>
                                </SelectInput>
                              </FormField>
                              <FormField id="slot-3-auto-label" label="Awarded Automobile Model">
                                <TextInput
                                  id="slot-3-auto-label"
                                  required
                                  value={enrollAssetSelection}
                                  onChange={(e) => setEnrollAssetSelection(e.target.value)}
                                  placeholder="Vehicle make, model, and trim"
                                />
                              </FormField>
                            </div>
                          )}

                          {enrollOption === "home" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <FormField id="slot-3-home-preset" label="Residence Showcase Preset">
                                <SelectInput
                                  id="slot-3-home-preset"
                                  value={enrollHomePreset}
                                  onChange={(e) => {
                                    const id = e.target.value;
                                    setEnrollHomePreset(id);
                                    const found = MASTER_PRO_HOMES.find((h) => h.id === id);
                                    if (found) {
                                      setEnrollAssetSelection(found.label);
                                      setEnrollPropertyAddress(found.address);
                                    }
                                  }}
                                >
                                  {MASTER_PRO_HOMES.map((h) => (
                                    <option key={h.id} value={h.id}>
                                      {h.label}
                                    </option>
                                  ))}
                                  <option value="custom">Custom Residence Allocation</option>
                                </SelectInput>
                              </FormField>
                              <FormField id="slot-3-home-addr" label="Allocation Property Address">
                                <TextInput
                                  id="slot-3-home-addr"
                                  required
                                  value={enrollPropertyAddress}
                                  onChange={(e) => setEnrollPropertyAddress(e.target.value)}
                                  placeholder="Full street address, city, state/country"
                                />
                              </FormField>
                            </div>
                          )}

                          {enrollOption === "cash_conversion" && (
                            <FormField
                              id="slot-3-cash-usd"
                              label="Withdrawable USD Cash Conversion Amount"
                              hint="Credited directly to the customer's USD wallet upon Approve & Credit settlement."
                            >
                              <TextInput
                                id="slot-3-cash-usd"
                                type="number"
                                step="0.01"
                                min="1"
                                required
                                value={enrollRewardUsd}
                                onChange={(e) => setEnrollRewardUsd(e.target.value)}
                                className="font-mono tabular-nums"
                              />
                            </FormField>
                          )}
                        </div>
                      )}

                      {/* Access Digit + Administrative Override Controls */}
                      <div className="space-y-3 border-t border-[#DCE4EC] pt-4">
                        {!evalData.customer.accessDigit && (
                          <label className="flex items-center gap-2.5 text-sm text-[#102030] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={issueDigitOnEnroll}
                              onChange={(e) => setIssueDigitOnEnroll(e.target.checked)}
                              className="h-4 w-4 accent-[#1B4962]"
                            />
                            <span>
                              Automatically issue a Qualification Access Digit (BF-OFFER-XXXXXXXX)
                            </span>
                          </label>
                        )}

                        <label className="flex items-center gap-2.5 text-sm font-semibold text-[#102030] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enrollOverrideUsed}
                            onChange={(e) => setEnrollOverrideUsed(e.target.checked)}
                            className="h-4 w-4 accent-[#E94D65]"
                          />
                          <span>
                            Administrative Override (bypass unmet rules or customize fixed reward
                            amount)
                          </span>
                        </label>

                        {enrollOverrideUsed && (
                          <FormField
                            id="enroll-override-reason"
                            label="Override Justification (Mandatory Audit Record)"
                          >
                            <TextAreaInput
                              id="enroll-override-reason"
                              required
                              rows={2}
                              value={enrollOverrideReason}
                              onChange={(e) => setEnrollOverrideReason(e.target.value)}
                              placeholder="Document board directive or exception reason..."
                            />
                          </FormField>
                        )}

                        <FormField id="enroll-admin-note" label="Internal Admin Note (Optional)">
                          <TextInput
                            id="enroll-admin-note"
                            value={enrollAdminNote}
                            onChange={(e) => setEnrollAdminNote(e.target.value)}
                            placeholder="Optional verification or document notes"
                          />
                        </FormField>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setActiveTab("queue")}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" variant="primary" loading={submittingEnroll}>
                          Create Offer Application
                        </Button>
                      </div>
                    </form>
                  </CardBody>
                </Card>
              )}
            </div>
          )}

          {/* TAB 3: ISSUED QUALIFICATION ACCESS DIGITS */}
          {activeTab === "digits" && (
            <Card>
              <CardHeader
                title="Issued Qualification Access Digits"
                action={
                  <Button variant="outline" size="sm" onClick={() => setActiveTab("evaluate")}>
                    Issue for Client
                  </Button>
                }
              />
              <CardBody>
                {dashboard.accessDigits.length === 0 ? (
                  <p className="text-sm text-[#5A6B7C] py-6 text-center">
                    No Qualification Access Digits issued yet. Select a client in Evaluate &amp;
                    Enroll to issue their code.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#DCE4EC] bg-[#F6F8FA] text-[#5A6B7C]">
                          <th className="py-3 px-3 font-semibold">Client</th>
                          <th className="py-3 px-3 font-semibold">Email</th>
                          <th className="py-3 px-3 font-semibold">Access Digit</th>
                          <th className="py-3 px-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EDF2F7]">
                        {dashboard.accessDigits.map((item) => (
                          <tr key={item.uid} className="hover:bg-[#F6F8FA]">
                            <td className="py-3 px-3 font-semibold text-[#102030]">
                              {item.displayName}
                            </td>
                            <td className="py-3 px-3 text-[#5A6B7C]">{item.email}</td>
                            <td className="py-3 px-3 font-mono font-bold text-[#1B4962]">
                              {item.accessDigit}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => void handleCopyDigit(item.accessDigit)}
                                >
                                  {copiedDigit === item.accessDigit ? "Copied" : "Copy"}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    handleSelectCustomer(item.uid);
                                    setActiveTab("evaluate");
                                  }}
                                >
                                  Inspect
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {/* REVIEW & SETTLEMENT MODAL */}
      <Modal
        open={reviewApp !== null}
        onClose={() => !resolvingAction && setReviewApp(null)}
        title={reviewApp ? `${reviewApp.slotLabel} — Review & Settlement` : ""}
        description={reviewApp ? `${reviewApp.customerName} (${reviewApp.userEmail})` : ""}
        maxWidthClass="max-w-2xl"
        footer={
          reviewApp && (
            <div className="flex flex-wrap items-center justify-end gap-2 w-full">
              {reviewApp.status !== "Credited" && reviewApp.status !== "Rejected" && (
                <Button
                  variant="danger"
                  size="sm"
                  loading={resolvingAction === "reject"}
                  disabled={resolvingAction !== null && resolvingAction !== "reject"}
                  onClick={() => void handleResolveApplication("reject")}
                >
                  Reject Application
                </Button>
              )}

              {canModalCredit && (
                <Button
                  variant="primary"
                  size="sm"
                  loading={resolvingAction === "approve_credit"}
                  disabled={resolvingAction !== null && resolvingAction !== "approve_credit"}
                  onClick={() => void handleResolveApplication("approve_credit")}
                >
                  Approve &amp; Credit Wallet
                </Button>
              )}

              {canModalNonCashAction && reviewApp.status === "Pending Review" && (
                <Button
                  variant="outline"
                  size="sm"
                  loading={resolvingAction === "approve_award"}
                  disabled={resolvingAction !== null && resolvingAction !== "approve_award"}
                  onClick={() => void handleResolveApplication("approve_award")}
                >
                  Approve Award
                </Button>
              )}

              {canModalNonCashAction && (
                <Button
                  variant="primary"
                  size="sm"
                  loading={resolvingAction === "mark_disbursed"}
                  disabled={resolvingAction !== null && resolvingAction !== "mark_disbursed"}
                  onClick={() => void handleResolveApplication("mark_disbursed")}
                >
                  Mark Disbursed
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                disabled={resolvingAction !== null}
                onClick={() => setReviewApp(null)}
              >
                Close
              </Button>
            </div>
          )
        }
      >
        {reviewApp && (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[5px] border border-[#DCE4EC] bg-[#F6F8FA] p-3.5 text-xs">
              <div>
                <span className="text-[#5A6B7C]">Option / Batch</span>
                <p className="mt-0.5 font-semibold text-[#102030]">{reviewApp.optionLabel}</p>
              </div>
              <div>
                <span className="text-[#5A6B7C]">Current Status</span>
                <div className="mt-1">
                  <OfferStatusIndicator status={reviewApp.status} />
                </div>
              </div>
              <div>
                <span className="text-[#5A6B7C]">Access Digit</span>
                <p className="mt-0.5 font-mono font-semibold text-[#1B4962]">
                  {reviewApp.accessDigit || "Not issued"}
                </p>
              </div>
              <div>
                <span className="text-[#5A6B7C]">Submitted</span>
                <p className="mt-0.5 font-mono text-[#102030]">
                  {formatIsoDate(reviewApp.createdAt)}
                </p>
              </div>

              {reviewApp.slot === "slot_b" && (
                <>
                  <div>
                    <span className="text-[#5A6B7C]">Destination</span>
                    <p className="mt-0.5 font-semibold text-[#102030]">
                      {reviewApp.destination || "—"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#5A6B7C]">Partners &amp; Billing</span>
                    <p className="mt-0.5 font-semibold text-[#102030]">
                      {reviewApp.partnerCount} partner(s) · $0.00 wallet deduction
                    </p>
                  </div>
                </>
              )}

              {reviewApp.slot === "slot_3" && reviewApp.optionKey !== "cash_conversion" && (
                <>
                  <div>
                    <span className="text-[#5A6B7C] flex items-center gap-1">
                      {reviewApp.optionKey === "automobile" ? (
                        <Car className="h-3.5 w-3.5" />
                      ) : (
                        <Home className="h-3.5 w-3.5" />
                      )}
                      Selected Award
                    </span>
                    <p className="mt-0.5 font-semibold text-[#102030]">
                      {reviewApp.assetSelection || "—"}
                    </p>
                  </div>
                  {reviewApp.propertyAddress && (
                    <div>
                      <span className="text-[#5A6B7C]">Property Address</span>
                      <p className="mt-0.5 font-semibold text-[#102030]">
                        {reviewApp.propertyAddress}
                      </p>
                    </div>
                  )}
                </>
              )}

              {(reviewApp.slot === "slot_a" || reviewApp.optionKey === "cash_conversion") && (
                <>
                  <div>
                    <span className="text-[#5A6B7C]">Reward Amount</span>
                    <p className="mt-0.5 font-mono font-bold text-[#102030]">
                      {formatUsd(reviewApp.rewardUsd)}
                    </p>
                  </div>
                  {reviewApp.ledgerReference && (
                    <div>
                      <span className="text-[#5A6B7C]">Ledger Reference</span>
                      <p className="mt-0.5 font-mono font-semibold text-emerald-700">
                        {reviewApp.ledgerReference}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {reviewApp.overrideUsed && (
              <div className="rounded-[5px] border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <p className="font-semibold flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" />
                  Administrative Override Applied
                </p>
                <p className="mt-1">{reviewApp.overrideReason || "Override recorded."}</p>
              </div>
            )}

            {canModalCredit && (
              <FormField
                id="modal-credit-usd"
                label="Confirm Wallet Credit Amount (USD)"
                hint="Posts atomically to the double-entry custody ledger on Approve & Credit Wallet."
              >
                <TextInput
                  id="modal-credit-usd"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={reviewRewardUsd}
                  onChange={(e) => setReviewRewardUsd(e.target.value)}
                  className="font-mono tabular-nums"
                />
              </FormField>
            )}

            {reviewApp.status !== "Credited" && reviewApp.status !== "Rejected" && (
              <>
                <FormField
                  id="modal-admin-note"
                  label="Decision Note (required when rejecting)"
                >
                  <TextAreaInput
                    id="modal-admin-note"
                    rows={2}
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Record verification remarks, disbursement confirmation, or rejection reason..."
                  />
                </FormField>

                <label className="flex items-center gap-2 text-xs font-medium text-[#102030] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reviewOverrideUsed}
                    onChange={(e) => setReviewOverrideUsed(e.target.checked)}
                    className="h-4 w-4 accent-[#E94D65]"
                  />
                  <span>Record additional administrative override justification on settlement</span>
                </label>

                {reviewOverrideUsed && (
                  <TextInput
                    value={reviewOverrideReason}
                    onChange={(e) => setReviewOverrideReason(e.target.value)}
                    placeholder="Override justification..."
                  />
                )}
              </>
            )}

            {reviewApp.adminNote &&
              (reviewApp.status === "Credited" || reviewApp.status === "Rejected") && (
                <div className="rounded-[5px] border border-[#DCE4EC] p-3 text-xs">
                  <p className="font-semibold text-[#102030]">Resolution Note</p>
                  <p className="mt-1 text-[#5A6B7C]">{reviewApp.adminNote}</p>
                </div>
              )}
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
