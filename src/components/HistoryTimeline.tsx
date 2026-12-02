import React from "react";

const milestones = [
  {
    date: "2011–2016",
    title: "Bitcoin Mining & Custom Silicon",
    copy: "Bitfury began in the Bitcoin ecosystem, building expertise in mining operations before developing proprietary ASIC semiconductor technology. By 2014, its hardware was reported to account for a substantial share of newly minted Bitcoin.",
    image: "/images/team-meeting-fade.webp",
    alt: "Bitfury technology team collaborating in a corporate meeting",
    imageFirst: false,
  },
  {
    date: "2016–2020",
    title: "Data Centers & Immersion Cooling",
    copy: "The company expanded its infrastructure capabilities with modular BlockBox data centers and large-scale facilities in regions including Iceland, Georgia, and Norway. Its work on liquid immersion cooling addressed the heat demands of high-density computing.",
    image: "/images/corporate-video-poster.jpg",
    alt: "Technology and infrastructure operations",
    imageFirst: true,
  },
  {
    date: "2020–2024",
    title: "Enterprise Software & Public Spinouts",
    copy: "Bitfury broadened its technology portfolio with enterprise blockchain and analytics solutions, including Exonum and Crystal. It also separated selected mining operations into independent businesses, creating new opportunities for focused growth.",
    image: "/images/hero-private-capital.jpg",
    alt: "Business team reviewing investment and technology information",
    imageFirst: false,
  },
  {
    date: "2025–2026",
    title: "Investment & Venture Building",
    copy: "Building on its experience across digital infrastructure and emerging technologies, BitfuryTech is presented here as an investment and venture-building platform focused on identifying and supporting technology-led opportunities. Capital commitments and deployment figures should be published only where independently confirmed.",
    image: "/images/stock-executive.jpg",
    alt: "Senior technology executive in an office",
    imageFirst: true,
  },
  {
    date: "Looking Ahead",
    title: "Building What Comes Next",
    copy: "The next chapter is centred on disciplined investment, responsible innovation, and long-term partnerships across digital infrastructure, enterprise technology, and other emerging sectors.",
    image: "/images/team-meeting-fade.webp",
    alt: "Team collaborating on future technology strategy",
    imageFirst: false,
  },
];

export default function HistoryTimeline() {
  return (
    <section aria-labelledby="bitfury-history-heading" className="border-b border-[#DCE4EC] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="text-xs font-heading font-bold uppercase tracking-[0.18em] text-[#B92841]">Our Journey</p>
          <h2 id="bitfury-history-heading" className="mt-3 text-3xl font-heading font-bold tracking-tight text-[#102030] sm:text-4xl">
            Historical Evolution
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#5A6B7C] sm:text-base">
            A timeline of the technology, infrastructure, and strategic developments that shaped the Bitfury story.
          </p>
        </div>
        <div className="relative border-x border-t border-[#DCE4EC]">
          {milestones.map((item, index) => (
            <article key={item.date} className="relative border-b border-[#DCE4EC] px-5 pb-9 pt-14 sm:px-8 sm:pb-12 sm:pt-16">
              <span className="absolute -top-px left-5 inline-flex min-h-11 items-center bg-[#C95D68] px-5 text-sm font-semibold text-white sm:left-8 sm:px-7">
                {item.date}
              </span>
              <h3 className="mb-6 text-2xl font-heading font-bold leading-tight text-[#102030] sm:text-3xl">
                {item.title}
              </h3>
              <div className={`grid items-start gap-6 md:grid-cols-2 md:gap-8 ${item.imageFirst ? "" : ""}`}>
                <div className={`overflow-hidden rounded-sm bg-[#EEF2F5] ${item.imageFirst ? "md:order-1" : "md:order-2"}`}>
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] h-full w-full object-cover"
                  />
                </div>
                <p className={`text-base leading-[1.9] text-[#303B46] sm:text-lg ${item.imageFirst ? "md:order-2" : "md:order-1"}`}>
                  {item.copy}
                </p>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-[#7A8792]">
          Historical details are presented as a corporate overview. Verify dates, ownership, market-share estimates, and financial commitments against primary records before publication.
        </p>
      </div>
    </section>
  );
}
