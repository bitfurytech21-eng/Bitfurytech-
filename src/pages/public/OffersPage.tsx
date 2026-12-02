import { Link } from "react-router-dom";
import PublicLayout from "../../layouts/PublicLayout";
import {
  ArrowRight, Award, BookOpen, CalendarDays, CheckCircle2, ClipboardList,
  LifeBuoy, Plane, ShieldCheck, Sun, Target, TrendingUp,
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
    name: "Spring", season: "Batch A", verify: "1–31 March", documents: "1–30 April", travel: "May",
    invest: "$100,000+", deposits: "$15,000+", partners: "Up to 1 partner", age: "Account age: 5–12 months",
  },
  {
    name: "Summer", season: "Batch B", verify: "1–30 June", documents: "1–31 July", travel: "August–September",
    invest: "$200,000+", deposits: "$20,000+", partners: "1–3 partners", age: "Accounts older than 2 years are not eligible",
  },
  {
    name: "Winter / Family", season: "Batch C", verify: "1–31 October and November", documents: "1–20 December", travel: "January–February",
    invest: "$300,000+", deposits: "$30,000+", partners: "1–7 partners", age: "Account age: up to 4 years",
  },
];

const historyPhotos = [
  {
    src: "/assets/aistudio/IMG_8366_b9bc1bf3.jpeg",
    alt: "Executives presenting company performance charts in a boardroom",
  },
  {
    src: "/assets/aistudio/IMG_8367_1fea0347.jpeg",
    alt: "Leadership team meeting around a table with financial charts displayed",
  },
  {
    src: "/assets/aistudio/IMG_8379_6de454a7.jpeg",
    alt: "Colleagues reviewing business information together in a modern office",
  },
  {
    src: "/assets/aistudio/c9d1cd5d-361a-72ac-7842-0d0d62fc526e_b56f286f.jpeg",
    alt: "Executive portrait in a contemporary office",
  },
];

function SectionTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="mb-8 max-w-3xl">
      <p className="mb-3 text-xs font-bold uppercase tracking-[.18em] text-[#B92841]">{eyebrow}</p>
      <h2 className="text-3xl font-bold text-[#102030] sm:text-4xl">{title}</h2>
      {text && <p className="mt-3 leading-7 text-[#5A6B7C]">{text}</p>}
    </div>
  );
}

function OfferRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#E8EDF1] py-3.5 text-sm sm:text-base">
      <dt className="text-[#4A5565]">{label}</dt>
      <dd className="font-medium text-[#33465B] sm:text-right">{value}</dd>
    </div>
  );
}

export default function OffersPage() {
  return (
    <PublicLayout>
      <div className="public-site bg-white">
        <section className="relative isolate overflow-hidden bg-[#112E3E] text-white">
          <img src="/images/hero-private-capital.jpg" alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102B3D]/95 via-[#173B52]/85 to-[#173B52]/45" />
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
            <p className="mb-5 text-xs font-bold uppercase tracking-[.2em] text-[#F4BAC4]">BitfuryTech Investment</p>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">Privileges &amp; Rewards</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
              Explore the BitfuryTech Users Offer, achievement milestones, seasonal holiday programme and Master Pro recognition categories.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 bg-[#E94D65] px-6 py-3 text-sm font-bold text-white hover:bg-[#D43B53]">
                Create an account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="inline-flex items-center gap-2 border border-white/60 px-6 py-3 text-sm font-bold text-white hover:bg-white/10">Existing client login</Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionTitle eyebrow="The BitfuryTech Users Offer" title="Unlocking privileges for outstanding achievers" text="The programme information below brings together educational, support and recognition features described for BitfuryTech applicants. Review the relevant criteria and written terms before submitting an application." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map(({ icon: Icon, title, text }) => (
              <article key={title} className="border border-[#DCE4EC] bg-white p-6">
                <div className="mb-5 flex h-11 w-11 items-center justify-center bg-[#FDF1F3] text-[#B92841]"><Icon className="h-5 w-5" aria-hidden="true" /></div>
                <h3 className="text-lg font-bold text-[#102030]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#5A6B7C]">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-[#DCE4EC] bg-[#F6F8FA]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_.85fr]">
            <div>
              <SectionTitle eyebrow="Programme background" title="The origin of BitfuryTech investment programmes" text="The programme concept was developed around increased demand for flexible, home-based access to financial education and investment information. Applicants should independently review product risks and rely on official documentation rather than promotional descriptions alone." />
            </div>
            <div className="grid grid-cols-2 gap-3" aria-label="BitfuryTech company history photographs">
              {historyPhotos.map((photo, index) => (
                <img
                  key={photo.src}
                  src={photo.src}
                  alt={photo.alt}
                  className={`w-full rounded-sm object-cover ${index === 0 ? "col-span-2 h-56 sm:col-span-1 sm:row-span-2 sm:h-full sm:min-h-72" : "h-32 sm:h-36"}`}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
          </div>
        </section>

        <section className="relative isolate overflow-hidden bg-[#17364B]">
          <img src="/images/partners/IMG_8536.jpeg" alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" loading="lazy" />
          <div className="absolute inset-0 -z-10 bg-[#102B3D]/85" />
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="mb-3 text-xs font-bold uppercase tracking-[.18em] text-[#F4BAC4]">Seasonal programme</p>
              <h2 className="text-3xl font-bold text-white sm:text-4xl">Explore each offer batch</h2>
              <p className="mt-3 leading-7 text-slate-200">Review the application window, document period, proposed travel timing and eligibility details for each seasonal batch.</p>
            </div>

            <div className="grid items-stretch gap-10 lg:grid-cols-3">
              {batches.map((batch) => (
                <article key={batch.season} className="relative mt-8 flex flex-col border-2 border-[#D45B70] bg-white px-6 pb-7 pt-0 shadow-[0_18px_50px_rgba(4,17,28,0.28)] sm:px-8">
                  <div className="mx-auto -mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-[#D45B70] text-white shadow-lg">
                    {batch.name.startsWith("Winter") ? <Plane className="h-7 w-7" aria-hidden="true" /> : <Sun className="h-7 w-7" aria-hidden="true" />}
                  </div>
                  <img src="/images/IMG_8662.jpeg" alt="A relaxing beach destination beneath palm trees" className="mt-5 h-36 w-full object-cover" loading="lazy" decoding="async" />
                  <h3 className="mt-5 text-center text-3xl font-bold text-[#33465B]">{batch.name}</h3>
                  <p className="mt-2 text-center text-xs font-bold uppercase tracking-[.16em] text-[#B92841]">{batch.season}</p>
                  <dl className="mt-5 flex-1 border-t border-[#E8EDF1]">
                    <OfferRow label="Application / verification" value={batch.verify} />
                    <OfferRow label="Document submission" value={batch.documents} />
                    <OfferRow label="Proposed travel period" value={batch.travel} />
                    <OfferRow label="Investment milestone" value={batch.invest} />
                    <OfferRow label="Deposit milestone" value={batch.deposits} />
                    <OfferRow label="Partner allowance" value={batch.partners} />
                    <OfferRow label="Account qualification" value={batch.age} />
                  </dl>
                  <Link to="/register" className="mt-7 inline-flex min-h-14 items-center justify-center gap-2 bg-[#D45B70] px-5 py-4 text-base font-bold text-white transition-colors hover:bg-[#BD465C]">
                    Register <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
            <p className="mt-8 border border-white/20 bg-[#102B3D]/70 p-5 text-sm leading-6 text-slate-200">
              <strong className="text-white">Travel cost notice:</strong> Confirm any sponsor, itinerary, inclusions and payment arrangements in writing. Never pay an individual or an unofficial wallet to secure a place.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionTitle eyebrow="Master Pro" title="Recognition categories" text="Recognition categories and rewards are subject to official award documentation. Any valuations, eligibility and settlement options must be confirmed in writing." />
          <div className="grid gap-6 md:grid-cols-2">
            <article className="overflow-hidden border border-[#DCE4EC] bg-white">
              <img src="/images/asset_algo_trading.jpg" alt="Premium automobile category illustration" className="h-64 w-full object-cover" loading="lazy" />
              <div className="p-6"><p className="text-xs font-bold uppercase tracking-wider text-[#B92841]">Batch A</p><h3 className="mt-2 text-2xl font-bold text-[#102030]">Automobiles</h3><p className="mt-2 text-sm leading-6 text-[#5A6B7C]">Any vehicle award should identify make, model, condition, title status and delivery arrangements in the award letter.</p></div>
            </article>
            <article className="overflow-hidden border border-[#DCE4EC] bg-white">
              <img src="/images/asset_real_estate.jpg" alt="Residential property category illustration" className="h-64 w-full object-cover" loading="lazy" />
              <div className="p-6"><p className="text-xs font-bold uppercase tracking-wider text-[#B92841]">Batch B</p><h3 className="mt-2 text-2xl font-bold text-[#102030]">Homes</h3><p className="mt-2 text-sm leading-6 text-[#5A6B7C]">A real property address, ownership evidence, valuation and transfer conditions must be supplied before a listing is presented as an available award.</p></div>
            </article>
          </div>
          <div className="mt-8 flex gap-3 border border-[#DCE4EC] bg-[#F6F8FA] p-6 sm:p-8">
            <ShieldCheck className="h-6 w-6 shrink-0 text-[#1B4962]" aria-hidden="true" />
            <div><h3 className="font-bold text-[#102030]">Important reward safeguards</h3><p className="mt-2 text-sm leading-6 text-[#5A6B7C]">Investment values can fall as well as rise. Deposits or milestones are not proof of profit or a guarantee of future returns. Independently verify reward, sponsor, funding source and withdrawal terms in formal documentation.</p></div>
          </div>
        </section>

        <section className="border-y border-[#DCE4EC] bg-[#F6F8FA]">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2">
            <div>
              <SectionTitle eyebrow="How to apply" title="Application and verification" text="Existing clients can sign in to review account information. New clients can register through the established BitfuryTech website. Submitting an application does not guarantee qualification or an award." />
              <div className="space-y-4 text-sm leading-6 text-[#4A5B6C]">
                <p className="flex gap-3"><CalendarDays className="h-5 w-5 shrink-0 text-[#B92841]" />Observe the published application and document-submission windows.</p>
                <p className="flex gap-3"><ClipboardList className="h-5 w-5 shrink-0 text-[#B92841]" />Provide requested identity and account records through official secure channels only.</p>
                <p className="flex gap-3"><CheckCircle2 className="h-5 w-5 shrink-0 text-[#B92841]" />Wait for written eligibility confirmation and full award terms before making decisions.</p>
              </div>
            </div>
            <div className="border border-[#DCE4EC] bg-white p-7">
              <h3 className="text-xl font-bold text-[#102030]">Important applicant safeguards</h3>
              <ul className="mt-5 space-y-4 text-sm leading-6 text-[#5A6B7C]">
                <li>• No applicant should pay an advance fee, tax, release charge or wallet-transfer fee to receive a holiday or reward.</li>
                <li>• Investment values can fall as well as rise. Deposits and milestones do not guarantee profit or future returns.</li>
                <li>• Verify reward claims, sponsorship, funding source and withdrawal terms in formal documentation.</li>
                <li>• Never share passwords, one-time codes or wallet recovery phrases with anyone claiming to process an application.</li>
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/register" className="inline-flex items-center gap-2 bg-[#E94D65] px-5 py-3 text-sm font-bold text-white hover:bg-[#D43B53]">Register <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/login" className="inline-flex items-center gap-2 bg-[#1B4962] px-5 py-3 text-sm font-bold text-white hover:bg-[#14374B]">Login</Link>
              </div>
            </div>
          </div>
        </section>
        <p className="mx-auto max-w-7xl px-4 py-8 text-xs leading-6 text-[#718096] sm:px-6">
          Programme information is provided for general guidance and is subject to formal approval, applicable law and final written terms. Images are illustrative and do not represent a confirmed prize, property listing or travel booking.
        </p>
      </div>
    </PublicLayout>
  );
}
