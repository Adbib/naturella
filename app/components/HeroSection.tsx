import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { TranslationContent } from "../i18n/translations";

interface HeroSectionProps {
  t: TranslationContent["hero"];
}

export function HeroSection({ t }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative flex min-h-[100dvh] items-end overflow-hidden bg-forest-deep pb-16 pt-28 sm:items-center sm:pb-20 sm:pt-32"
    >
      {/* Full-bleed LCP Hero Photography */}
      <img
        src="/images/hero-orchard.jpg"
        alt={t.imageAlt}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Subtle Forest Green Editorial Gradient Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest/55 to-forest-deep/45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-forest-deep/75 via-forest/25 to-transparent rtl:bg-gradient-to-l"
      />

      {/* Editorial Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          {/* Small botanical eyebrow */}
          <div className="mb-5 inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-sm">
              {t.eyebrow}
            </span>
          </div>

          {/* Main H1 Headline */}
          <h1
            className="font-serif font-medium leading-[1.08] tracking-tight text-ivory"
            style={{ fontSize: "clamp(2.4rem, 1.5rem + 3.6vw, 4.75rem)" }}
          >
            {t.headline}
          </h1>

          {/* Supporting Narrative */}
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/90 sm:text-lg sm:leading-relaxed">
            {t.subtitle}
          </p>

          {/* Dual Editorial CTAs */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#about"
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-gold px-7 py-3 text-sm font-semibold tracking-wide text-forest-deep shadow-lg transition-all duration-200 hover:bg-ivory hover:text-forest"
            >
              <span>{t.primaryCta}</span>
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </a>

            <a
              href="#products"
              className="inline-flex min-h-12 items-center rounded-full border border-ivory/45 bg-forest-deep/35 px-7 py-3 text-sm font-semibold tracking-wide text-ivory backdrop-blur-sm transition-colors duration-200 hover:border-gold hover:bg-forest/70"
            >
              {t.secondaryCta}
            </a>
          </div>
        </motion.div>
      </div>

      {/* Subtle Scroll Indicator */}
      <a
        href="#about"
        aria-label={t.scrollHint}
        className="absolute bottom-6 start-1/2 z-10 flex -translate-x-1/2 rtl:translate-x-1/2 flex-col items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-ivory/80 transition-colors hover:text-gold"
      >
        <span>{t.scrollHint}</span>
        <span className="flex h-9 w-5 items-start justify-center rounded-full border border-gold/60 p-1">
          <span className="animate-scroll-line h-3 w-0.5 rounded-full bg-gold" />
        </span>
        <ArrowDown className="sr-only" aria-hidden="true" />
      </a>
    </section>
  );
}
