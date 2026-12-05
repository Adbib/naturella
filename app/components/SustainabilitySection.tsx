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
      className="relative overflow-hidden bg-cedar py-24 text-ivory sm:py-32"
    >
      {/* Subtle Topographic Atlas Terrace Contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.06]"
        preserveAspectRatio="none"
      >
        <path
          d="M-40 160 C220 90, 420 260, 720 150 C960 65, 1080 180, 1260 110"
          stroke="#D3A65C"
          strokeWidth="1.5"
        />
        <path
          d="M-40 240 C240 170, 450 340, 740 230 C980 140, 1100 250, 1260 190"
          stroke="#D3A65C"
          strokeWidth="1.2"
        />
        <path
          d="M-40 340 C250 280, 480 430, 770 310 C1000 215, 1120 330, 1260 270"
          stroke="#FDFBF7"
          strokeWidth="1"
        />
        <path
          d="M-40 440 C260 390, 500 520, 790 400 C1010 310, 1140 420, 1260 370"
          stroke="#D3A65C"
          strokeWidth="1.2"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Asymmetric Intro */}
        <Reveal className="grid gap-8 border-b border-white/15 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              <span>04</span>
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

          <p className="text-base leading-relaxed text-sage lg:col-span-5 sm:text-lg">
            {t.subtitle}
          </p>
        </Reveal>

        {/* Architectural 2x2 Intersecting Hairline Sanctuary */}
        <div className="mt-4 grid divide-y divide-white/15 border-b border-white/15 md:grid-cols-2 md:divide-y-0">
          {t.commitments.map((item, idx) => {
            const Icon =
              SUSTAINABILITY_ICONS[
                item.id as keyof typeof SUSTAINABILITY_ICONS
              ] ?? Sprout;
            const isRightCol = idx % 2 === 1;
            const isBottomRow = idx >= 2;

            return (
              <Reveal
                key={item.id}
                delay={0.07 * idx}
                className={`group relative py-10 sm:p-10 lg:p-12 ${
                  isRightCol ? "md:border-s md:border-white/15" : "md:ps-0"
                } ${isBottomRow ? "md:border-t md:border-white/15" : ""}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className="font-serif text-5xl italic font-light leading-none text-gold/85 transition-transform duration-300 group-hover:translate-x-1 sm:text-6xl rtl:group-hover:-translate-x-1"
                    aria-hidden="true"
                  >
                    0{idx + 1}
                  </span>

                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-forest-deep/60 text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-forest-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                <h3 className="mt-8 font-serif text-2xl font-medium text-ivory sm:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-sage sm:text-base">
                  {item.description}
                </p>

                <div
                  aria-hidden="true"
                  className="mt-8 h-px w-10 bg-gold/60 transition-all duration-500 group-hover:w-24"
                />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
