import { motion, useReducedMotion } from "framer-motion";
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface ImpactSectionProps {
  t: TranslationContent["impact"];
}

export function ImpactSection({ t }: ImpactSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="impact"
      className="bg-forest py-24 sm:py-32 text-ivory relative overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
          {/* Left: Title + 4 Honest Placeholder Indicators */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="mb-4 inline-flex items-center gap-3">
                <span className="h-px w-7 bg-gold" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  {t.eyebrow}
                </span>
              </div>

              <h2
                className="font-serif font-medium leading-[1.12] text-ivory"
                style={{ fontSize: "clamp(2rem, 1.4rem + 2.2vw, 3.25rem)" }}
              >
                {t.headline}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-sage sm:text-lg">
                {t.subtitle}
              </p>
            </Reveal>

            {/* 4 Indicator Cards (No Fabricated Metrics) */}
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {t.indicators.map((indicator, idx) => (
                <motion.div
                  key={indicator.id}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 18 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.08 * idx,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl border border-white/12 bg-forest-deep/55 p-6 transition-colors hover:border-gold/50"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-4xl font-semibold tracking-tight text-gold sm:text-5xl">
                      {indicator.placeholderValue}
                    </span>
                    <span className="rounded-full border border-gold/40 bg-forest/70 px-2.5 py-0.5 text-[0.7rem] font-medium uppercase tracking-wider text-gold">
                      {indicator.statusTag}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-ivory">
                    {indicator.label}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-sage">
                    {indicator.note}
                  </p>
                </motion.div>
              ))}
            </div>

            <Reveal delay={0.15} className="mt-6">
              <p className="text-xs leading-relaxed text-sage/85 italic">
                {t.dataNotice}
              </p>
            </Reveal>
          </div>

          {/* Right: Visual Cooperative Narrative */}
          <Reveal className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-gold/30 bg-forest-deep/60 shadow-xl">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src="/images/ouirgane-atlas.jpg"
                  alt={t.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-forest-deep/75 via-transparent to-transparent"
                />
              </div>

              <div className="p-7 sm:p-8">
                <h3 className="font-serif text-2xl font-medium leading-snug text-ivory">
                  {t.narrativeTitle}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-sage sm:text-base">
                  {t.narrativeBody}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
