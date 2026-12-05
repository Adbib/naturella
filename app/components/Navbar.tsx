import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Language, TranslationContent } from "../i18n/translations";
import { NaturellaLogoMark } from "./NaturellaLogo";

interface NavbarProps {
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  t: TranslationContent["nav"];
}

const LANGUAGES: { code: Language; label: string; nativeTitle: string }[] = [
  { code: "fr", label: "FR", nativeTitle: "Français" },
  { code: "ar", label: "AR", nativeTitle: "العربية" },
  { code: "en", label: "EN", nativeTitle: "English" },
];

export function Navbar({ lang, onChangeLanguage, t }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    { href: "#home", label: t.home },
    { href: "#about", label: t.about },
    { href: "#activities", label: t.activities },
    { href: "#products", label: t.products },
    { href: "#sustainability", label: t.sustainability },
    { href: "#contact", label: t.contact },
  ];

  const isLightHeader = scrolled || mobileOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        isLightHeader
          ? "bg-ivory/95 text-forest backdrop-blur-md border-b border-beige/90 shadow-sm"
          : "bg-gradient-to-b from-forest-deep/75 via-forest-deep/40 to-transparent text-ivory"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-10">
        {/* Left: Botanical Logo & Wordmark */}
        <a
          href="#home"
          className="group flex shrink-0 items-center gap-3 rounded-lg py-1"
        >
          <NaturellaLogoMark
            variant={isLightHeader ? "dark" : "light"}
            size={40}
            className="transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl font-semibold tracking-wide sm:text-2xl">
              Naturella
            </span>
            <span
              lang="ar"
              className={`text-[0.7rem] font-medium tracking-wider ${
                isLightHeader ? "text-gold-muted" : "text-gold"
              }`}
            >
              ناتوريلا
            </span>
          </div>
        </a>

        {/* Center: Primary Navigation */}
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={`inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
                    isLightHeader
                      ? "text-forest/85 hover:bg-beige/60 hover:text-forest"
                      : "text-ivory/90 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right: Language Switcher + Primary CTA */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div
            role="group"
            aria-label={t.languageLabel}
            className={`inline-flex items-center rounded-full p-0.5 text-xs font-semibold border transition-colors ${
              isLightHeader
                ? "border-beige bg-beige/50 text-forest"
                : "border-white/25 bg-forest-deep/45 text-ivory"
            }`}
          >
            {LANGUAGES.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLanguage(item.code)}
                  aria-pressed={active}
                  title={item.nativeTitle}
                  className={`min-h-9 min-w-9 rounded-full px-2.5 transition-colors cursor-pointer ${
                    active
                      ? isLightHeader
                        ? "bg-forest text-ivory"
                        : "bg-gold text-forest-deep"
                      : isLightHeader
                        ? "text-forest/75 hover:text-forest"
                        : "text-ivory/80 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <a
            href="#contact"
            className={`hidden sm:inline-flex min-h-11 items-center rounded-full px-5 text-sm font-medium transition-all duration-200 whitespace-nowrap ${
              isLightHeader
                ? "bg-forest text-ivory hover:bg-forest-deep shadow-sm"
                : "border border-gold/80 bg-forest/70 text-ivory hover:bg-gold hover:text-forest-deep"
            }`}
          >
            {t.getInTouch}
          </a>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? t.closeMenu : t.menuLabel}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border lg:hidden transition-colors cursor-pointer ${
              isLightHeader
                ? "border-beige bg-beige/40 text-forest hover:bg-beige"
                : "border-white/25 bg-forest-deep/50 text-ivory hover:bg-white/15"
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-beige bg-ivory px-5 py-5 text-forest shadow-lg lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-12 items-center rounded-xl px-4 text-base font-medium text-forest transition-colors hover:bg-beige/60"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-beige pt-4">
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-forest px-6 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
            >
              {t.getInTouch}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
