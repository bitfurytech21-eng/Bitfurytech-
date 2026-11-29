import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BookOpen, CircleHelp, FileCheck2, LockKeyhole,
  Mail, ShieldCheck, Wallet, TrendingUp, ChevronDown,
} from "lucide-react";
import PublicLayout from "../../layouts/PublicLayout";

const topics = [
  {
    icon: ShieldCheck,
    number: "01",
    title: "Registration and email verification",
    intro: "Create an account and confirm that you control the email address you register with.",
    steps: [
      "Open Register from the public navigation and enter the details requested on the form.",
      "Use an email address you can access and choose a unique, strong password.",
      "If an email confirmation is requested, open the message sent to your inbox and follow its instructions.",
      "If you cannot find the message, check spam or junk, confirm the address you entered, and request another message if the page offers that option.",
    ],
  },
  {
    icon: FileCheck2,
    number: "02",
    title: "Identity verification (KYC)",
    intro: "Identity checks help the platform review account ownership and eligibility.",
    steps: [
      "Sign in and open Documents or the verification area shown in your account.",
      "Follow the current on-screen instructions and provide only the documents requested.",
      "Make sure submitted images are clear, complete, current where required, and belong to you.",
      "Return to the verification area to review any status or additional information request.",
    ],
  },
  {
    icon: Wallet,
    number: "03",
    title: "Deposits and payment requests",
    intro: "Payment methods and instructions can vary. Always use the details currently displayed in your own account.",
    steps: [
      "Sign in and open Deposit to review the available methods and instructions.",
      "Check the asset or currency, amount, destination details, and any displayed fees before proceeding.",
      "Submit the request and follow the instructions shown on the platform.",
      "Keep your payment confirmation and review Transactions for the request status.",
    ],
  },
  {
    icon: ArrowRight,
    number: "04",
    title: "Withdrawals",
    intro: "Withdrawal requests are submitted from the authenticated customer area.",
    steps: [
      "Open Withdraw or Withdrawal from your dashboard.",
      "Review the available balance, supported payout method, destination, limits, and any displayed fee.",
      "Check every destination detail carefully before submitting the request.",
      "Use Transactions to follow the request and retain its reference if you contact support.",
    ],
  },
  {
    icon: TrendingUp,
    number: "05",
    title: "Investment plans and account activity",
    intro: "Review the information and terms for an opportunity before deciding whether to proceed.",
    steps: [
      "Browse Investment Plans or Opportunities and open the details for the option you are considering.",
      "Read the stated amount, duration, fees, risks, and any other terms shown for that specific option.",
      "If you proceed, use the authenticated investment flow and review the confirmation before submitting.",
      "Open Investments and Transactions to review records and status information available to your account.",
    ],
  },
  {
    icon: LockKeyhole,
    number: "06",
    title: "Password, account access and security",
    intro: "Protect your sign-in details and act quickly if you think someone else has accessed your account.",
    steps: [
      "Never share your password, one-time codes, recovery links, or sign-in session with anyone.",
      "Use Forgot Password on the sign-in page if you need to reset a password.",
      "Use a unique password and sign out on devices you no longer use.",
      "If you suspect unauthorised access, contact support promptly and do not approve unfamiliar requests.",
    ],
  },
];

const commonQuestions = [
  {
    q: "I have not received an account or password email. What should I do?",
    a: "Check your spam and junk folders, confirm that you entered the correct email address, and check whether the page offers a resend option. If the message still does not arrive, contact support from the Contact page and include the email address registered to your account. Never send your password.",
  },
  {
    q: "Why is my deposit or withdrawal still pending?",
    a: "A pending status means the request has not yet reached a final status in your account. Review the transaction details and any instructions shown on the platform. Processing times and checks may vary; contact support with the transaction reference if you need an update.",
  },
  {
    q: "Where can I see the status of a request?",
    a: "Sign in and open Transactions. Select the relevant record to review the details and status available for that transaction.",
  },
  {
    q: "Are investment returns guaranteed?",
    a: "No. Investment values and outcomes can rise or fall, and returns are not guaranteed. Review the specific terms and risks before making a decision. Do not invest money you cannot afford to lose.",
  },
  {
    q: "Can support ask me for my password or verification code?",
    a: "No. Do not disclose your password, one-time verification codes, recovery links, or private keys to anyone claiming to provide support.",
  },
];

export default function PublicHelpCenter() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(0);
  return (
    <PublicLayout>
      <div className="bg-[#F5F8FA] text-[#102030]">
        <section className="relative isolate overflow-hidden bg-[#1B4962] text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgba(233,77,101,0.22),transparent_34%),linear-gradient(120deg,#102F43,#1B4962_58%,#112E3E)]" />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFD1D8]">BITFURYTECH SUPPORT</p>
            <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">Help Centre &amp; Customer Guides</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
              Find clear guidance for registration, identity checks, payments, withdrawals,
              investments and account security. These public guides are available before you sign in.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 bg-[#E94D65] px-5 py-3 text-sm font-bold text-white hover:bg-[#D43B53]">
                Create an account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-2 border border-white/40 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">
                Contact support <Mail className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B92841]">Browse by topic</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Account walkthroughs</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5A6B7C]">Step-by-step information for common customer tasks. Sign in only when a guide directs you to an account-specific page.</p>
            </div>
            <BookOpen className="hidden h-10 w-10 text-[#1B4962]/30 sm:block" />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {topics.map((topic) => {
              const Icon = topic.icon;
              return (
                <article key={topic.number} className="rounded-lg border border-[#DCE4EC] bg-white p-5 shadow-[0_2px_10px_rgba(27,73,98,0.04)] sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#EDF3F7] text-[#1B4962]"><Icon className="h-5 w-5" /></div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold tracking-[0.16em] text-[#B92841]">GUIDE {topic.number}</p>
                      <h3 className="mt-1 text-lg font-bold text-[#17384F]">{topic.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#5A6B7C]">{topic.intro}</p>
                    </div>
                  </div>
                  <ol className="mt-5 space-y-3 border-t border-[#E8EEF2] pt-4">
                    {topic.steps.map((step, index) => (
                      <li key={step} className="flex gap-3 text-sm leading-6 text-[#405365]">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FCECEF] text-[10px] font-bold text-[#B92841]">{index + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </article>
              );
            })}
          </div>
        </section>

        <section className="border-y border-[#DCE4EC] bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
            <div>
              <div className="flex h-11 w-11 items-center justify-center bg-[#EDF3F7] text-[#1B4962]"><CircleHelp className="h-5 w-5" /></div>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#B92841]">Quick answers</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Frequently asked questions</h2>
              <p className="mt-3 text-sm leading-6 text-[#5A6B7C]">Answers to common questions about account access and platform requests.</p>
              <Link to="/faq" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#1B4962] hover:text-[#B92841]">Investor FAQ <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="divide-y divide-[#E5EBF0] border-y border-[#E5EBF0]">
              {commonQuestions.map((item, index) => (
                <div key={item.q} className="py-4">
                  <button type="button" onClick={() => setOpenQuestion(openQuestion === index ? null : index)} aria-expanded={openQuestion === index} className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-[#17384F]">
                    <span>{item.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${openQuestion === index ? "rotate-180" : ""}`} />
                  </button>
                  {openQuestion === index && <p className="mt-3 pr-8 text-sm leading-6 text-[#5A6B7C]">{item.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 rounded-lg bg-[#17384F] p-6 text-white sm:p-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[#FFD1D8]"><Mail className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-[0.16em]">Need more help?</span></div>
              <h2 className="mt-3 text-2xl font-bold">Talk to the support team</h2>
              <p className="mt-2 text-sm leading-6 text-slate-200">Visit the Contact Desk for the available support channels. Include a transaction reference when asking about a specific request, but never include passwords or one-time codes.</p>
            </div>
            <Link to="/contact" className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#E94D65] px-5 py-3 text-sm font-bold text-white hover:bg-[#D43B53]">Contact Desk <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <p className="mt-6 flex items-start gap-2 text-xs leading-5 text-[#687887]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />Security reminder: BitfuryTech support should never need your password, one-time code, recovery link or private key.</p>
        </section>
      </div>
    </PublicLayout>
  );
}
