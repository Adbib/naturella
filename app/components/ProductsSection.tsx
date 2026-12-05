import { ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import { useState } from "react";
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface ProductsSectionProps {
  t: TranslationContent["products"];
  onSelectInquiry: (subject: string, note?: string) => void;
}

type FilterMode = "all" | "available" | "upcoming";

export function ProductsSection({ t, onSelectInquiry }: ProductsSectionProps) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const activeItems = t.items.filter((item) => !item.hidden);

  const visibleItems = activeItems.filter((item) =>
    filter === "all" ? true : item.status === filter
  );

  const isFilteredFour = visibleItems.length <= 4;

  return (
    <section
      id="products"
      className="naturella-paper border-t border-beige bg-parchment py-24 text-ink sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Editorial Header & Refined Filter Tabs */}
        <Reveal className="flex flex-col justify-between gap-8 border-b border-beige pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
              <span>03</span>
              <span className="h-px w-8 bg-gold" aria-hidden="true" />
              <span>{t.eyebrow}</span>
            </div>
            <h2
              className="font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.05rem, 1.45rem + 2.1vw, 3.4rem)" }}
            >
              {t.headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-earth">
              {t.subtitle}
            </p>
          </div>

          {/* Minimalist Hairline Filter Controls */}
          <div
            role="group"
            aria-label={t.eyebrow}
            className="inline-flex flex-wrap items-center gap-2 rounded-full border border-beige bg-ivory p-1.5 shadow-xs"
          >
            {(
              [
                {
                  key: "all",
                  label: t.filterAll,
                  count: activeItems.length,
                },
                {
                  key: "available",
                  label: t.filterAvailable,
                  count: activeItems.filter((i) => i.status === "available")
                    .length,
                },
                {
                  key: "upcoming",
                  label: t.filterUpcoming,
                  count: activeItems.filter((i) => i.status === "upcoming")
                    .length,
                },
              ] as const
            ).map((btn) => {
              const active = filter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setFilter(btn.key)}
                  aria-pressed={active}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold tracking-wide transition-colors sm:text-sm ${
                    active
                      ? "bg-forest text-ivory"
                      : "text-forest/80 hover:bg-beige/60 hover:text-forest"
                  }`}
                >
                  <span>{btn.label}</span>
                  <span
                    className={`font-serif text-xs italic ${
                      active ? "text-gold" : "text-olive"
                    }`}
                  >
                    ({btn.count})
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Transparency Ledger Ribbon */}
        <Reveal delay={0.05} className="mt-7">
          <p className="border-s-2 border-gold-muted ps-4 text-xs leading-relaxed text-earth sm:text-sm">
            {t.disclaimer}
          </p>
        </Reveal>

        {/* Asymmetric Apothecary & Harvest Gallery */}
        <div
          className={`mt-12 grid gap-7 ${
            isFilteredFour ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {visibleItems.map((product, idx) => {
            const isAvailable = product.status === "available";
            const isFeatured = !isFilteredFour && idx === 0;

            return (
              <Reveal
                key={product.id}
                delay={0.04 * (idx % 3)}
                className={isFeatured ? "sm:col-span-2" : ""}
              >
                <article
                  className={`group flex h-full overflow-hidden rounded-2xl border border-beige bg-ivory transition-all duration-300 hover:border-gold hover:shadow-[0_18px_45px_-22px_rgba(16,64,39,0.25)] ${
                    isFeatured ? "flex-col md:grid md:grid-cols-12" : "flex-col"
                  }`}
                >
                  {/* Unobstructed Specimen Photography */}
                  <div
                    className={`relative overflow-hidden bg-beige ${
                      isFeatured
                        ? "aspect-[4/3] md:col-span-6 md:aspect-auto md:min-h-full"
                        : "aspect-[4/3]"
                    }`}
                  >
                    <img
                      src={product.image}
                      alt={product.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>

                  {/* Specimen Information & Status */}
                  <div
                    className={`flex flex-1 flex-col justify-between p-6 sm:p-7 ${
                      isFeatured ? "md:col-span-6 md:p-8" : ""
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-beige pb-3">
                        <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-olive">
                          {product.subtitle}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            isAvailable ? "text-forest" : "text-clay"
                          }`}
                        >
                          {isAvailable ? (
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-forest"
                              aria-hidden="true"
                            />
                          ) : (
                            <Clock
                              className="h-3.5 w-3.5 text-clay"
                              aria-hidden="true"
                            />
                          )}
                          <span>{product.statusLabel}</span>
                        </span>
                      </div>

                      <h3
                        className={`mt-4 font-serif font-semibold text-forest ${
                          isFeatured ? "text-2xl sm:text-3xl" : "text-2xl"
                        }`}
                      >
                        {product.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-earth sm:text-[0.94rem]">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-beige pt-4">
                      <span className="font-serif text-sm italic text-olive">
                        {product.seasonNote}
                      </span>
                      <a
                        href="#contact"
                        onClick={() =>
                          onSelectInquiry("products", product.title)
                        }
                        className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-forest underline decoration-gold underline-offset-4 transition-colors hover:text-gold-muted"
                      >
                        <span>{t.inquireItem}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 rtl:-scale-x-100"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Section CTA */}
        <Reveal className="mt-14 flex justify-center">
          <a
            href="#contact"
            onClick={() => onSelectInquiry("products")}
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-forest px-8 py-3 text-sm font-semibold tracking-wide text-ivory shadow-sm transition-colors duration-200 hover:bg-forest-deep"
          >
            <span>{t.cta}</span>
            <ArrowUpRight
              className="h-4 w-4 text-gold rtl:-scale-x-100"
              aria-hidden="true"
            />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
