import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Camera } from "lucide-react";
import { Link } from "react-router";
import type { TranslationContent } from "../i18n/translations";
import { NaturellaLogoMark } from "./NaturellaLogo";

interface HeroSectionProps {
  t: TranslationContent["hero"];
}

export function HeroSection({ t }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative flex min-h-[100dvh] flex-col justify-end overflow-hidden bg-forest-deep pt-28 pb-10 sm:pt-36 sm:pb-14"
    >
      {/* Full-bleed LCP Hero Photography */}
      <img
        src="/images/hero-orchard.jpg"
        alt={t.imageAlt}
        width={1376}
        height={768}
        fetchPriority="high"
        loading="eager"
        decoding="async"
        className="scroll-parallax-media absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Sculpted atmospheric dawn-to-forest scrims preserving the sunlit right-hand path */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top var(--in-oklab), rgba(9,38,23,0.92) 0%, rgba(16,64,39,0.52) 48%, rgba(9,38,23,0.42) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rtl:-scale-x-100"
        style={{
          background:
            "linear-gradient(to right var(--in-oklab), rgba(9,38,23,0.82) 0%, rgba(9,38,23,0.34) 55%, transparent 100%)",
        }}
      />

      {/* Foreground Editorial Composition */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Delicate Folio Rule */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-7 flex items-center gap-4 border-b border-ivory/20 pb-4"
        >
          <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            {t.eyebrow}
          </span>
          <span
            aria-hidden="true"
            className="ms-auto hidden font-serif text-sm italic text-ivory/80 sm:inline"
          >
            Naturella •{" "}
            <span lang="ar" className="arabic-brand-mark text-sm font-semibold text-gold">
              ناتوريلا
            </span>
          </span>
        </motion.div>

        <div className="grid items-end gap-10 lg:grid-cols-12">
          {/* Primary Poetic Headline & CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8"
          >
            <h1
              className="font-serif font-medium leading-[1.03] tracking-tight text-ivory"
              style={{ fontSize: "clamp(2.55rem, 1.85rem + 2.85vw, 4.9rem)" }}
            >
              {t.headline}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/90 sm:text-lg sm:leading-relaxed">
              {t.subtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#about"
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-gold px-7 py-3 text-sm font-semibold tracking-wide text-forest-deep shadow-lg transition-all duration-300 hover:bg-ivory hover:text-forest"
              >
                <span>{t.primaryCta}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#products"
                className="inline-flex min-h-12 items-center rounded-full border border-ivory/45 bg-forest-deep/35 px-7 py-3 text-sm font-semibold tracking-wide text-ivory backdrop-blur-xs transition-colors duration-200 hover:border-gold hover:bg-forest-deep/70"
              >
                {t.secondaryCta}
              </a>

              <Link
                to="/diagnostic"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-gold/70 bg-forest/80 px-6 py-3 text-sm font-semibold tracking-wide text-ivory backdrop-blur-xs transition-colors duration-200 hover:bg-gold hover:text-forest-deep"
              >
                <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.diagnosticCta}</span>
              </Link>
            </div>
          </motion.div>

          {/* Right: Botanical Seal & Architectural Scroll Anchor */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.25 }}
            className="flex items-end justify-between gap-4 border-t border-ivory/15 pt-6 lg:col-span-4 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0"
          >
            {/* Tactile Botanical Crest */}
            <div className="flex items-center gap-4 rounded-2xl border border-ivory/20 bg-forest-deep/45 px-5 py-4 backdrop-blur-md">
              <NaturellaLogoMark variant="light" size={34} />
              <div className="border-s border-ivory/20 ps-4">
                <p
                  lang="ar"
                  className="arabic-brand-mark text-lg font-semibold leading-tight text-gold"
                >
                  ناتوريلا
                </p>
                <p className="mt-0.5 text-[0.7rem] uppercase tracking-[0.2em] text-ivory/80">
                  Atlas • Terroir
                </p>
              </div>
            </div>

            {/* Subtle Vertical Scroll Thread */}
            <a
              href="#about"
              aria-label={t.scrollHint}
              className="group inline-flex items-center gap-3 py-2 text-xs font-medium uppercase tracking-[0.22em] text-ivory/80 transition-colors hover:text-gold"
            >
              <span>{t.scrollHint}</span>
              <span className="relative flex h-11 w-px justify-center overflow-hidden bg-ivory/25">
                <span className="animate-scroll-line h-6 w-px bg-gold" />
              </span>
              <ArrowDown className="sr-only" aria-hidden="true" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
