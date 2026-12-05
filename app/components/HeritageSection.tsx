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
      className="relative isolate overflow-hidden bg-forest-deep py-28 sm:py-36 text-ivory"
    >
      {/* Immersive Moroccan Atlas Village Photography */}
      <img
        src="/images/heritage-atlas.jpg"
        alt={t.imageAlt}
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep/90 via-forest-deep/65 to-forest-deep/55"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              {t.eyebrow}
            </span>
          </div>

          <h2
            className="font-serif font-medium leading-[1.1] text-ivory"
            style={{ fontSize: "clamp(2.2rem, 1.5rem + 2.6vw, 3.75rem)" }}
          >
            {t.headline}
          </h2>

          <p className="mt-6 text-base leading-relaxed text-ivory/90 sm:text-lg">
            {t.description}
          </p>

          {/* Subtle Region Highlights */}
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {t.highlights.map((item) => (
              <li
                key={item}
                className="rounded-full border border-gold/55 bg-forest-deep/60 px-4 py-1.5 text-xs font-medium tracking-wide text-ivory backdrop-blur-xs"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <a
              href="#contact"
              onClick={() => onSelectInquiry("tourism")}
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-gold px-7 py-3 text-sm font-semibold tracking-wide text-forest-deep shadow-lg transition-colors duration-200 hover:bg-ivory hover:text-forest"
            >
              <span>{t.cta}</span>
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
