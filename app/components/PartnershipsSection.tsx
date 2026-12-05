import {
  ArrowUpRight,
  Building2,
  Handshake,
  Leaf,
  Sprout,
  Store,
  TrendingUp,
} from "lucide-react";
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";

interface PartnershipsSectionProps {
  t: TranslationContent["partnerships"];
  onSelectInquiry: (subject: string) => void;
}

const PARTNER_ICONS = {
  producers: Sprout,
  cooperatives: Handshake,
  distributors: Store,
  institutions: Building2,
  environmental: Leaf,
  investors: TrendingUp,
} as const;

export function PartnershipsSection({
  t,
  onSelectInquiry,
}: PartnershipsSectionProps) {
  return (
    <section
      id="partnerships"
      className="bg-ivory py-24 sm:py-32 text-forest"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-3">
              <span className="h-px w-7 bg-gold" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-muted">
                {t.eyebrow}
              </span>
            </div>
            <h2
              className="font-serif font-medium leading-[1.12] text-forest"
              style={{ fontSize: "clamp(2rem, 1.4rem + 2.2vw, 3.25rem)" }}
            >
              {t.headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-earth/85">
              {t.subtitle}
            </p>
          </div>

          <a
            href="#contact"
            onClick={() => onSelectInquiry("partnership")}
            className="inline-flex min-h-12 shrink-0 items-center gap-2.5 self-start rounded-full bg-forest px-7 py-3 text-sm font-semibold tracking-wide text-ivory shadow-sm transition-colors duration-200 hover:bg-forest-deep lg:self-auto"
          >
            <span>{t.cta}</span>
            <ArrowUpRight className="h-4 w-4 text-gold rtl:-scale-x-100" aria-hidden="true" />
          </a>
        </Reveal>

        {/* Six Partner Profiles */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.profiles.map((profile, idx) => {
            const Icon =
              PARTNER_ICONS[profile.id as keyof typeof PARTNER_ICONS] ??
              Handshake;
            return (
              <Reveal key={profile.id} delay={0.05 * (idx % 3)}>
                <div className="group flex h-full items-start gap-4 rounded-2xl border border-beige bg-beige/30 p-6 transition-all duration-300 hover:border-gold/70 hover:bg-ivory hover:shadow-sm">
                  <div className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/50 bg-ivory text-forest transition-colors group-hover:bg-forest group-hover:text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-forest">
                      {profile.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-olive">
                      {profile.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
