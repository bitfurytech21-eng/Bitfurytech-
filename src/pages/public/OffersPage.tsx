import { useState } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../../layouts/PublicLayout";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  Car,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Landmark,
  LifeBuoy,
  MapPin,
  Plane,
  ShieldCheck,
  Sun,
  Target,
  TrendingUp,
} from "lucide-react";
import autoSedanImg from "../../assets/images/offer_auto_sedan_1796203943152.jpg";
import autoSuvImg from "../../assets/images/offer_auto_suv_1796203945176.jpg";
import homeVillaImg from "../../assets/images/offer_home_villa_1796203944337.jpg";
import homeEstateImg from "../../assets/images/offer_home_estate_1796203945493.jpg";

type BatchId = "all" | "batch-a" | "batch-b" | "batch-c";
type ConversionChoice = "automobile" | "residence";

const LOAN_CREDIT_UNIT_PRESETS = [50000, 65000, 75000, 90000, 100000] as const;
const LOAN_STANDARD_APR = 0.1;
const LOAN_FIXED_MONTHS = 12;

function formatWholeUsd(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function computeMonthlyLoanPayment(principal: number): number {
  const monthlyRate = LOAN_STANDARD_APR / 12;
  const factor = Math.pow(1 + monthlyRate, LOAN_FIXED_MONTHS);
  return (principal * monthlyRate * factor) / (factor - 1);
}

const corePillars = [
  {
    icon: BookOpen,
    title: "Educational Content and Resources",
    text: "Access expert-led webinars and practical investment guides designed to build sharper skills for smarter, more informed investing.",
  },
  {
    icon: LifeBuoy,
    title: "Personalized Support and Guidance",
    text: "Receive one-on-one support tailored to your investment needs. Our dedicated team provides guidance, answers questions, and supports your financial goals.",
  },
  {
    icon: Award,
    title: "Tiered Reward System",
    text: "Progress through multiple achievement levels, unlocking progressively greater rewards that recognize sustained performance and commitment.",
  },
  {
    icon: Target,
    title: "Exclusive Investment Opportunities",
    text: "Access priority investment options and curated opportunities available to top-performing clients targeting sustained long-term portfolio growth.",
  },
  {
    icon: ClipboardList,
    title: "Detailed Eligibility Criteria",
    text: "Review clear benchmarks and qualifications required for each reward level—from investment milestones to account verification standards.",
  },
  {
    icon: TrendingUp,
    title: "Performance Tracking Dashboard",
    text: "Monitor achievements and track your journey with an intuitive dashboard providing real-time visibility into your milestone progress.",
  },
];

const slotATerms = [
  {
    numeral: "I",
    title: "Plan & Total Invest Requirement",
    text: "Slot A is strictly available for applicants on the Prime Plan and Beginners Plan with a Total Invest record of $5,000.",
  },
  {
    numeral: "II",
    title: "Account Period & Reinvestment",
    text: "Applications remain valid for accounts within a maximum period span of five months. Reinvestment transactions are permitted, achieved milestones count toward Total Deposit, and activation is based strictly on personal demand and application.",
  },
  {
    numeral: "III",
    title: "Chain Transaction Eligibility",
    text: "Upon application achievement, activated accounts support approved within-chain and outside-chain transactions.",
  },
];

const holidayBatches = [
  {
    id: "batch-a" as const,
    name: "Batch A",
    subtitle: "Spring Batch",
    duration: "3 Weeks Sponsored",
    verification: "March 1 – March 31",
    documents: "April 1 – April 30",
    disbursement: "May",
    totalInvest: "$100,000+",
    totalDeposit: "$15,000+",
    partners: "Maximum of 1 partner",
    accountSpan: "5 to 12 months from account creation",
    terms: [
      "Account creation and period span must fall within a 5 to 12 month interval.",
      "Approved within-chain and outside-chain transactions enabled upon achievement.",
      "Account offer activation is based strictly on personal demand through application.",
    ],
  },
  {
    id: "batch-b" as const,
    name: "Batch B",
    subtitle: "Summer Batch",
    duration: "3 Weeks Sponsored",
    verification: "June 1 – June 30",
    documents: "July 1 – July 31",
    disbursement: "August 1–31 · September 1–30",
    totalInvest: "$200,000+",
    totalDeposit: "$20,000+",
    partners: "Minimum 1 · Maximum 3 partners",
    accountSpan: "Under 2 years (accounts over 2 years are ineligible)",
    terms: [
      "Accounts with a creation history exceeding 2 years are ineligible for Batch B consideration.",
      "Approved within-chain and outside-chain transactions enabled upon achievement.",
      "Account offer activation is based strictly on personal demand through application.",
    ],
  },
  {
    id: "batch-c" as const,
    name: "Batch C",
    subtitle: "Winter / Family Batch",
    duration: "3 Weeks Sponsored",
    verification: "October 1–31 · November 1–30",
    documents: "December 1 – December 20",
    disbursement: "January 5–31 · February 1–28",
    totalInvest: "$300,000+",
    totalDeposit: "$30,000+",
    partners: "Minimum 1 · Maximum 7 partners",
    accountSpan: "Within a maximum range of 4 years",
    terms: [
      "Account must fall within a maximum range of 4 years from creation to qualify.",
      "Approved within-chain and outside-chain transactions enabled upon achievement.",
      "Account offer activation is based strictly on personal demand through application.",
    ],
  },
];

const automobileShowcase = [
  {
    image: autoSedanImg,
    alt: "Black flagship luxury executive touring sedan outside modern glass headquarters",
    category: "Batch A · Executive Flagship Sedan",
    title: "Luxury Executive Touring Edition",
    description:
      "Full-size flagship executive sedan tier crafted for Master Pro qualifiers who elect physical vehicle allocation or equivalent dollar valuation.",
  },
  {
    image: autoSuvImg,
    alt: "Metallic silver flagship luxury performance SUV parked overlooking coastal cliffs",
    category: "Batch A · Flagship Performance SUV",
    title: "Grand Touring Luxury Utility Edition",
    description:
      "All-weather flagship performance SUV tier offering long-distance executive touring comfort, complete documentation, and conversion flexibility.",
  },
];

const homeShowcase = [
  {
    image: homeVillaImg,
    alt: "Contemporary coastal glass and limestone architectural residence with infinity pool at twilight",
    category: "Batch B · Coastal Portfolio Residence",
    title: "Ocean Crest Architectural Villa",
    address: "742 Ocean Crest Terrace, Malibu, CA 90265",
    description:
      "Featured architectural coastal residence showcase eligible under Batch B Homes allocation or direct USD cash conversion upon qualification.",
  },
  {
    image: homeEstateImg,
    alt: "Modern European cedar and glass executive residential estate with manicured courtyard",
    category: "Batch B · European Executive Estate",
    title: "Alpine Ridge Glass & Timber Estate",
    address: "1840 Panorama Ridge Way, 8044 Zurich",
    description:
      "Contemporary European hillside estate benchmark presented for Master Pro qualifiers selecting residential property allocation or cash withdrawal.",
  },
];

const loanOfferTerms = [
  {
    numeral: "I",
    title: "Verified Total Deposit Credit Unit ($50,000 – $100,000)",
    text: "Individual participants holding a verified, completed Total Deposit balance between $50,000 and $100,000 establish the qualifying credit unit required for Loan Offer consideration.",
  },
  {
    numeral: "II",
    title: "Scaled Loan Access ($500,000 – $1,000,000)",
    text: "Eligible participants may access up to 10x their verified credit unit—unlocking $500,000 at a $50,000 credit unit and scaling up to $1,000,000 at a $100,000 credit unit.",
  },
  {
    numeral: "III",
    title: "Fixed 12-Month Term & USD Wallet Credit",
    text: "Approved loan facilities carry a fixed 12-month repayment schedule under standard platform terms, with loan funds credited in USD directly to the participant's wallet ledger for approved within-chain and outside-chain settlement.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  text,
  light = false,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  light?: boolean;
}) {
  return (
    <div className="mb-10 max-w-3xl">
      <p
        className={`mb-3 text-xs font-bold uppercase tracking-[0.18em] ${
          light ? "text-[#F4BAC4]" : "text-[#B92841]"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`text-balance text-3xl font-bold tracking-tight sm:text-4xl ${
          light ? "text-white" : "text-[#102030]"
        }`}
      >
        {title}
      </h2>
      {text && (
        <p
          className={`mt-4 text-base leading-7 ${
            light ? "text-slate-200" : "text-[#536477]"
          }`}
        >
          {text}
        </p>
      )}
    </div>
  );
}

function KeyValueRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#E8EDF1] py-3 text-sm">
      <dt className="text-[#536477]">{label}</dt>
      <dd className="font-semibold tabular-nums text-[#102030] sm:text-right">
        {value}
      </dd>
    </div>
  );
}

export default function OffersPage() {
  const [selectedBatch, setSelectedBatch] = useState<BatchId>("all");
  const [conversionChoice, setConversionChoice] =
    useState<ConversionChoice>("automobile");
  const [creditUnitUsd, setCreditUnitUsd] = useState<number>(75000);

  const clampedCreditUnit = Math.min(100000, Math.max(50000, creditUnitUsd));
  const maxLoanAccessUsd = clampedCreditUnit * 10;
  const estMonthlyInstallment = computeMonthlyLoanPayment(maxLoanAccessUsd);

  const visibleBatches =
    selectedBatch === "all"
      ? holidayBatches
      : holidayBatches.filter((b) => b.id === selectedBatch);

  return (
    <PublicLayout>
      <div className="public-site bg-white">
        {/* 1. Hero Section */}
        <section className="relative isolate overflow-hidden bg-[#112E3E] text-white">
          <img
            src="/images/hero-private-capital.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0E2433]/95 via-[#14374C]/90 to-[#173B52]/65" />
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#F4BAC4]">
              BitfuryTech Offer · Investment Users Application Portal
            </p>
            <h1 className="max-w-4xl text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Unlocking Exclusive Privileges for Outstanding Achievers
            </h1>
            <div className="mt-6 max-w-3xl space-y-4 text-base leading-7 text-slate-200 sm:text-lg">
              <p>
                Introducing the BitfuryTech Users Application Portal—sponsored by the BitfuryTech Headquarters Board of Directors and Financial Department to recognize achievement and empower investors toward their next milestone.
              </p>
              <p className="text-sm leading-7 text-slate-300 sm:text-base">
                Existing qualified clients can sign in using the qualification access digit issued during application. New clients are invited to register on the main BitfuryTech website and enter the Invest Offer portal once initial qualification criteria are met.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex min-h-11 items-center gap-2 bg-[#E94D65] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#D43B53] whitespace-nowrap shrink-0"
              >
                Register <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-11 items-center gap-2 border border-white/60 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                Login
              </Link>
            </div>
          </div>
        </section>

        {/* 2. Six Core Offer Pillars */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Portal Capabilities"
            title="Tools, guidance, and structured milestone rewards"
            text="The BitfuryTech Users Application Portal brings educational resources, personalized guidance, transparent criteria, and tiered privileges together in one unified programme."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {corePillars.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="border border-[#DCE4EC] bg-white p-6 transition-colors hover:border-[#B6C7D6]"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center bg-[#FDF1F3] text-[#B92841]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#102030]">{title}</h3>
                <p className="mt-2.5 text-sm leading-6 text-[#536477]">{text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 3. Origin of BitfuryTech Investment Programs */}
        <section className="border-y border-[#DCE4EC] bg-[#F6F8FA]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <SectionHeading
                eyebrow="Programme Background"
                title="The Origin of BitfuryTech Investment Programs"
              />
              <div className="space-y-4 text-sm leading-7 text-[#455667] sm:text-base">
                <p>
                  The concept behind BitfuryTech Investment Programs for beginners was shaped during the global challenges of the COVID-19 pandemic, when widespread restrictions disrupted traditional in-person work. BitfuryTech specialists across the stock and digital-asset sectors collaborated to design a flexible, home-based workspace offering an alternative investment avenue.
                </p>
                <p>
                  Built to accommodate varied investor preferences, the programme gained rapid momentum following its public launch. Feedback from participants—particularly individuals preparing for retirement—underscored its potential as a structured, accessible platform, inspiring many clients to continue participating and expanding their engagement.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="overflow-hidden border border-[#DCE4EC] bg-white">
                <img
                  src="/images/bitfury-history-portrait-2.webp"
                  alt="BitfuryTech specialists reviewing market analytics"
                  className="h-56 w-full object-cover object-top sm:h-64"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="overflow-hidden border border-[#DCE4EC] bg-white">
                <img
                  src="/images/hero_institutional_wealth.jpg"
                  alt="Modern executive workspace supporting remote investment operations"
                  className="h-56 w-full object-cover object-center sm:h-64"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Slot A — The Beginners Offer */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Slot A · Early Investor Milestone"
            title="The Beginners Offer"
            text="Designed for early investors who reach a deposit milestone between $10,000 and $20,000 within the Total Deposit column."
          />

          <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
            {/* Reward Highlight Panel */}
            <div className="flex flex-col justify-between border border-[#DCE4EC] bg-[#112E3E] p-7 text-white sm:p-9">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F4BAC4]">
                  Applicant Reward
                </p>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                  <span className="text-4xl font-extrabold tabular-nums tracking-tight text-white sm:text-5xl">
                    30% Instant Reward
                  </span>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-200 sm:text-base">
                  Applicants achieving the <strong className="tabular-nums text-white">$10,000 to $20,000</strong> Total Deposit milestone receive an instant <strong className="tabular-nums text-white">30% deposit reward</strong> credited directly to their Deposit Interest Wallet as recognition for dedicated effort and to help strengthen their portfolio.
                </p>
              </div>

              <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-300">
                    Deposit Milestone
                  </dt>
                  <dd className="mt-1 text-lg font-bold tabular-nums text-white">
                    $10,000 – $20,000
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-300">
                    Required Total Invest
                  </dt>
                  <dd className="mt-1 text-lg font-bold tabular-nums text-white">
                    $5,000
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-300">
                    Account Span
                  </dt>
                  <dd className="mt-1 text-lg font-bold tabular-nums text-white">
                    Max 5 Months
                  </dd>
                </div>
              </dl>
            </div>

            {/* Application Terms */}
            <div className="border border-[#DCE4EC] bg-[#F6F8FA] p-7 sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B92841]">
                Application Terms
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#102030]">
                Slot A Qualification &amp; Activation Rules
              </h3>
              <ol className="mt-6 space-y-5">
                {slotATerms.map((term) => (
                  <li
                    key={term.numeral}
                    className="border-b border-[#DCE4EC] pb-4 last:border-b-0 last:pb-0"
                  >
                    <p className="text-sm font-bold text-[#102030]">
                      <span className="mr-2 tabular-nums text-[#B92841]">
                        {term.numeral}.
                      </span>
                      {term.title}
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-[#536477]">
                      {term.text}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 5. Slot B — Holiday / Vacation Offer */}
        <section className="relative isolate overflow-hidden bg-[#133245] text-white">
          <img
            src="/images/partners/IMG_8536.jpeg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-35"
            loading="lazy"
          />
          <div className="absolute inset-0 -z-10 bg-[#0F2736]/88" />

          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#F4BAC4]">
                  Slot B · Three-Batch Open Slot Programme
                </p>
                <h2 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Holiday and Vacation Offer
                </h2>
                <p className="mt-4 text-base leading-7 text-slate-200">
                  Teamed branch board executives of BitfuryTech Investment grant a fully sponsored three-week holiday trip to commendable, outstanding qualified applicants across three open batches—allowing qualifiers to select any war-free city or state of their choice.
                </p>
              </div>

              {/* Interactive Batch Selector */}
              <div
                role="tablist"
                aria-label="Filter seasonal vacation batches"
                className="flex flex-wrap gap-1.5 self-start bg-[#0B1E2A]/80 p-1.5"
              >
                {[
                  { id: "all" as const, label: "All Batches" },
                  { id: "batch-a" as const, label: "Batch A · Spring" },
                  { id: "batch-b" as const, label: "Batch B · Summer" },
                  { id: "batch-c" as const, label: "Batch C · Winter" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedBatch === tab.id}
                    onClick={() => setSelectedBatch(tab.id)}
                    className={`min-h-10 px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      selectedBatch === tab.id
                        ? "bg-[#E94D65] text-white"
                        : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`mt-10 grid items-stretch gap-7 ${
                visibleBatches.length === 1
                  ? "grid-cols-1 max-w-2xl"
                  : "lg:grid-cols-3"
              }`}
            >
              {visibleBatches.map((batch) => (
                <article
                  key={batch.id}
                  className="flex flex-col border border-[#DCE4EC] bg-white p-6 text-[#102030] sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[#E8EDF1] pb-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B92841]">
                        {batch.name} · {batch.duration}
                      </p>
                      <h3 className="mt-1.5 text-2xl font-bold text-[#102030]">
                        {batch.subtitle}
                      </h3>
                    </div>
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#FDF1F3] text-[#B92841]">
                      {batch.id === "batch-c" ? (
                        <Plane className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Sun className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                  </div>

                  <div className="mt-4 overflow-hidden bg-[#EDF3F7]">
                    <img
                      src="/images/IMG_8662.jpeg"
                      alt="Sponsored international holiday destination"
                      className="h-36 w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  <dl className="mt-5 flex-1">
                    <KeyValueRow
                      label="Verification & Approval"
                      value={batch.verification}
                    />
                    <KeyValueRow
                      label="Location & Documents"
                      value={batch.documents}
                    />
                    <KeyValueRow
                      label="Vacation Disbursement"
                      value={batch.disbursement}
                    />
                    <KeyValueRow
                      label="Total Invest Required"
                      value={batch.totalInvest}
                    />
                    <KeyValueRow
                      label="Total Deposit Required"
                      value={batch.totalDeposit}
                    />
                    <KeyValueRow
                      label="Partner Allowance"
                      value={batch.partners}
                    />
                    <KeyValueRow
                      label="Account Age Window"
                      value={batch.accountSpan}
                    />
                  </dl>

                  <div className="mt-5 border-t border-[#E8EDF1] pt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#102030]">
                      Application Terms
                    </p>
                    <ul className="mt-2.5 space-y-2 text-xs leading-5 text-[#536477]">
                      {batch.terms.map((t, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="font-bold text-[#B92841]">
                            {i === 0 ? "I." : i === 1 ? "II." : "III."}
                          </span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to="/register"
                    className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 bg-[#E94D65] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#D43B53] whitespace-nowrap"
                  >
                    Apply for {batch.name}{" "}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>

            {/* Vacation / Holiday Sponsorship Caution */}
            <div className="mt-10 border border-white/20 bg-[#0B1F2C]/85 p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#F4BAC4]"
                  aria-hidden="true"
                />
                <div className="w-full">
                  <h3 className="text-lg font-bold text-white">
                    Vacation &amp; Holiday Sponsorship Guarantee
                  </h3>
                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    <div className="border-t border-white/15 pt-3 text-sm leading-6 text-slate-200">
                      <span className="mr-1.5 font-bold text-[#F4BAC4]">I.</span>
                      Organized and directly sponsored by the Board of Directors of BitfuryTech Investment.
                    </div>
                    <div className="border-t border-white/15 pt-3 text-sm leading-6 text-slate-200">
                      <span className="mr-1.5 font-bold text-[#F4BAC4]">II.</span>
                      Every required trip expense and arrangement is covered by the Board of Directors.
                    </div>
                    <div className="border-t border-white/15 pt-3 text-sm leading-6 text-slate-200">
                      <span className="mr-1.5 font-bold text-[#F4BAC4]">III.</span>
                      No fee is required or deducted from a qualifier&apos;s account during a vacation—all expenses are paid in full by BitfuryTech Investment.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Slot 3 — Master Pro Offers */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Slot 3 · Master Pro Milestone ($500,000+ Total Invest)"
            title="Master Pro Offers"
            text="Achieved upon reaching the Master Pro Plan milestone of $500,000 and above in Total Invest. Qualified members may select Batch A Automobiles, Batch B Homes, or convert either award into USD for direct withdrawal."
          />

          {/* Batch A: Automobiles */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4EC] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center bg-[#FDF1F3] text-[#B92841]">
                  <Car className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B92841]">
                    Batch A
                  </p>
                  <h3 className="text-2xl font-bold text-[#102030]">
                    Automobiles
                  </h3>
                </div>
              </div>
              <p className="text-sm font-medium tabular-nums text-[#536477]">
                Milestone Requirement: $500,000+ Total Invest
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {automobileShowcase.map((item) => (
                <article
                  key={item.title}
                  className="overflow-hidden border border-[#DCE4EC] bg-white"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EDF3F7]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#B92841]">
                      {item.category}
                    </p>
                    <h4 className="mt-2 text-xl font-bold text-[#102030]">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-[#536477]">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Batch B: Homes */}
          <div className="mt-14 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4EC] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center bg-[#FDF1F3] text-[#B92841]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B92841]">
                    Batch B
                  </p>
                  <h3 className="text-2xl font-bold text-[#102030]">Homes</h3>
                </div>
              </div>
              <p className="text-sm font-medium tabular-nums text-[#536477]">
                Milestone Requirement: $500,000+ Total Invest
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {homeShowcase.map((item) => (
                <article
                  key={item.title}
                  className="overflow-hidden border border-[#DCE4EC] bg-white"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EDF3F7]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#B92841]">
                      {item.category}
                    </p>
                    <h4 className="mt-2 text-xl font-bold text-[#102030]">
                      {item.title}
                    </h4>
                    <p className="mt-2.5 flex items-center gap-2 text-sm font-semibold text-[#102F43]">
                      <MapPin
                        className="h-4 w-4 shrink-0 text-[#B92841]"
                        aria-hidden="true"
                      />
                      <span>{item.address}</span>
                    </p>
                    <p className="mt-2.5 text-sm leading-6 text-[#536477]">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Cash Conversion & Withdrawal Option */}
          <div className="mt-12 border border-[#DCE4EC] bg-[#F6F8FA] p-6 sm:p-9">
            <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#B92841]">
                  <DollarSign className="h-4 w-4" aria-hidden="true" />
                  <span>Master Pro Cash Conversion</span>
                </div>
                <h3 className="mt-3 text-2xl font-bold text-[#102030] sm:text-3xl">
                  Convert Batch A or Batch B Awards to USD for Withdrawal
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#536477] sm:text-base">
                  Qualified Master Pro members achieving <strong className="tabular-nums text-[#102030]">$500,000 and above</strong> in Total Invest may convert either their Automobile award (Batch A) or Residence award (Batch B) into equivalent US Dollar value credited for direct withdrawal.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setConversionChoice("automobile")}
                    className={`min-h-10 px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      conversionChoice === "automobile"
                        ? "bg-[#112E3E] text-white"
                        : "border border-[#DCE4EC] bg-white text-[#102030] hover:bg-[#EDF3F7]"
                    }`}
                  >
                    Batch A · Automobile Conversion
                  </button>
                  <button
                    type="button"
                    onClick={() => setConversionChoice("residence")}
                    className={`min-h-10 px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      conversionChoice === "residence"
                        ? "bg-[#112E3E] text-white"
                        : "border border-[#DCE4EC] bg-white text-[#102030] hover:bg-[#EDF3F7]"
                    }`}
                  >
                    Batch B · Residence Conversion
                  </button>
                </div>
              </div>

              <div className="border border-[#DCE4EC] bg-white p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B92841]">
                  Selected Conversion Summary
                </p>
                <dl className="mt-4">
                  <KeyValueRow
                    label="Award Category"
                    value={
                      conversionChoice === "automobile"
                        ? "Batch A — Automobile"
                        : "Batch B — Residence"
                    }
                  />
                  <KeyValueRow
                    label="Plan Eligibility"
                    value="Master Pro ($500,000+)"
                  />
                  <KeyValueRow
                    label="Settlement Currency"
                    value="USD (Direct Withdrawal)"
                  />
                  <KeyValueRow
                    label="Transfer Rails"
                    value="Within-Chain & Outside-Chain"
                  />
                </dl>
                <Link
                  to="/register"
                  className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-[#E94D65] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#D43B53] whitespace-nowrap"
                >
                  Open Offer Application{" "}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Slot 4 — Individual Participant Loan Offer */}
        <section
          id="loan-offer"
          aria-labelledby="loan-offer-heading"
          className="border-t border-[#DCE4EC] bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="mb-10 max-w-3xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#B92841]">
                Slot 4 · Individual Participant Credit Facility
              </p>
              <h2
                id="loan-offer-heading"
                className="text-balance text-3xl font-bold tracking-tight text-[#102030] sm:text-4xl"
              >
                Participant Loan Offer ($500,000 – $1,000,000)
              </h2>
              <p className="mt-4 text-base leading-7 text-[#536477]">
                Individual participants achieving a verified Total Deposit credit unit between{" "}
                <strong className="tabular-nums text-[#102030]">$50,000 and $100,000</strong>{" "}
                qualify to access structured loan funding from{" "}
                <strong className="tabular-nums text-[#102030]">$500,000 up to $1,000,000</strong>{" "}
                on a fixed 12-month repayment term.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
              {/* Left: Interactive Credit Unit -> Loan Capacity Estimator */}
              <div className="flex flex-col justify-between border border-[#DCE4EC] bg-[#112E3E] p-7 text-white sm:p-9">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F4BAC4]">
                      Loan Access Estimator
                    </p>
                    <Landmark className="h-5 w-5 text-[#F4BAC4]" aria-hidden="true" />
                  </div>

                  <div className="mt-5" aria-live="polite">
                    <p className="text-xs uppercase tracking-wider text-slate-300">
                      Eligible Maximum Loan Access
                    </p>
                    <p className="mt-1.5 text-4xl font-extrabold tabular-nums tracking-tight text-white sm:text-5xl">
                      {formatWholeUsd(maxLoanAccessUsd)}
                    </p>
                    <p className="mt-2 text-sm text-slate-200">
                      Based on a{" "}
                      <span className="font-semibold tabular-nums text-white">
                        {formatWholeUsd(clampedCreditUnit)}
                      </span>{" "}
                      verified Total Deposit credit unit (10x credit capacity).
                    </p>
                  </div>

                  {/* Interactive Credit Unit Controls */}
                  <div className="mt-7 space-y-4 border-t border-white/15 pt-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <label
                        htmlFor="loan-credit-unit-range"
                        className="text-xs font-semibold uppercase tracking-wider text-slate-200"
                      >
                        Select Verified Deposit Credit Unit
                      </label>
                      <span className="font-mono text-sm font-bold tabular-nums text-white">
                        {formatWholeUsd(clampedCreditUnit)}
                      </span>
                    </div>

                    <input
                      id="loan-credit-unit-range"
                      type="range"
                      min={50000}
                      max={100000}
                      step={5000}
                      value={clampedCreditUnit}
                      onChange={(e) => setCreditUnitUsd(Number(e.target.value))}
                      aria-valuetext={`${formatWholeUsd(clampedCreditUnit)} credit unit unlocking ${formatWholeUsd(maxLoanAccessUsd)} loan access`}
                      className="h-2 w-full cursor-pointer accent-[#E94D65]"
                    />

                    <div className="flex flex-wrap gap-2" role="group" aria-label="Credit unit presets">
                      {LOAN_CREDIT_UNIT_PRESETS.map((preset) => {
                        const active = clampedCreditUnit === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setCreditUnitUsd(preset)}
                            className={`min-h-10 px-3 py-2 text-xs font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? "bg-[#E94D65] text-white"
                                : "border border-white/25 bg-white/5 text-slate-200 hover:bg-white/15"
                            }`}
                          >
                            {formatWholeUsd(preset)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-slate-300">
                      Credit Unit Band
                    </dt>
                    <dd className="mt-1 text-base font-bold tabular-nums text-white">
                      $50,000 – $100,000
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-slate-300">
                      Fixed Term
                    </dt>
                    <dd className="mt-1 text-base font-bold tabular-nums text-white">
                      12 Months
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-slate-300">
                      Est. Monthly (10% p.a.)
                    </dt>
                    <dd className="mt-1 text-base font-bold tabular-nums text-white">
                      {formatWholeUsd(Math.round(estMonthlyInstallment))}/mo
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right: Qualification Rules & Standard Settlement Terms */}
              <div className="flex flex-col justify-between border border-[#DCE4EC] bg-[#F6F8FA] p-7 sm:p-9">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B92841]">
                    Facility Rules &amp; Terms
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-[#102030]">
                    Loan Qualification &amp; Wallet Settlement
                  </h3>

                  <ol className="mt-6 space-y-5">
                    {loanOfferTerms.map((term) => (
                      <li
                        key={term.numeral}
                        className="border-b border-[#DCE4EC] pb-4 last:border-b-0 last:pb-0"
                      >
                        <p className="text-sm font-bold text-[#102030]">
                          <span className="mr-2 tabular-nums text-[#B92841]">
                            {term.numeral}.
                          </span>
                          {term.title}
                        </p>
                        <p className="mt-1.5 text-sm leading-6 text-[#536477]">
                          {term.text}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <dl className="mt-6 border-t border-[#DCE4EC] pt-2">
                    <KeyValueRow
                      label="Qualifying Account Metric"
                      value="Verified Total Deposit ($50,000 – $100,000)"
                    />
                    <KeyValueRow
                      label="Disbursement Rail"
                      value="USD Credit to Wallet Ledger"
                    />
                    <KeyValueRow
                      label="Repayment Schedule"
                      value="Fixed 12-Month Standard Term"
                    />
                  </dl>
                </div>

                <div className="mt-6 pt-2">
                  <Link
                    to="/register"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-[#E94D65] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#D43B53] whitespace-nowrap"
                  >
                    Apply for Participant Loan{" "}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Application Process & Portal Access */}
        <section className="border-t border-[#DCE4EC] bg-[#F6F8FA]">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="How to Apply"
                title="Application and Qualification Access"
                text="Existing qualified clients can log in using their qualification access digit issued during application. New clients may register on the main website and apply once criteria are met."
              />
              <div className="space-y-4 text-sm leading-6 text-[#455667]">
                <p className="flex gap-3">
                  <CalendarDays
                    className="h-5 w-5 shrink-0 text-[#B92841]"
                    aria-hidden="true"
                  />
                  Observe the verification, document submission, and disbursement windows for your selected Slot or Batch.
                </p>
                <p className="flex gap-3">
                  <ClipboardList
                    className="h-5 w-5 shrink-0 text-[#B92841]"
                    aria-hidden="true"
                  />
                  Submit qualification details and preferred destination or conversion choices strictly through the official BitfuryTech portal.
                </p>
                <p className="flex gap-3">
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[#B92841]"
                    aria-hidden="true"
                  />
                  Activated accounts support approved within-chain and outside-chain transactions upon qualification approval.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between border border-[#DCE4EC] bg-white p-7 sm:p-8">
              <div>
                <h3 className="text-xl font-bold text-[#102030]">
                  Enter the BitfuryTech Users Offer Portal
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#536477]">
                  Track your Total Invest and Total Deposit milestones in real time, confirm eligibility across Slot A, Slot B, and Master Pro Slot 3, or sign in with your qualification access credentials.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/register"
                  className="inline-flex min-h-11 items-center gap-2 bg-[#E94D65] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#D43B53] whitespace-nowrap shrink-0"
                >
                  Register <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex min-h-11 items-center gap-2 bg-[#112E3E] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#19435B] whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
