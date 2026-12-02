export type OfferSlot = "slot_a" | "slot_b" | "slot_3";

export type OfferOption =
  | "beginners_30"
  | "batch_a"
  | "batch_b"
  | "batch_c"
  | "automobile"
  | "home"
  | "cash_conversion";

export type OfferStatus =
  | "Pending Review"
  | "Approved"
  | "Credited"
  | "Disbursed"
  | "Rejected";

export interface OfferRuleCheck {
  id: string;
  label: string;
  requirement: string;
  actual: string;
  passed: boolean;
}

export interface SlotEvaluation {
  key: string;
  slot: OfferSlot;
  option: OfferOption;
  title: string;
  subtitle: string;
  eligible: boolean;
  recommendedRewardUsd: number;
  rules: OfferRuleCheck[];
}

export interface CustomerOfferMetricsInput {
  totalDeposit: number;
  totalInvest: number;
  walletBalance: number;
  accountCreatedAt: string | null;
  planNames: string[];
}

export interface CustomerOfferEvaluationSummary {
  metrics: {
    totalDeposit: number;
    totalInvest: number;
    walletBalance: number;
    accountCreatedAt: string | null;
    accountAgeMonths: number;
    planNames: string[];
  };
  evaluations: SlotEvaluation[];
}

export const SLOT_LABELS: Record<OfferSlot, string> = {
  slot_a: "Slot A · Beginners Offer",
  slot_b: "Slot B · Holiday / Vacation Offer",
  slot_3: "Slot 3 · Master Pro Offer",
};

export const OPTION_LABELS: Record<OfferOption, string> = {
  beginners_30: "30% Instant Deposit Reward",
  batch_a: "Batch A · Spring (May Disbursement)",
  batch_b: "Batch B · Summer (Aug–Sep Disbursement)",
  batch_c: "Batch C · Winter / Family (Jan–Feb Disbursement)",
  automobile: "Batch A · Automobile Award",
  home: "Batch B · Residence Award",
  cash_conversion: "USD Cash Conversion (Withdrawal)",
};

export const MASTER_PRO_HOMES = [
  {
    id: "malibu-crest",
    label: "Ocean Crest Architectural Villa",
    address: "742 Ocean Crest Terrace, Malibu, CA 90265",
  },
  {
    id: "zurich-ridge",
    label: "Alpine Ridge Glass & Timber Estate",
    address: "1840 Panorama Ridge Way, 8044 Zurich",
  },
];

export const MASTER_PRO_AUTOMOBILES = [
  { id: "flagship-sedan", label: "Luxury Executive Touring Sedan" },
  { id: "flagship-suv", label: "Grand Touring Performance SUV" },
];

function money(value: number): number {
  return Number((Number.isFinite(value) ? value : 0).toFixed(2));
}

function fmtUsd(value: number): string {
  return `$${money(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function computeAccountAgeMonths(createdAt: string | null): number {
  if (!createdAt) return 0;
  const parsed = Date.parse(createdAt);
  if (!Number.isFinite(parsed)) return 0;
  const diffMs = Math.max(0, Date.now() - parsed);
  return Number((diffMs / (1000 * 60 * 60 * 24 * 30.4375)).toFixed(1));
}

export function evaluateCustomerOfferEligibility(
  input: CustomerOfferMetricsInput
): CustomerOfferEvaluationSummary {
  const totalDeposit = money(input.totalDeposit);
  const totalInvest = money(input.totalInvest);
  const walletBalance = money(input.walletBalance);
  const accountAgeMonths = computeAccountAgeMonths(input.accountCreatedAt);
  const cleanPlans = input.planNames
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  const hasPrimeOrBeginners = cleanPlans.some((p) => {
    const lower = p.toLowerCase();
    return lower.includes("prime") || lower.includes("beginner");
  });

  const slotAReward = money(totalDeposit * 0.3);
  const slotARules: OfferRuleCheck[] = [
    {
      id: "slot_a_deposit",
      label: "Total Deposit Milestone",
      requirement: "$10,000 – $20,000",
      actual: fmtUsd(totalDeposit),
      passed: totalDeposit >= 10000 && totalDeposit <= 20000,
    },
    {
      id: "slot_a_invest",
      label: "Total Invest Minimum",
      requirement: ">= $5,000",
      actual: fmtUsd(totalInvest),
      passed: totalInvest >= 5000,
    },
    {
      id: "slot_a_plan",
      label: "Eligible Plan Tier",
      requirement: "Prime Plan or Beginners Plan",
      actual: cleanPlans.length ? cleanPlans.join(", ") : "None recorded",
      passed: hasPrimeOrBeginners,
    },
    {
      id: "slot_a_age",
      label: "Account Period Span",
      requirement: "<= 5 months",
      actual: `${accountAgeMonths} months`,
      passed: accountAgeMonths <= 5,
    },
  ];

  const batchARules: OfferRuleCheck[] = [
    {
      id: "batch_a_invest",
      label: "Total Invest Milestone",
      requirement: ">= $100,000",
      actual: fmtUsd(totalInvest),
      passed: totalInvest >= 100000,
    },
    {
      id: "batch_a_deposit",
      label: "Total Deposit Minimum",
      requirement: ">= $15,000",
      actual: fmtUsd(totalDeposit),
      passed: totalDeposit >= 15000,
    },
    {
      id: "batch_a_age",
      label: "Account Span Interval",
      requirement: "5 to 12 months",
      actual: `${accountAgeMonths} months`,
      passed: accountAgeMonths >= 5 && accountAgeMonths <= 12,
    },
  ];

  const batchBRules: OfferRuleCheck[] = [
    {
      id: "batch_b_invest",
      label: "Total Invest Milestone",
      requirement: ">= $200,000",
      actual: fmtUsd(totalInvest),
      passed: totalInvest >= 200000,
    },
    {
      id: "batch_b_deposit",
      label: "Total Deposit Minimum",
      requirement: ">= $20,000",
      actual: fmtUsd(totalDeposit),
      passed: totalDeposit >= 20000,
    },
    {
      id: "batch_b_age",
      label: "Maximum Account Age",
      requirement: "< 24 months (2 years)",
      actual: `${accountAgeMonths} months`,
      passed: accountAgeMonths < 24,
    },
  ];

  const batchCRules: OfferRuleCheck[] = [
    {
      id: "batch_c_invest",
      label: "Total Invest Milestone",
      requirement: ">= $300,000",
      actual: fmtUsd(totalInvest),
      passed: totalInvest >= 300000,
    },
    {
      id: "batch_c_deposit",
      label: "Total Deposit Minimum",
      requirement: ">= $30,000",
      actual: fmtUsd(totalDeposit),
      passed: totalDeposit >= 30000,
    },
    {
      id: "batch_c_age",
      label: "Maximum Account Range",
      requirement: "<= 48 months (4 years)",
      actual: `${accountAgeMonths} months`,
      passed: accountAgeMonths <= 48,
    },
  ];

  const slot3Rules: OfferRuleCheck[] = [
    {
      id: "slot_3_invest",
      label: "Master Pro Total Invest",
      requirement: ">= $500,000",
      actual: fmtUsd(totalInvest),
      passed: totalInvest >= 500000,
    },
  ];

  const evaluations: SlotEvaluation[] = [
    {
      key: "slot_a:beginners_30",
      slot: "slot_a",
      option: "beginners_30",
      title: "Slot A · Beginners Offer",
      subtitle: "30% Instant Deposit Reward to Wallet",
      eligible: slotARules.every((r) => r.passed),
      recommendedRewardUsd: slotAReward,
      rules: slotARules,
    },
    {
      key: "slot_b:batch_a",
      slot: "slot_b",
      option: "batch_a",
      title: "Slot B · Batch A (Spring)",
      subtitle: "3-Week Sponsored Holiday · Max 1 Partner · May",
      eligible: batchARules.every((r) => r.passed),
      recommendedRewardUsd: 0,
      rules: batchARules,
    },
    {
      key: "slot_b:batch_b",
      slot: "slot_b",
      option: "batch_b",
      title: "Slot B · Batch B (Summer)",
      subtitle: "3-Week Sponsored Holiday · 1–3 Partners · Aug–Sep",
      eligible: batchBRules.every((r) => r.passed),
      recommendedRewardUsd: 0,
      rules: batchBRules,
    },
    {
      key: "slot_b:batch_c",
      slot: "slot_b",
      option: "batch_c",
      title: "Slot B · Batch C (Winter / Family)",
      subtitle: "3-Week Sponsored Holiday · 1–7 Partners · Jan–Feb",
      eligible: batchCRules.every((r) => r.passed),
      recommendedRewardUsd: 0,
      rules: batchCRules,
    },
    {
      key: "slot_3:master_pro",
      slot: "slot_3",
      option: "cash_conversion",
      title: "Slot 3 · Master Pro Offer",
      subtitle: "Automobiles, Homes, or Withdrawable USD Conversion",
      eligible: slot3Rules.every((r) => r.passed),
      recommendedRewardUsd: totalInvest >= 500000 ? 150000 : 0,
      rules: slot3Rules,
    },
  ];

  return {
    metrics: {
      totalDeposit,
      totalInvest,
      walletBalance,
      accountCreatedAt: input.accountCreatedAt,
      accountAgeMonths,
      planNames: cleanPlans,
    },
    evaluations,
  };
}

export function validatePartnerCountForBatch(
  option: OfferOption,
  partnerCount: number
): string | null {
  if (!Number.isInteger(partnerCount) || partnerCount < 0) {
    return "Partner count must be a non-negative whole number.";
  }
  if (option === "batch_a" && partnerCount > 1) {
    return "Batch A (Spring) allows a maximum of 1 partner.";
  }
  if (option === "batch_b" && (partnerCount < 1 || partnerCount > 3)) {
    return "Batch B (Summer) requires 1 to 3 partners.";
  }
  if (option === "batch_c" && (partnerCount < 1 || partnerCount > 7)) {
    return "Batch C (Winter / Family) requires 1 to 7 partners.";
  }
  return null;
}
