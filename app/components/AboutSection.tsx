import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface AboutSectionProps {
  t: TranslationContent["about"];
}

const ROMAN_NUMERALS = ["I", "II", "III"] as const;

export function AboutSection({ t }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="naturella-paper bg-ivory py-24 text-ink sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Top Asymmetric Editorial Spread */}
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left: Cooperative Manifesto */}
          <div className="lg:col-span-6">
            <Reveal>
              <div className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
                <span>01</span>
                <span className="h-px w-8 bg-gold" aria-hidden="true" />
                <span>{t.eyebrow}</span>
              </div>

              <h2
                className="font-serif font-medium leading-[1.08] text-forest"
                style={{ fontSize: "clamp(2.05rem, 1.45rem + 2.1vw, 3.4rem)" }}
              >
                {t.headline}
              </h2>

              <p className="mt-8 border-s-2 border-gold ps-5 font-serif text-xl font-medium leading-snug text-forest sm:text-2xl">
                {t.lead}
              </p>

              <p className="mt-6 text-base leading-relaxed text-earth sm:text-[1.05rem]">
                {t.body}
              </p>
            </Reveal>
          </div>

          {/* Right: Layered Archival Atlas Diptych */}
          <Reveal delay={0.1} className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:ms-auto lg:me-0">
              {/* Primary Kasbah-Arched Valley Window */}
              <div className="arch-frame overflow-hidden border border-beige bg-parchment p-2.5 shadow-[0_24px_60px_-24px_rgba(16,64,39,0.22)]">
                <div className="arch-frame overflow-hidden">
                  <img
                    src="/images/ouirgane-atlas.jpg"
                    alt={t.imageAltPrimary}
                    width={1920}
                    height={1280}
                    loading="lazy"
                    className="scroll-parallax-media aspect-[4/4.6] w-full object-cover object-center"
                  />
                </div>
              </div>

              {/* Overlapping Matted Botanical Plate */}
              <figure className="mt-5 rounded-xl border border-gold/55 bg-parchment p-2.5 shadow-xl sm:absolute sm:-bottom-8 sm:-start-10 sm:mt-0 sm:w-64">
                <div className="overflow-hidden rounded-lg">
                  <img
                    src="/images/act-orchards.jpg"
                    alt={t.imageAltSecondary}
                    width={1200}
                    height={896}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <figcaption className="px-1.5 pt-2.5 pb-1 font-serif text-sm italic text-earth">
                  {t.caption}
                </figcaption>
              </figure>
            </div>
          </Reveal>
        </div>

        {/* Bottom: Editorial Founding Triptych (Hairline Ruled) */}
        <div className="mt-24 border-t border-b border-beige sm:mt-28">
          <div className="grid divide-y divide-beige sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {t.pillars.map((pillar, index) => (
              <Reveal
                key={pillar.id}
                delay={0.07 * index}
                className="group py-8 sm:px-8 sm:py-10 sm:first:ps-0 sm:last:pe-0"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-serif text-3xl italic font-medium text-gold-muted transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                    {ROMAN_NUMERALS[index] ?? `0${index + 1}`}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-gold/70 transition-transform duration-300 group-hover:scale-150"
                  />
                </div>

                <h3 className="mt-5 font-serif text-2xl font-semibold text-forest">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-olive sm:text-[0.94rem]">
                  {pillar.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
