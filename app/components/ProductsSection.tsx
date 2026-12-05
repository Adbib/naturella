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

  const visibleItems = t.items.filter((item) =>
    filter === "all" ? true : item.status === filter
  );

  return (
    <section
      id="products"
      className="bg-beige/65 py-24 sm:py-32 text-forest relative"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header & Filter Controls */}
        <Reveal className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-3">
              <span className="h-px w-7 bg-gold-muted" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-muted">
                {t.eyebrow}
              </span>
            </div>
            <h2
              className="font-serif font-medium leading-[1.12] text-forest"
              style={{ fontSize: "clamp(2rem, 1.4rem + 2.2vw, 3.25rem)" }}
            >
              {t.headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-earth/85">
              {t.subtitle}
            </p>
          </div>

          {/* Interactive Category Filter */}
          <div
            role="group"
            aria-label={t.eyebrow}
            className="inline-flex flex-wrap gap-2 rounded-2xl border border-beige bg-ivory p-1.5 shadow-xs"
          >
            {(
              [
                { key: "all", label: t.filterAll },
                { key: "available", label: t.filterAvailable },
                { key: "upcoming", label: t.filterUpcoming },
              ] as const
            ).map((btn) => {
              const active = filter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setFilter(btn.key)}
                  aria-pressed={active}
                  className={`min-h-10 rounded-xl px-4 text-xs font-semibold tracking-wide transition-colors cursor-pointer sm:text-sm ${
                    active
                      ? "bg-forest text-ivory"
                      : "text-forest/75 hover:bg-beige/60 hover:text-forest"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Transparency Note */}
        <Reveal delay={0.05} className="mt-8">
          <p className="rounded-xl border border-gold/40 bg-ivory/90 px-4 py-3 text-xs leading-relaxed text-earth sm:text-sm">
            {t.disclaimer}
          </p>
        </Reveal>

        {/* Product Categories Editorial Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((product, idx) => {
            const isAvailable = product.status === "available";
            return (
              <Reveal key={product.id} delay={0.04 * (idx % 4)}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-beige bg-ivory shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-md">
                  <div className="relative aspect-[4/3] overflow-hidden bg-beige">
                    <img
                      src={product.image}
                      alt={product.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute top-3 start-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-xs backdrop-blur-sm ${
                          isAvailable
                            ? "bg-forest/90 text-ivory"
                            : "border border-gold/70 bg-ivory/92 text-earth"
                        }`}
                      >
                        {isAvailable ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-gold-muted" aria-hidden="true" />
                        )}
                        <span>{product.statusLabel}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-olive">
                      {product.subtitle}
                    </span>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-forest">
                      {product.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-earth/85">
                      {product.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-beige pt-3.5">
                      <span className="text-xs font-medium text-olive">
                        {product.seasonNote}
                      </span>
                      <a
                        href="#contact"
                        onClick={() => onSelectInquiry("products", product.title)}
                        className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-forest transition-colors hover:text-gold-muted"
                      >
                        <span>{t.inquireItem}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Section CTA */}
        <Reveal className="mt-12 flex justify-center">
          <a
            href="#contact"
            onClick={() => onSelectInquiry("products")}
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-forest px-8 py-3 text-sm font-semibold tracking-wide text-ivory shadow-sm transition-colors duration-200 hover:bg-forest-deep"
          >
            <span>{t.cta}</span>
            <ArrowUpRight className="h-4 w-4 text-gold rtl:-scale-x-100" aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
