import { Droplets, Recycle, Sprout, Sun } from "lucide-react";
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface SustainabilitySectionProps {
  t: TranslationContent["sustainability"];
}

const SUSTAINABILITY_ICONS = {
  water: Droplets,
  solar: Sun,
  compost: Recycle,
  biodiversity: Sprout,
} as const;

export function SustainabilitySection({ t }: SustainabilitySectionProps) {
  return (
    <section
      id="sustainability"
      className="bg-ivory py-24 sm:py-32 text-forest border-t border-beige/80"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-3">
            <span className="h-px w-7 bg-gold" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-muted">
              {t.eyebrow}
            </span>
            <span className="h-px w-7 bg-gold" aria-hidden="true" />
          </div>

          <h2
            className="font-serif font-medium leading-[1.12] text-forest"
            style={{ fontSize: "clamp(2rem, 1.4rem + 2.2vw, 3.25rem)" }}
          >
            {t.headline}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-earth/85 sm:text-lg">
            {t.subtitle}
          </p>
        </Reveal>

        {/* Horizontal 4-Commitment Editorial Grid */}
        <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-beige bg-beige sm:grid-cols-2 lg:grid-cols-4">
          {t.commitments.map((item, idx) => {
            const Icon =
              SUSTAINABILITY_ICONS[
                item.id as keyof typeof SUSTAINABILITY_ICONS
              ] ?? Sprout;
            return (
              <Reveal key={item.id} delay={0.07 * idx}>
                <div className="group flex h-full flex-col justify-between bg-ivory p-8 transition-colors duration-300 hover:bg-beige/30">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/50 bg-beige/45 text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-gold">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-serif text-sm font-semibold tracking-widest text-gold-muted">
                        0{idx + 1}
                      </span>
                    </div>

                    <h3 className="mt-7 font-serif text-2xl font-medium text-forest">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-olive">
                      {item.description}
                    </p>
                  </div>

                  <div
                    aria-hidden="true"
                    className="mt-8 h-px w-12 bg-gold/60 transition-all duration-300 group-hover:w-20"
                  />
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
