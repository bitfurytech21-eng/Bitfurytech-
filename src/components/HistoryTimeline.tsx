import React from "react";

const milestones = [
  {
    date: "2011–2016",
    title: "Bitcoin Mining & Custom Silicon",
    copy: "Bitfury began in the Bitcoin ecosystem, building expertise in mining operations and developing proprietary ASIC semiconductor technology. This early work established a foundation in digital infrastructure and applied engineering.",
    image: "/assets/aistudio/c9d1cd5d-361a-72ac-7842-0d0d62fc526e_b56f286f.jpeg",
    alt: "Executive portrait in a contemporary office",
    imageFirst: false,
  },
  {
    date: "2016–2020",
    title: "Data Centers & Infrastructure",
    copy: "The company expanded its infrastructure capabilities, including modular data centers and large-scale facilities. These efforts extended Bitfury's work across the hardware, operations, and systems that support digital networks.",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=85",
    alt: "Rows of servers in a data center",
    imageFirst: true,
  },
  {
    date: "2020–2024",
    title: "Enterprise Technology & Digital Assets",
    copy: "Bitfury broadened its technology portfolio with enterprise blockchain and analytics solutions, while continuing to evolve alongside the wider digital-asset ecosystem.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=85",
    alt: "Technology team collaborating around a table",
    imageFirst: false,
  },
  {
    date: "2025–Today",
    title: "Investment & Venture Building",
    copy: "Building on experience across digital infrastructure and emerging technologies, BitfuryTech looks toward the next chapter through investment, innovation, and long-term partnerships.",
    image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=85",
    alt: "Business team meeting to discuss strategy and new ventures",
    imageFirst: true,
  },
];

export default function HistoryTimeline() {
  return (
    <section aria-labelledby="bitfury-history-heading" className="border-b border-[#DCE4EC] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 sm:py-20">
        <header className="mx-auto mb-14 max-w-3xl text-center">
          <p className="text-xs font-heading font-bold uppercase tracking-[0.18em] text-[#B92841]">
            Our Journey
          </p>
          <h2
            id="bitfury-history-heading"
            className="mt-3 text-3xl font-heading font-bold tracking-tight text-[#102030] sm:text-4xl"
          >
            Historical Evolution
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#5A6B7C] sm:text-base">
            A timeline of the technology, infrastructure, and strategic developments that shaped the Bitfury story.
          </p>
        </header>

        <div className="border-x border-t border-[#DCE4EC]">
          {milestones.map((item) => (
            <article
              key={item.date}
              className="relative border-b border-[#DCE4EC] px-5 pb-8 pt-14 sm:px-8 sm:pb-12 sm:pt-16"
            >
              <span className="absolute -top-px left-5 inline-flex min-h-11 items-center bg-[#C95D68] px-5 text-sm font-semibold text-white sm:left-8 sm:px-7">
                {item.date}
              </span>
              <h3 className="mb-6 text-2xl font-heading font-bold leading-tight text-[#102030] sm:text-3xl">
                {item.title}
              </h3>
              <div className="grid items-start gap-6 md:grid-cols-2 md:gap-8">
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
