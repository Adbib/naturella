import { Award, Sprout, Users } from "lucide-react";
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface AboutSectionProps {
  t: TranslationContent["about"];
}

const PILLAR_ICONS = {
  authenticity: Award,
  sustainability: Sprout,
  community: Users,
} as const;

export function AboutSection({ t }: AboutSectionProps) {
  return (
    <section id="about" className="bg-ivory py-24 sm:py-32 text-forest">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Asymmetric Photography Composition */}
          <Reveal className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-beige bg-beige/40 shadow-sm">
              <img
                src="/images/impact-community.jpg"
                alt={t.imageAltPrimary}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            {/* Secondary inset orchard frame */}
            <div className="mt-4 overflow-hidden rounded-2xl border border-gold/45 bg-ivory p-2 shadow-md sm:absolute sm:-bottom-10 sm:end-6 sm:mt-0 sm:w-64 lg:-end-6">
              <div className="overflow-hidden rounded-xl">
                <img
                  src="/images/act-orchards.jpg"
                  alt={t.imageAltSecondary}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <p className="px-2 pt-2 pb-1 text-xs font-medium text-olive">
                {t.caption}
              </p>
            </div>
          </Reveal>

          {/* Editorial Copy & Three Pillars */}
          <div className="lg:col-span-6 lg:ps-4">
            <Reveal>
              <div className="mb-4 inline-flex items-center gap-3">
                <span className="h-px w-7 bg-gold" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-muted">
                  {t.eyebrow}
                </span>
              </div>

              <h2
                className="font-serif font-medium leading-[1.15] text-forest"
                style={{ fontSize: "clamp(2rem, 1.4rem + 2.2vw, 3.25rem)" }}
              >
                {t.headline}
              </h2>

              <p className="mt-6 text-lg font-medium leading-relaxed text-forest/90">
                {t.lead}
              </p>
              <p className="mt-4 text-base leading-relaxed text-earth/85">
                {t.body}
              </p>
            </Reveal>

            {/* Three Pillars */}
            <div className="mt-10 grid gap-5 border-t border-beige pt-8 sm:grid-cols-3">
              {t.pillars.map((pillar, index) => {
                const Icon =
                  PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] ?? Sprout;
                return (
                  <Reveal key={pillar.id} delay={0.08 * (index + 1)}>
                    <div className="group flex flex-col gap-2.5">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-beige/40 text-forest transition-colors group-hover:bg-forest group-hover:text-gold">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-forest">
                        {pillar.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-olive">
                        {pillar.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
