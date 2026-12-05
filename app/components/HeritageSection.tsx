import { ArrowUpRight } from "lucide-react";
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface HeritageSectionProps {
  t: TranslationContent["heritage"];
  onSelectInquiry: (subject: string) => void;
}

export function HeritageSection({ t, onSelectInquiry }: HeritageSectionProps) {
  return (
    <section
      id="heritage"
      className="relative isolate flex min-h-[78dvh] flex-col justify-end overflow-hidden bg-forest-deep py-24 text-ivory sm:py-32"
    >
      {/* Panoramic Moroccan Atlas Village Photography with subtle scroll drift */}
      <img
        src="/images/heritage-atlas.jpg"
        alt={t.imageAlt}
        width={1920}
        height={1276}
        loading="lazy"
        className="scroll-parallax-media absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />

      {/* Atmospheric Dusk Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(to top var(--in-oklab), rgba(9,38,23,0.94) 0%, rgba(9,38,23,0.62) 52%, rgba(9,38,23,0.38) 100%)",
        }}
      />

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <div className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              <span>06</span>
              <span className="h-px w-8 bg-gold" aria-hidden="true" />
              <span>{t.eyebrow}</span>
            </div>

            <h2
              className="font-serif font-medium leading-[1.06] text-ivory"
              style={{ fontSize: "clamp(2.2rem, 1.55rem + 2.4vw, 4rem)" }}
            >
              {t.headline}
            </h2>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/90 sm:text-lg">
              {t.description}
            </p>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-4 lg:flex lg:justify-end">
            <a
              href="#contact"
              onClick={() => onSelectInquiry("tourism")}
              className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-gold px-7 py-3 text-sm font-semibold tracking-wide text-forest-deep shadow-lg transition-all duration-200 hover:bg-ivory hover:text-forest"
            >
              <span>{t.cta}</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100"
                aria-hidden="true"
              />
            </a>
          </Reveal>
        </div>

        {/* Engraved Terroir Highlights Bar */}
        <Reveal delay={0.14} className="mt-14 border-t border-ivory/20 pt-6">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {t.highlights.map((item, idx) => (
              <li
                key={item}
                className="flex items-baseline gap-2.5 text-sm font-medium tracking-wide text-ivory/90"
              >
                <span className="font-serif text-sm italic text-gold">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
