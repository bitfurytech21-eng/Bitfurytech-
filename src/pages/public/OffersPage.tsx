import { Link } from "react-router-dom";
import PublicLayout from "../../layouts/PublicLayout";
import {
  ArrowRight, Award, BookOpen, CalendarDays, CarFront, CheckCircle2,
  ClipboardList, GraduationCap, House, LifeBuoy, Plane, ShieldCheck,
  Target, TrendingUp, Users,
} from "lucide-react";

const sections = [
  { icon: BookOpen, title: "Educational content and resources", text: "Access investment guides and learning resources designed to support informed decision-making." },
  { icon: LifeBuoy, title: "Personalized support and guidance", text: "Get help understanding program requirements, application steps and your account information." },
  { icon: Award, title: "Tiered recognition", text: "Review the achievement levels and the criteria associated with each published offer." },
  { icon: Target, title: "Exclusive opportunities", text: "Explore opportunities made available to eligible applicants under the applicable written terms." },
  { icon: ClipboardList, title: "Clear eligibility criteria", text: "Understand the stated milestones, account-age requirements and verification documents." },
  { icon: TrendingUp, title: "Performance tracking", text: "Keep track of account milestones and application progress through your client portal." },
];

const batches = [
  {
    name: "Spring Batch", season: "Batch A", verify: "1–31 March", documents: "1–30 April", travel: "May",
    invest: "$100,000+", deposits: "$15,000+", partners: "Up to 1 partner", age: "Account age: 5–12 months",
  },
  {
    name: "Summer Batch", season: "Batch B", verify: "1–30 June", documents: "1–31 July", travel: "August–September",
    invest: "$200,000+", deposits: "$20,000+", partners: "1–3 partners", age: "Accounts older than 2 years are not eligible",
  },
  {
    name: "Winter / Family Batch", season: "Batch C", verify: "1–31 October and November", documents: "1–20 December", travel: "January–February",
    invest: "$300,000+", deposits: "$30,000+", partners: "1–7 partners", age: "Account age: up to 4 years",
  },
];

function SectionTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <div className="max-w-3xl mb-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#B92841] mb-3">{eyebrow}</p><h2 className="text-3xl sm:text-4xl font-bold text-[#102030]">{title}</h2>{text && <p className="mt-3 text-[#5A6B7C] leading-7">{text}</p>}</div>;
}

export default function OffersPage() {
  return (
    <PublicLayout>
      <div className="public-site bg-white">
        <section className="relative isolate overflow-hidden bg-[#112E3E] text-white">
          <img src="/images/hero-private-capital.jpg" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102B3D]/95 via-[#173B52]/85 to-[#173B52]/45" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#F4BAC4] mb-5">BitfuryTech Investment</p>
            <h1 className="max-w-3xl text-4xl sm:text-6xl font-extrabold leading-tight">Privileges &amp; Rewards</h1>
            <p className="max-w-2xl mt-6 text-base sm:text-lg leading-8 text-slate-200">Explore the BitfuryTech Users Offer, achievement milestones, seasonal holiday programme and Master Pro recognition categories.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 bg-[#E94D65] hover:bg-[#D43B53] px-6 py-3 text-sm font-bold text-white">Create an account <ArrowRight className="w-4 h-4" /></Link>
              <Link to="/login" className="inline-flex items-center gap-2 border border-white/60 px-6 py-3 text-sm font-bold text-white hover:bg-white/10">Existing client login</Link>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <SectionTitle eyebrow="The BitfuryTech Users Offer" title="Unlocking privileges for outstanding achievers" text="The programme information below brings together the educational, support and recognition features described for BitfuryTech applicants. Review the relevant criteria and written terms before submitting an application." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sections.map(({ icon: Icon, title, text }) => <article key={title} className="border border-[#DCE4EC] p-6 bg-white"><div className="w-11 h-11 flex items-center justify-center bg-[#FDF1F3] text-[#B92841] mb-5"><Icon className="w-5 h-5" /></div><h3 className="text-lg font-bold text-[#102030]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#5A6B7C]">{text}</p></article>)}
          </div>
        </section>

        <section className="bg-[#F6F8FA] border-y border-[#DCE4EC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 grid lg:grid-cols-[1fr_.85fr] gap-10 items-center">
            <div><SectionTitle eyebrow="Programme background" title="The origin of BitfuryTech investment programmes" text="The programme concept was developed around the increased demand for flexible, home-based access to financial education and investment information during the COVID-19 pandemic. The team’s stated aim was to make resources and account services accessible to people exploring digital assets, equities and property." /><p className="text-sm text-[#5A6B7C] leading-7">Applicants should independently review the risks of each investment product and rely on the official product documentation rather than promotional descriptions alone.</p></div>
            <img src="/images/team-meeting-fade.webp" alt="Business team working together" className="w-full h-80 object-cover" loading="lazy" />
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="grid lg:grid-cols-[.9fr_1.1fr] gap-10 items-center">
            <img src="/images/hero_commercial_skyline.jpg" alt="City skyline and commercial buildings" className="w-full h-80 object-cover" loading="lazy" />
            <div><SectionTitle eyebrow="Slot A" title="Beginners offer" text="An early-investor recognition category for applicants who meet the published account milestones." /><div className="grid sm:grid-cols-2 gap-4"><div className="border border-[#DCE4EC] p-5"><p className="text-xs uppercase tracking-wider text-[#5A6B7C]">Total deposit milestone</p><p className="text-2xl font-bold text-[#102030] mt-2">$10,000–$20,000</p></div><div className="border border-[#DCE4EC] p-5"><p className="text-xs uppercase tracking-wider text-[#5A6B7C]">Plan participation</p><p className="text-lg font-bold text-[#102030] mt-2">Prime / Beginners</p></div></div><ul className="mt-5 space-y-3 text-sm text-[#4A5B6C]"><li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#1B8060] shrink-0 mt-0.5" />Minimum stated total investment: $5,000.</li><li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#1B8060] shrink-0 mt-0.5" />Account activity period: up to five months for consideration.</li><li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#1B8060] shrink-0 mt-0.5" />Reinvestment activity may count toward the cumulative deposit milestone, subject to account records and written programme rules.</li></ul><p className="mt-5 text-sm text-[#5A6B7C] leading-6">The source proposal mentions a 30% recognition credit. This is not represented as an automatic or guaranteed payment: it must be confirmed in signed programme terms, including funding, eligibility and payment timing, before applicants rely on it.</p></div>
          </div>
        </section>

        <section className="bg-[#112E3E] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="grid lg:grid-cols-[.9fr_1.1fr] gap-10 items-center">
              <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#F4BAC4] mb-3">Slot B</p><h2 className="text-3xl sm:text-4xl font-bold">Holiday &amp; vacation offer</h2><p className="mt-4 text-slate-200 leading-7">A proposed three-week holiday recognition programme organised into three seasonal application batches. Applicants may nominate a destination subject to safety, travel documentation, availability and final written approval.</p><div className="mt-6 flex flex-wrap gap-3 text-sm"><span className="inline-flex items-center gap-2 border border-white/20 px-3 py-2"><Plane className="w-4 h-4" /> Three-week programme</span><span className="inline-flex items-center gap-2 border border-white/20 px-3 py-2"><Users className="w-4 h-4" /> Partner options by batch</span></div></div>
              <img src="/images/corporate-video-poster.jpg" alt="Travel and lifestyle programme feature" className="w-full h-72 object-cover" loading="lazy" />
            </div>
            <div className="grid md:grid-cols-3 gap-5 mt-12">
              {batches.map((b) => <article key={b.season} className="bg-white text-[#102030] p-6"><p className="text-xs font-bold uppercase tracking-wider text-[#B92841]">{b.season}</p><h3 className="text-xl font-bold mt-2">{b.name}</h3><div className="mt-5 space-y-3 text-sm"><p><span className="block text-xs text-[#718096]">Verification</span><strong>{b.verify}</strong></p><p><span className="block text-xs text-[#718096]">Document submission</span><strong>{b.documents}</strong></p><p><span className="block text-xs text-[#718096]">Proposed travel period</span><strong>{b.travel}</strong></p><div className="border-t border-[#DCE4EC] pt-3"><p><span className="block text-xs text-[#718096]">Total investment</span><strong>{b.invest}</strong></p><p className="mt-2"><span className="block text-xs text-[#718096]">Total deposits</span><strong>{b.deposits}</strong></p><p className="mt-2"><span className="block text-xs text-[#718096]">Partner allowance</span><strong>{b.partners}</strong></p><p className="mt-2 text-xs text-[#5A6B7C]">{b.age}</p></div></div></article>)}
            </div>
            <div className="mt-8 border border-white/20 p-5 text-sm leading-6 text-slate-200"><strong className="text-white">Travel cost notice:</strong> The programme proposal states that approved trip expenses are sponsored and that no travel fee should be charged to a qualifying account. Confirm the sponsor, itinerary, inclusions and payment arrangements in writing. Never pay an individual or an unofficial wallet to secure a place.</div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <SectionTitle eyebrow="Slot C" title="Master Pro offers" text="Recognition categories proposed for applicants who meet the Master Pro programme milestone. Available rewards, valuations and settlement options must be supported by official award documentation." />
          <div className="grid md:grid-cols-2 gap-6">
            <article className="border border-[#DCE4EC] overflow-hidden"><img src="/images/asset_algo_trading.jpg" alt="Premium automobile category" className="w-full h-64 object-cover" loading="lazy" /><div className="p-6"><div className="flex items-center gap-2 text-[#B92841]"><CarFront className="w-5 h-5" /><span className="text-xs font-bold uppercase tracking-wider">Batch A</span></div><h3 className="text-2xl font-bold mt-2">Automobiles</h3><p className="mt-2 text-sm text-[#5A6B7C] leading-6">Vehicle reward category. Any vehicle award should identify the make, model, condition, title status and delivery arrangements in the award letter.</p></div></article>
            <article className="border border-[#DCE4EC] overflow-hidden"><img src="/images/asset_real_estate.jpg" alt="Residential property category" className="w-full h-64 object-cover" loading="lazy" /><div className="p-6"><div className="flex items-center gap-2 text-[#B92841]"><House className="w-5 h-5" /><span className="text-xs font-bold uppercase tracking-wider">Batch B</span></div><h3 className="text-2xl font-bold mt-2">Homes</h3><p className="mt-2 text-sm text-[#5A6B7C] leading-6">Property reward category. A real property address, ownership evidence, valuation and transfer conditions must be supplied before any listing is presented as an available award.</p></div></article>
          </div>
          <div className="mt-8 bg-[#F6F8FA] border border-[#DCE4EC] p-6 sm:p-8"><div className="flex items-start gap-3"><ShieldCheck className="w-6 h-6 text-[#1B4962] shrink-0" /><div><h3 className="text-xl font-bold">Master Pro qualification and cash conversion</h3><p className="mt-2 text-sm leading-6 text-[#5A6B7C]">The supplied proposal identifies a Master Pro milestone of $500,000 and above. Any conversion of a vehicle or property award into a cash amount must use a documented independent valuation, disclose applicable deductions and be approved in writing before withdrawal. No invented property address or estimated dollar value is shown here.</p></div></div></div>
        </section>

        <section className="bg-[#F6F8FA] border-y border-[#DCE4EC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 grid lg:grid-cols-2 gap-10">
            <div><SectionTitle eyebrow="How to apply" title="Application and verification" text="Existing clients can sign in to review account information. New clients can register through the established BitfuryTech website. Submitting an application does not guarantee qualification or an award." /><div className="space-y-4 text-sm text-[#4A5B6C]"><p className="flex gap-3"><CalendarDays className="w-5 h-5 text-[#B92841] shrink-0" />Observe the published application and document-submission windows.</p><p className="flex gap-3"><ClipboardList className="w-5 h-5 text-[#B92841] shrink-0" />Provide requested identity and account records through official secure channels only.</p><p className="flex gap-3"><ShieldCheck className="w-5 h-5 text-[#B92841] shrink-0" />Wait for written eligibility confirmation and the full award terms before making decisions.</p></div></div>
            <div className="bg-white border border-[#DCE4EC] p-7"><h3 className="text-xl font-bold text-[#102030]">Important applicant safeguards</h3><ul className="mt-5 space-y-4 text-sm leading-6 text-[#5A6B7C]"><li>• No applicant should pay an advance fee, tax, release charge or wallet-transfer fee to receive a holiday or reward.</li><li>• Investment values can fall as well as rise. Deposit or investment milestones are not proof of profit or a guarantee of future returns.</li><li>• Reward claims, sponsorship, funding source and withdrawal terms should be independently verifiable in formal documentation.</li><li>• Do not share passwords, one-time codes or wallet recovery phrases with anyone claiming to process an application.</li></ul><div className="mt-7 flex flex-wrap gap-3"><Link to="/register" className="inline-flex items-center gap-2 bg-[#E94D65] px-5 py-3 text-sm font-bold text-white hover:bg-[#D43B53]">Register <ArrowRight className="w-4 h-4" /></Link><Link to="/login" className="inline-flex items-center gap-2 bg-[#1B4962] px-5 py-3 text-sm font-bold text-white hover:bg-[#14374B]">Login</Link></div></div>
          </div>
        </section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-xs leading-6 text-[#718096]">Programme information is provided for general guidance and is subject to formal approval, applicable law and the final written terms issued by BitfuryTech. Images are illustrative and do not represent a confirmed prize, property listing or travel booking.</div>
      </div>
    </PublicLayout>
  );
}
