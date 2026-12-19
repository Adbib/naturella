import type { TranslationContent } from "../i18n/translations";
import type { LiveImpactMetrics } from "../routes/home";
import { Reveal } from "./MotionPrimitives";

interface ImpactSectionProps {
  t: TranslationContent["impact"];
  liveMetrics?: LiveImpactMetrics | null;
}

export function ImpactSection({ t, liveMetrics }: ImpactSectionProps) {
  const metricValues = liveMetrics
    ? [
        liveMetrics.totalScans,
        liveMetrics.totalParcels,
        liveMetrics.totalFarmers,
        liveMetrics.totalReviewed,
      ]
    : null;
  return (
    <section
      id="impact"
      className="naturella-paper bg-ivory py-24 text-ink sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Top Cooperative Portrait & Story */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-beige bg-parchment p-2.5 shadow-[0_24px_60px_-24px_rgba(16,64,39,0.2)]">
              <div className="overflow-hidden rounded-xl">
                <img
                  src="/images/impact-community.jpg"
                  alt={t.imageAlt}
                  width={1200}
                  height={896}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
              <span>05</span>
              <span className="h-px w-8 bg-gold" aria-hidden="true" />
              <span>{t.eyebrow}</span>
            </div>

            <h2
              className="font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.05rem, 1.45rem + 2.1vw, 3.4rem)" }}
            >
              {t.headline}
            </h2>

            <p className="mt-4 text-base leading-relaxed text-earth sm:text-lg">
              {t.subtitle}
            </p>

            <div className="mt-8 border-t border-beige pt-7">
              <h3 className="font-serif text-2xl font-medium leading-snug text-forest">
                {t.narrativeTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-olive sm:text-base">
                {t.narrativeBody}
              </p>
            </div>
          </Reveal>
        </div>

        {/* Honest Cooperative Tracking Ledger (No Fabricated Metrics) */}
        <Reveal delay={0.12} className="mt-16 rounded-2xl border border-beige bg-parchment/80 p-6 sm:mt-20 sm:p-10">
          <dl className="grid divide-y divide-beige sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {t.indicators.map((indicator, idx) => {
              const liveCount = metricValues?.[idx];
              const displayValue =
                typeof liveCount === "number" && liveCount > 0
                  ? liveCount.toLocaleString()
                  : indicator.placeholderValue;
              return (
                <div
                  key={indicator.id}
                  className={`flex flex-col justify-between py-6 sm:px-6 ${
                    idx === 0 ? "lg:ps-0" : ""
                  } ${idx === t.indicators.length - 1 ? "lg:pe-0" : ""} ${
                    idx >= 2 ? "sm:border-t sm:border-beige lg:border-t-0" : ""
                  } ${idx % 2 === 1 ? "sm:border-s sm:border-beige lg:border-s" : ""}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-4xl font-semibold tracking-tight text-forest sm:text-5xl">
                      {displayValue}
                    </span>
                    <span className="rounded-full border border-gold/60 bg-ivory px-2.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wider text-gold-muted">
                      {indicator.statusTag}
                    </span>
                  </div>

                  <dt className="mt-5 font-serif text-xl font-semibold text-forest">
                    {indicator.label}
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-olive">
                    {indicator.note}
                  </dd>
                </div>
              );
            })}
          </dl>

          <p className="mt-6 border-t border-beige pt-4 text-xs italic leading-relaxed text-earth">
            {t.dataNotice}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
