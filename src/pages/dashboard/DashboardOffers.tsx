import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  LockKeyhole,
  RefreshCw,
  XCircle,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  ErrorState,
  SkeletonBlock,
} from "../../components/ui";
import { formatIsoDate, sessionApiRequest } from "../../services/dashboardApi";
import { formatUsd } from "../../trading/tradingPage";
import type {
  CustomerOfferEvaluationSummary,
  OfferOption,
  OfferSlot,
  OfferStatus,
} from "../../lib/offerLogic";

interface CustomerOfferApplication {
  id: string;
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
  adminNote: string;
  ledgerReference: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

interface CustomerOffersStatusResponse {
  accessDigit: string | null;
  evaluation: CustomerOfferEvaluationSummary;
  applications: CustomerOfferApplication[];
}

const ACCESS_THRESHOLD = 5000;

function ClientOfferStatusBadge({ status }: { status: OfferStatus }) {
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
        <span>Declined</span>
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

export default function DashboardOffers() {
  const [statusData, setStatusData] = useState<CustomerOffersStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadOfferStatus = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await sessionApiRequest<CustomerOffersStatusResponse>("/api/offers/my-status");
      setStatusData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load offer status.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOfferStatus(false);
  }, [loadOfferStatus]);

  const handleCopyDigit = async (digit: string) => {
    try {
      await navigator.clipboard.writeText(digit);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const totalDeposit = statusData?.evaluation.metrics.totalDeposit ?? 0;
  const hasPortalAccess =
    statusData !== null &&
    (totalDeposit >= ACCESS_THRESHOLD ||
      Boolean(statusData.accessDigit) ||
      statusData.applications.length > 0);

  return (
    <DashboardLayout
      title="Exclusive Offers"
      subtitle="Read-only qualification status, issued access digit, and BitfuryTech Offer award tracking"
      actions={
        <Button
          variant="outline"
          size="sm"
          loading={refreshing}
          onClick={() => void loadOfferStatus(true)}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh status</span>
        </Button>
      }
    >
      {error ? (
        <ErrorState
          title="Unable to Load Exclusive Offers"
          message={error}
          onRetry={() => void loadOfferStatus(false)}
        />
      ) : loading || !statusData ? (
        <div className="space-y-4">
          <Card padding="lg">
            <SkeletonBlock className="h-24 w-full" />
          </Card>
          <Card padding="lg">
            <SkeletonBlock className="h-44 w-full" />
          </Card>
        </div>
      ) : !hasPortalAccess ? (
        <Card padding="lg" className="max-w-2xl">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 shrink-0 flex items-center justify-center bg-[#F1F4F7] text-[#526577]">
              <LockKeyhole className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B92841]">
                Access not yet available
              </p>
              <h2 className="mt-2 text-xl font-bold text-[#102030]">
                Reach the $5,000 deposit milestone
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#5A6B7C]">
                The Exclusive Offers qualification view activates once your completed deposits reach
                at least $5,000 or an administrator issues a qualification access digit for your
                account.
              </p>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="border border-[#DCE4EC] rounded-[5px] p-4">
                  <p className="text-xs text-[#718096]">Verified deposits</p>
                  <p className="mt-1 text-lg font-bold font-mono tabular-nums text-[#102030]">
                    {formatUsd(totalDeposit)}
                  </p>
                </div>
                <div className="border border-[#DCE4EC] rounded-[5px] p-4">
                  <p className="text-xs text-[#718096]">Access threshold</p>
                  <p className="mt-1 text-lg font-bold font-mono tabular-nums text-[#102030]">
                    $5,000.00
                  </p>
                </div>
              </div>
              <Link
                to="/deposit"
                className="inline-flex items-center gap-2 mt-5 text-sm font-semibold text-[#B92841] hover:underline"
              >
                Go to deposit <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Top Access Digit & Verified Metrics Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card padding="lg" className="lg:col-span-5 border-[#DCE4EC]">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 shrink-0 rounded-[5px] flex items-center justify-center bg-[#EDF3F7] text-[#1B4962]">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A6B7C]">
                    Qualification Access Digit
                  </p>
                  {statusData.accessDigit ? (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <p className="font-mono text-lg font-bold text-[#102030]">
                        {statusData.accessDigit}
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleCopyDigit(statusData.accessDigit!)}
                        className="inline-flex items-center gap-1 rounded-[4px] border border-[#DCE4EC] bg-[#F6F8FA] px-2 py-1 text-xs font-medium text-[#102030] hover:bg-[#EDF3F7] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-sm font-semibold text-[#5A6B7C]">
                      Pending Administrative Issuance
                    </p>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-[#5A6B7C]">
                    Issued by the BitfuryTech Administration Desk upon offer verification. Enrollment
                    and reward settlements are managed exclusively by BitfuryTech administrators.
                  </p>
                </div>
              </div>
            </Card>

            <Card padding="lg" className="lg:col-span-7 border-[#DCE4EC]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#B92841]" />
                  <h2 className="text-sm font-bold font-heading text-[#102030]">
                    Verified Account Qualification Metrics
                  </h2>
                </div>
                <Link
                  to="/offers"
                  className="text-xs font-semibold text-[#1B4962] hover:underline whitespace-nowrap"
                >
                  Program Terms →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-[5px] border border-[#DCE4EC] p-3">
                  <p className="text-[11px] text-[#5A6B7C]">Total Deposit</p>
                  <p className="mt-1 text-sm sm:text-base font-bold font-mono tabular-nums text-[#102030]">
                    {formatUsd(statusData.evaluation.metrics.totalDeposit)}
                  </p>
                </div>
                <div className="rounded-[5px] border border-[#DCE4EC] p-3">
                  <p className="text-[11px] text-[#5A6B7C]">Total Invest</p>
                  <p className="mt-1 text-sm sm:text-base font-bold font-mono tabular-nums text-[#102030]">
                    {formatUsd(statusData.evaluation.metrics.totalInvest)}
                  </p>
                </div>
                <div className="rounded-[5px] border border-[#DCE4EC] p-3">
                  <p className="text-[11px] text-[#5A6B7C]">Account Span</p>
                  <p className="mt-1 text-sm sm:text-base font-bold font-mono tabular-nums text-[#102030]">
                    {statusData.evaluation.metrics.accountAgeMonths} mo
                  </p>
                </div>
                <div className="rounded-[5px] border border-[#DCE4EC] p-3">
                  <p className="text-[11px] text-[#5A6B7C]">Qualified Tiers</p>
                  <p className="mt-1 text-sm sm:text-base font-bold font-mono tabular-nums text-[#102030]">
                    {statusData.evaluation.evaluations.filter((e) => e.eligible).length} /{" "}
                    {statusData.evaluation.evaluations.length}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Customer Offer Applications & Award Tracking */}
          <Card>
            <CardHeader
              title="Your Offer Applications & Awards"
              action={
                <span className="text-xs font-medium text-[#5A6B7C]">
                  {statusData.applications.length} record(s)
                </span>
              }
            />
            <CardBody>
              {statusData.applications.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#102030]">
                    No active offer applications enrolled yet
                  </p>
                  <p className="text-xs text-[#5A6B7C] max-w-lg mx-auto">
                    Once your account meets a tier milestone below, BitfuryTech Administration will
                    enroll your slot application and update your settlement or travel status here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#DCE4EC] bg-[#F6F8FA] text-[#5A6B7C]">
                        <th className="py-3 px-3 font-semibold">Offer Program</th>
                        <th className="py-3 px-3 font-semibold">Details / Award</th>
                        <th className="py-3 px-3 font-semibold">Status</th>
                        <th className="py-3 px-3 font-semibold">Settlement / Reference</th>
                        <th className="py-3 px-3 font-semibold text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF2F7]">
                      {statusData.applications.map((app) => (
                        <tr key={app.id} className="hover:bg-[#F6F8FA]">
                          <td className="py-3 px-3">
                            <p className="font-semibold text-[#102030]">{app.slotLabel}</p>
                            <p className="text-[11px] text-[#5A6B7C]">{app.optionLabel}</p>
                          </td>
                          <td className="py-3 px-3">
                            {app.slot === "slot_b" ? (
                              <div>
                                <p className="font-medium text-[#102030]">
                                  {app.destination || "Destination pending"}
                                </p>
                                <p className="text-[11px] text-[#5A6B7C]">
                                  {app.partnerCount} partner(s) · $0.00 balance deduction
                                </p>
                              </div>
                            ) : app.slot === "slot_3" && app.optionKey !== "cash_conversion" ? (
                              <div>
                                <p className="font-medium text-[#102030]">
                                  {app.assetSelection || app.optionLabel}
                                </p>
                                {app.propertyAddress && (
                                  <p className="text-[11px] text-[#5A6B7C]">
                                    {app.propertyAddress}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="font-mono tabular-nums font-bold text-[#102030]">
                                {formatUsd(app.rewardUsd)}
                              </p>
                            )}
                            {app.adminNote && (
                              <p className="mt-1 text-[11px] text-[#5A6B7C]">
                                Note: {app.adminNote}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <ClientOfferStatusBadge status={app.status} />
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-[#3B4C5E]">
                            {app.ledgerReference
                              ? app.ledgerReference
                              : app.slot === "slot_b"
                                ? "Sponsored Travel"
                                : "Admin Review"}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-[#5A6B7C] whitespace-nowrap">
                            {formatIsoDate(app.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Read-only Milestone Checklist across Slots A, B, and 3 */}
          <Card>
            <CardHeader
              title="BitfuryTech Offer Tiers & Milestone Progress"
              action={<span className="text-xs text-[#5A6B7C]">Read-only automated check</span>}
            />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {statusData.evaluation.evaluations.map((tier) => (
                  <div
                    key={tier.key}
                    className={`rounded-[5px] border p-4 ${
                      tier.eligible
                        ? "border-emerald-200 bg-emerald-50/40"
                        : "border-[#DCE4EC] bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold font-heading text-[#102030]">{tier.title}</p>
                        <p className="text-[11px] text-[#5A6B7C] mt-0.5">{tier.subtitle}</p>
                      </div>
                      {tier.eligible ? (
                        <span className="inline-flex items-center gap-1 rounded-[4px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 shrink-0">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Qualified</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#DCE4EC] bg-[#F6F8FA] px-2 py-0.5 text-[11px] font-semibold text-[#5A6B7C] shrink-0">
                          <Clock className="h-3.5 w-3.5" />
                          <span>In Progress</span>
                        </span>
                      )}
                    </div>
                    <ul className="mt-3 space-y-1.5 border-t border-[#EDF2F7] pt-2.5 text-xs">
                      {tier.rules.map((rule) => (
                        <li key={rule.id} className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-[#3B4C5E] min-w-0">
                            {rule.passed ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 text-[#718096] shrink-0" />
                            )}
                            <span className="truncate">{rule.label}</span>
                          </span>
                          <span className="font-mono text-[11px] text-[#5A6B7C] shrink-0">
                            {rule.actual} / {rule.requirement}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
