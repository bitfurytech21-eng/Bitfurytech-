import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownCircle, ArrowUpRight, BookOpen, CheckCircle2, ChevronDown,
  CircleHelp, FileText, KeyRound, LayoutDashboard, ShieldCheck, Wallet,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";

type GuideStep = { title: string; detail: string };
type Guide = {
  id: string; number: string; title: string; summary: string;
  icon: React.ComponentType<{ className?: string }>;
  steps: GuideStep[]; note?: string; route?: string; preview: string[];
};

const guides: Guide[] = [
  {
    id: "register", number: "01", title: "Create your BitfuryTech account",
    summary: "Register with your personal details and verify the email address you used.",
    icon: ShieldCheck, route: "/register",
    steps: [
      { title: "Open registration", detail: "Choose Create Account / Register from the sign-in page." },
      { title: "Complete your details", detail: "Enter your full name, a valid email address, a username, and a password. Confirm the password." },
      { title: "Add a referral code (optional)", detail: "If you have a referral code, enter it in the referral field before submitting." },
      { title: "Accept the disclosures", detail: "Review and accept the Terms & Risk Disclosure and Privacy Policy." },
      { title: "Complete the security check", detail: "Solve the displayed arithmetic challenge and submit the registration form." },
      { title: "Verify your email", detail: "Open the verification email sent to your inbox and follow its link. Return to BitfuryTech and select the verification check to continue." },
    ],
    note: "If the email does not appear, check your spam folder. You can request that the verification email be sent again from the registration confirmation screen.",
    preview: ["Create BitfuryTech Account", "Full name · Username", "Email address", "Password · Confirm password", "Referral code (optional)", "Accept terms · Security check", "Create account"],
  },
  {
    id: "signin", number: "02", title: "Sign in or recover access",
    summary: "Access your customer dashboard with your registered username or email.",
    icon: KeyRound, route: "/login",
    steps: [
      { title: "Open Sign In", detail: "Go to the BitfuryTech login page." },
      { title: "Enter your identity", detail: "Type your registered username or email address." },
      { title: "Enter your password", detail: "Enter the password associated with your account. You can use the password visibility control to check what you typed." },
      { title: "Sign in", detail: "Submit the form. After successful authentication and email verification, you are taken to your customer dashboard." },
      { title: "Forgot your password?", detail: "Choose the password recovery option, enter your registered email, and follow the recovery instructions sent to your inbox." },
    ],
    note: "An unverified email must be verified before the dashboard can open. The login screen can resend the verification email.",
    preview: ["Sign in to BitfuryTech", "Username or Email Address", "Password", "Remember me", "Sign In", "Forgot password?"],
  },
  {
    id: "dashboard", number: "03", title: "Find your way around the dashboard",
    summary: "Use the customer navigation to reach your wallet, investments and account tools.",
    icon: LayoutDashboard, route: "/dashboard",
    steps: [
      { title: "Open Overview", detail: "The dashboard overview is the main landing page after sign-in." },
      { title: "Use the left navigation", detail: "Choose Overview, My Investments, Investment Opportunities, Purchase Units, Properties, Trade View, Deposit, Withdraw, Transactions, Referral Program, Documents, Profile or Settings." },
      { title: "Check your custody wallet", detail: "The sidebar wallet summary links to the Custody Wallet page." },
      { title: "Open notifications", detail: "Use the notification control in the top bar to review account updates." },
    ],
    note: "Navigation may be collapsed behind the menu control on smaller screens.",
    preview: ["BitfuryTech · Customer Dashboard", "Custody Wallet", "Overview · My Investments", "Investment Opportunities · Purchase Units", "Deposit · Withdraw · Transactions", "Documents · Profile · Settings"],
  },
  {
    id: "deposit", number: "04", title: "Make a deposit",
    summary: "Select an available payment rail, follow its displayed instructions and submit a deposit notice.",
    icon: ArrowDownCircle, route: "/deposit",
    steps: [
      { title: "Open Deposit", detail: "Choose Deposit from the customer navigation." },
      { title: "Choose a payment method", detail: "Select one of the payment methods currently made available in your account. The page displays the method's currency, network, minimum deposit, destination and instructions." },
      { title: "Follow the displayed payment instructions", detail: "Use only the receiving details shown for the selected method. Check the network and destination carefully before sending funds." },
      { title: "Enter the deposit amount", detail: "Enter an amount that meets the displayed minimum for the selected method." },
      { title: "Add your transfer reference", detail: "Enter the transfer hash or wire reference when available. The field may be optional before bank dispatch." },
      { title: "Submit the deposit notice", detail: "Submit the form to record your deposit notice, then keep the reference and review its status in the deposit history." },
    ],
    note: "Submitting a deposit notice does not immediately add funds. The page states that balances update after settlement verification. If no payment method is available, contact support before sending funds.",
    preview: ["Deposit Funds", "Supported Payment Method", "Payment instructions · Network", "Payment wallet / bank details", "Deposit Amount (USD)", "Transfer Hash / Wire Reference", "Submit Deposit Notice"],
  },
  {
    id: "invest", number: "05", title: "Purchase investment units",
    summary: "Choose an open investment plan or property offering, review the cost and confirm the allocation.",
    icon: Wallet, route: "/invest",
    steps: [
      { title: "Open Purchase Units", detail: "Choose Purchase Units from the customer navigation." },
      { title: "Choose the offering type", detail: "Select Investment Plans or Properties." },
      { title: "Select an available offering", detail: "Choose an open plan or property from the list. Availability is shown with the offering." },
      { title: "Enter the number of units", detail: "Set the number of units. Review the unit entry, principal, fee and total cost shown on the page." },
      { title: "Check your wallet balance", detail: "The available custody wallet balance must cover the total cost. If it is insufficient, use Deposit Funds to add funds first." },
      { title: "Review and confirm", detail: "Read the investment terms and check both confirmation boxes before submitting the purchase." },
      { title: "Keep the receipt", detail: "After a successful allocation, note the reference and view the investment under My Investments." },
    ],
    note: "Only offerings marked Open can accept new unit purchases. Review the displayed terms and costs before confirming.",
    preview: ["Purchase Investment Units", "Investment Plans | Properties", "Select investment offering", "Number of investment units", "Principal · Fee · Total cost", "Available custody balance", "Accept terms · Confirm allocation"],
  },
  {
    id: "withdraw", number: "06", title: "Request a withdrawal",
    summary: "Complete the withdrawal request using the options and requirements displayed in your account.",
    icon: ArrowUpRight, route: "/withdrawal",
    steps: [
      { title: "Open Withdraw", detail: "Choose Withdraw from the customer navigation." },
      { title: "Review the current withdrawal rules", detail: "Check the minimum and maximum amount, fee information and supported payout methods displayed on the page." },
      { title: "Complete the request", detail: "Enter the requested amount and provide the payout method and destination details requested by the form." },
      { title: "Review before submitting", detail: "Check the amount, destination and any displayed fees before sending your request." },
      { title: "Track the status", detail: "Use Transactions to review the withdrawal record and its current status." },
    ],
    note: "The limits, fees and supported payout methods are configuration-dependent. Follow the values currently displayed in your account; this guide does not assume fixed limits or processing times.",
    preview: ["Withdraw Funds", "Available custody balance", "Withdrawal amount", "Payout method", "Destination details", "Fee · Net amount", "Submit withdrawal request"],
  },
  {
    id: "transactions", number: "07", title: "Review transactions",
    summary: "View your account activity and open an individual transaction record.",
    icon: FileText, route: "/transactions",
    steps: [
      { title: "Open Transactions", detail: "Choose Transactions from the customer navigation." },
      { title: "Review the transaction list", detail: "Check the date, reference, type, amount and status shown for each record." },
      { title: "Open a transaction", detail: "Select a transaction to view its details or receipt." },
      { title: "Keep the reference", detail: "Use the transaction reference if you need to ask customer support about that activity." },
    ],
    preview: ["Transactions", "Date · Reference · Type", "Amount · Status", "Select a record", "Transaction details / receipt"],
  },
  {
    id: "account", number: "08", title: "Manage your profile and settings",
    summary: "Keep your account details and security preferences up to date.",
    icon: ShieldCheck, route: "/profile",
    steps: [
      { title: "Open Profile", detail: "Choose Profile to review your customer profile information." },
      { title: "Update profile details", detail: "Edit the fields available on your profile page and save your changes." },
      { title: "Open Settings", detail: "Use Settings to manage your default settlement rail, email alerts and enhanced payout verification preference." },
      { title: "Update your password", detail: "If your account uses password sign-in, enter your current password and a new password of at least eight characters. If you use Google sign-in without a password, request a password setup email." },
      { title: "Review active sessions", detail: "Settings shows active browser sessions and lets you revoke other sessions or sign out of them." },
    ],
    note: "Save preference changes before leaving the Settings page.",
    preview: ["Profile", "Personal account details", "Settings", "Default settlement rail", "Email alerts · Payout verification", "Password & authentication", "Active sessions"],
  },
  {
    id: "documents", number: "09", title: "Find your account documents",
    summary: "Open Documents from the customer navigation to review the document area available to your account.",
    icon: BookOpen, route: "/documents",
    steps: [
      { title: "Open Documents", detail: "Choose Documents in the customer navigation." },
      { title: "Review the available items", detail: "Use the document list and the actions shown on the page to view or access your available account documents." },
      { title: "If a document is missing", detail: "Contact customer support and include the document name and any relevant account or transaction reference." },
    ],
    note: "The exact documents available depend on what has been added to your account.",
    preview: ["Documents", "Your available account documents", "Document name · Date", "Open / Download"],
  },
];

function PreviewPanel({ lines }: { lines: string[] }) {
  return (
    <div className="rounded-md overflow-hidden border border-[#29465B] bg-[#102A3C] shadow-inner">
      <div className="flex items-center gap-1.5 px-4 py-3 bg-[#17384F] border-b border-white/10">
        <span className="w-2 h-2 rounded-full bg-[#E94D65]" />
        <span className="w-2 h-2 rounded-full bg-[#D7A64A]" />
        <span className="w-2 h-2 rounded-full bg-[#72B89B]" />
        <span className="ml-2 text-[10px] tracking-wider uppercase text-slate-300">Interface guide · illustration</span>
      </div>
      <div className="p-4 sm:p-5 space-y-2">
        {lines.map((line, index) => (
          <div key={line} className={`rounded border px-3 py-2 text-xs ${index === 0 ? "border-[#E94D65]/50 bg-[#E94D65]/10 text-white font-semibold" : "border-white/10 bg-white/[0.04] text-slate-300"}`}>
            <span className="text-[#E94D65] mr-2">{String(index + 1).padStart(2, "0")}</span>{line}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HelpCenter() {
  const [expanded, setExpanded] = useState<string>("register");
  return (
    <DashboardLayout
      title="Help Docs"
      subtitle="Customer onboarding and account walkthroughs"
    >
      <div className="space-y-7">
        <section className="relative overflow-hidden rounded-md bg-[#1B4962] text-white p-6 sm:p-8">
          <div className="relative z-10 max-w-3xl space-y-3">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#FFD1D8]">BITFURYTECH CUSTOMER GUIDE</p>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading">A clearer way to get started.</h2>
            <p className="text-sm leading-relaxed text-slate-200">Follow the walkthroughs below to set up your account, use your customer dashboard and understand the main account actions. Each guide lists where to go, what to enter and what to check before continuing.</p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link to="/register" className="inline-flex items-center px-4 py-2 bg-[#E94D65] text-white text-xs font-bold">Create an account</Link>
              <Link to="/dashboard" className="inline-flex items-center px-4 py-2 border border-white/30 text-white text-xs font-semibold">Dashboard overview</Link>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-20 w-64 h-64 rounded-full border-[28px] border-white/5" />
        </section>

        <section className="grid sm:grid-cols-3 gap-3">
          {[
            { label: "Start here", value: "Register & verify", icon: ShieldCheck },
            { label: "Use your account", value: "Wallet & investments", icon: Wallet },
            { label: "Stay in control", value: "Profile & security", icon: KeyRound },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-white border border-[#DCE4EC] rounded-md p-4 flex items-center gap-3">
              <span className="w-10 h-10 shrink-0 rounded-md bg-[#EEF3F7] text-[#1B4962] flex items-center justify-center"><Icon className="w-5 h-5" /></span>
              <div><p className="text-[10px] uppercase tracking-wider text-[#718096] font-bold">{label}</p><p className="text-sm font-semibold text-[#102030] mt-0.5">{value}</p></div>
            </div>
          ))}
        </section>

        <div className="grid lg:grid-cols-[250px_minmax(0,1fr)] gap-6 items-start">
          <aside className="bg-white border border-[#DCE4EC] rounded-md p-4 lg:sticky lg:top-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#102030] mb-3">Onboarding contents</h3>
            <nav className="space-y-1" aria-label="Help guide sections">
              {guides.map((guide) => (
                <button key={guide.id} type="button" onClick={() => { setExpanded(guide.id); document.getElementById(`guide-${guide.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className={`w-full text-left flex items-center gap-2 px-2.5 py-2 rounded text-xs ${expanded === guide.id ? "bg-[#1B4962] text-white" : "text-[#3B4C5E] hover:bg-[#F1F5F8]"}`}>
                  <span className="font-mono opacity-70">{guide.number}</span><span className="truncate">{guide.title}</span>
                </button>
              ))}
            </nav>
          </aside>

          <div className="space-y-4 min-w-0">
            {guides.map((guide) => {
              const Icon = guide.icon;
              const open = expanded === guide.id;
              return (
                <article id={`guide-${guide.id}`} key={guide.id} className="scroll-mt-6 bg-white border border-[#DCE4EC] rounded-md overflow-hidden">
                  <button type="button" aria-expanded={open} onClick={() => setExpanded(open ? "" : guide.id)} className="w-full text-left p-4 sm:p-5 flex items-center gap-3">
                    <span className="w-11 h-11 shrink-0 rounded-md bg-[#EEF3F7] text-[#1B4962] flex items-center justify-center"><Icon className="w-5 h-5" /></span>
                    <span className="flex-1 min-w-0"><span className="block text-[10px] font-bold tracking-wider text-[#E94D65] uppercase">Method {guide.number}</span><span className="block text-base font-bold text-[#102030] mt-0.5">{guide.title}</span><span className="block text-xs text-[#64748B] mt-1">{guide.summary}</span></span>
                    <ChevronDown className={`w-5 h-5 text-[#64748B] transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <div className="border-t border-[#E6ECF1] p-4 sm:p-5 grid xl:grid-cols-[minmax(0,1fr)_minmax(250px,0.85fr)] gap-5">
                      <div className="space-y-4">
                        <ol className="space-y-4">
                          {guide.steps.map((step, index) => (
                            <li key={step.title} className="flex gap-3">
                              <span className="w-7 h-7 shrink-0 rounded-full bg-[#1B4962] text-white flex items-center justify-center text-[11px] font-bold">{index + 1}</span>
                              <div className="min-w-0"><h4 className="text-sm font-semibold text-[#102030]">{step.title}</h4><p className="text-xs leading-relaxed text-[#526273] mt-1">{step.detail}</p></div>
                            </li>
                          ))}
                        </ol>
                        {guide.note && <div className="rounded-md border border-[#E7C66A] bg-[#FFF9E9] p-3 text-xs leading-relaxed text-[#674B12]"><strong>Helpful note:</strong> {guide.note}</div>}
                        {guide.route && <Link to={guide.route} className="inline-flex items-center gap-2 bg-[#E94D65] hover:bg-[#D43B53] text-white text-xs font-bold px-4 py-2.5">Open {guide.title}<span aria-hidden="true">→</span></Link>}
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-bold tracking-wider uppercase text-[#718096]">What to look for</h4>
                        <PreviewPanel lines={guide.preview} />
                        <p className="text-[10px] leading-relaxed text-[#718096]">Illustrative guide panel, not a captured account screenshot. Labels and available options may vary with account status and current configuration.</p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        <section className="rounded-md border border-[#DCE4EC] bg-[#F0F4F7] p-5 flex flex-col sm:flex-row sm:items-center gap-3">
          <CircleHelp className="w-6 h-6 text-[#1B4962] shrink-0" />
          <div className="flex-1"><h3 className="text-sm font-bold text-[#102030]">Still need help?</h3><p className="text-xs text-[#526273] mt-1">Contact BitfuryTech customer support and include the page you were using and any relevant transaction reference. Never send your password.</p></div>
          <Link to="/contact" className="shrink-0 text-xs font-bold text-[#1B4962] underline underline-offset-4">Contact support</Link>
        </section>
      </div>
    </DashboardLayout>
  );
}
