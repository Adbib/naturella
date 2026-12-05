import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface ActivitiesSectionProps {
  t: TranslationContent["activities"];
}

export function ActivitiesSection({ t }: ActivitiesSectionProps) {
  return (
    <section
      id="activities"
      className="bg-forest py-24 sm:py-32 text-ivory relative overflow-hidden"
    >
      {/* Subtle ambient top/bottom gold hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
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
          </div>

          <p className="max-w-md text-sm leading-relaxed text-sage sm:text-base">
            {t.subtitle}
          </p>
        </Reveal>

        {/* Eight Botanical Activity Cards */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.items.map((activity, idx) => (
            <Reveal key={activity.id} delay={0.04 * (idx % 4)}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-forest-deep/55 transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:bg-forest-deep/80">
                <div className="relative aspect-[4/3] overflow-hidden bg-forest-deep">
                  <img
                    src={activity.image}
                    alt={activity.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-forest-deep/75 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-3 start-4 font-serif text-lg font-medium tracking-widest text-gold">
                    {activity.number}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-xl font-semibold leading-snug text-ivory">
                    {activity.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-sage">
                    {activity.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
