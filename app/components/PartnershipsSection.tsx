import { ArrowUpRight } from "lucide-react";
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface PartnershipsSectionProps {
  t: TranslationContent["partnerships"];
  onSelectInquiry: (subject: string) => void;
}

export function PartnershipsSection({
  t,
  onSelectInquiry,
}: PartnershipsSectionProps) {
  return (
    <section
      id="partnerships"
      className="naturella-paper border-t border-beige bg-parchment py-24 text-ink sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Editorial Invitation */}
          <Reveal className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
              <span>07</span>
              <span className="h-px w-8 bg-gold" aria-hidden="true" />
              <span>{t.eyebrow}</span>
            </div>

            <h2
              className="font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.05rem, 1.45rem + 2.1vw, 3.4rem)" }}
            >
              {t.headline}
            </h2>

            <p className="mt-5 text-base leading-relaxed text-earth sm:text-lg">
              {t.subtitle}
            </p>

            <div className="mt-9">
              <a
                href="#contact"
                onClick={() => onSelectInquiry("partnership")}
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-forest px-7 py-3 text-sm font-semibold tracking-wide text-ivory shadow-sm transition-colors duration-200 hover:bg-forest-deep"
              >
                <span>{t.cta}</span>
                <ArrowUpRight
                  className="h-4 w-4 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>

          {/* Right Ruled Alliance Directory */}
          <div className="lg:col-span-7">
            <ul className="divide-y divide-beige border-t border-b border-beige">
              {t.profiles.map((profile, idx) => (
                <li key={profile.id}>
                  <Reveal delay={0.04 * idx}>
                    <a
                      href="#contact"
                      onClick={() => onSelectInquiry("partnership")}
                      className="group flex items-start justify-between gap-5 py-6 transition-colors duration-200 hover:bg-ivory/70 sm:px-5 sm:py-7"
                    >
                      <div className="flex items-baseline gap-5 sm:gap-7">
                        <span className="font-serif text-xl italic font-medium text-gold-muted transition-colors group-hover:text-forest">
                          0{idx + 1}
                        </span>
                        <div>
                          <h3 className="font-serif text-xl font-semibold text-forest sm:text-2xl">
                            {profile.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-olive sm:text-[0.94rem]">
                            {profile.description}
                          </p>
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-beige bg-ivory text-forest transition-all duration-200 group-hover:border-forest group-hover:bg-forest group-hover:text-gold"
                      >
                        <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                      </span>
                    </a>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
