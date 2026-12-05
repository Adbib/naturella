import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface ActivitiesSectionProps {
  t: TranslationContent["activities"];
}

export function ActivitiesSection({ t }: ActivitiesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItem = t.items[activeIndex] ?? t.items[0];

  return (
    <section
      id="activities"
      className="relative overflow-hidden bg-forest-deep py-24 text-ivory sm:py-32"
    >
      {/* Subtle architectural top hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Editorial Section Header */}
        <Reveal className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              <span>02</span>
              <span className="h-px w-8 bg-gold/80" aria-hidden="true" />
              <span>{t.eyebrow}</span>
            </div>
            <h2
              className="font-serif font-medium leading-[1.08] text-ivory"
              style={{ fontSize: "clamp(2.05rem, 1.45rem + 2.1vw, 3.4rem)" }}
            >
              {t.headline}
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-sage sm:text-base">
            {t.subtitle}
          </p>
        </Reveal>

        {/* Split Interactive Botanical Almanac */}
        <div className="mt-12 grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Plate Frame (Desktop) */}
          <div className="hidden lg:sticky lg:top-28 lg:col-span-5 lg:block">
            <div className="rounded-2xl border border-gold/30 bg-cedar p-3.5 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.65)]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-forest-deep">
                {t.items.map((item, idx) => {
                  const isShown = idx === activeIndex;
                  return (
                    <img
                      key={item.id}
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${
                        isShown ? "opacity-100" : "pointer-events-none opacity-0"
                      }`}
                    />
                  );
                })}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top var(--in-oklab), rgba(9,38,23,0.72) 0%, transparent 48%)",
                  }}
                />
                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-4">
                  <span className="font-serif text-2xl italic font-medium text-gold">
                    {activeItem.number}
                  </span>
                  <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-ivory/80">
                    {activeItem.number} / 0{t.items.length}
                  </span>
                </div>
              </div>

              <div className="px-2 pt-5 pb-2">
                <h3 className="font-serif text-2xl font-medium text-ivory">
                  {activeItem.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-sage">
                  {activeItem.description}
                </p>
              </div>
            </div>
          </div>

          {/* Right Ruled Interactive Ledger (01–08) */}
          <div className="lg:col-span-7">
            <ul className="divide-y divide-white/12 border-t border-b border-white/12">
              {t.items.map((activity, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={activity.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      aria-expanded={isActive}
                      className={`group w-full cursor-pointer py-5 text-start transition-colors duration-200 sm:px-4 sm:py-6 ${
                        isActive
                          ? "bg-white/[0.04]"
                          : "hover:bg-white/[0.025]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-baseline gap-4 sm:gap-6">
                          <span
                            className={`font-serif text-lg italic transition-colors sm:text-xl ${
                              isActive
                                ? "text-gold"
                                : "text-sage/70 group-hover:text-gold"
                            }`}
                          >
                            {activity.number}
                          </span>
                          <div>
                            <h3
                              className={`font-serif text-xl font-medium transition-colors sm:text-2xl ${
                                isActive
                                  ? "text-ivory"
                                  : "text-ivory/85 group-hover:text-ivory"
                              }`}
                            >
                              {activity.title}
                            </h3>
                            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-sage">
                              {activity.description}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                            isActive
                              ? "border-gold bg-gold text-forest-deep"
                              : "border-white/20 text-ivory/70 group-hover:border-gold/60 group-hover:text-gold"
                          }`}
                        >
                          <ArrowUpRight className="hidden h-4 w-4 lg:block rtl:-scale-x-100" />
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 lg:hidden ${
                              isActive ? "rotate-180" : ""
                            }`}
                          />
                        </span>
                      </div>
                    </button>

                    {/* Mobile/Tablet Inline Photographic Reveal */}
                    {isActive && (
                      <div className="pb-5 lg:hidden">
                        <div className="overflow-hidden rounded-xl border border-gold/30 bg-cedar p-2">
                          <img
                            src={activity.image}
                            alt={activity.imageAlt}
                            loading="lazy"
                            className="aspect-[16/10] w-full rounded-lg object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
