import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import type { Language, TranslationContent } from "../i18n/translations";
import { NaturellaLogoMark } from "./NaturellaLogo";

interface NavbarProps {
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  t: TranslationContent["nav"];
  forceLight?: boolean;
}

const LANGUAGES: { code: Language; label: string; nativeTitle: string }[] = [
  { code: "ar", label: "AR", nativeTitle: "العربية" },
  { code: "fr", label: "FR", nativeTitle: "Français" },
  { code: "en", label: "EN", nativeTitle: "English" },
];

export function Navbar({
  lang,
  onChangeLanguage,
  t,
  forceLight = false,
}: NavbarProps) {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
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

  const isHome = pathname === "/";
  const hashHref = (hash: string) => (isHome ? hash : `/${hash}`);

  const navItems: Array<{ href: string; label: string; isRoute?: boolean }> = [
    { href: hashHref("#home"), label: t.home },
    { href: hashHref("#about"), label: t.about },
    { href: hashHref("#activities"), label: t.activities },
    { href: hashHref("#products"), label: t.products },
    { href: hashHref("#sustainability"), label: t.sustainability },
    { href: "/diagnostic", label: t.diagnostic, isRoute: true },
    { href: hashHref("#contact"), label: t.contact },
  ];

  const isLightHeader = forceLight || scrolled || mobileOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${isLightHeader
        ? "border-b border-beige bg-ivory/95 text-forest shadow-[0_6px_28px_-14px_rgba(16,64,39,0.18)] backdrop-blur-md"
        : "border-b border-white/10 bg-forest-deep/25 text-ivory backdrop-blur-[2px]"
        }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-10">
        {/* Brand Emblem & Bilingual Wordmark */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-3 rounded-lg py-1"
        >
          <NaturellaLogoMark
            variant={isLightHeader ? "dark" : "light"}
            size={58}
            className="transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl font-semibold tracking-wide sm:text-[1.4rem]">
              Naturella
            </span>
            <span
              lang="ar"
              className={`arabic-brand-mark mt-0.5 text-xl leading-none! ${isLightHeader ? "text-gold-muted" : "text-gold"
                }`}
            >
              ناتوريلا
            </span>
          </div>
        </Link>

        {/* Editorial Inline Navigation */}
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const isActiveRoute = item.isRoute && pathname === item.href;
              const linkClassName = `relative inline-flex min-h-11 items-center px-3.5 text-[0.84rem] font-medium tracking-[0.04em] whitespace-nowrap transition-colors duration-200 after:absolute after:inset-x-3.5 after:bottom-2.5 after:h-px after:origin-start after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 ${
                isActiveRoute ? "after:scale-x-100" : "after:scale-x-0"
              } ${
                isLightHeader
                  ? "text-forest/85 hover:text-forest"
                  : "text-ivory/90 hover:text-white"
              }`;
              return (
                <li key={item.href}>
                  {item.isRoute ? (
                    <Link
                      to={item.href}
                      aria-current={isActiveRoute ? "page" : undefined}
                      className={linkClassName}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a href={item.href} className={linkClassName}>
                      {item.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right: Language Switcher & Correspondence CTA */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div
            role="group"
            aria-label={t.languageLabel}
            className={`inline-flex items-center rounded-full border p-0.5 text-xs font-semibold transition-colors ${isLightHeader
              ? "border-beige bg-parchment text-forest"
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
                  className={`min-h-9 min-w-9 cursor-pointer rounded-full px-2.5 transition-colors ${active
                    ? isLightHeader
                      ? "bg-forest text-ivory"
                      : "bg-gold text-forest-deep"
                    : isLightHeader
                      ? "text-forest/75 hover:text-forest"
                      : "text-ivory/85 hover:text-white"
                    }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <a
            href={hashHref("#contact")}
            className={`hidden min-h-11 items-center rounded-full px-5 text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap transition-all duration-200 sm:inline-flex ${isLightHeader
              ? "bg-forest text-ivory shadow-xs hover:bg-forest-deep"
              : "border border-gold/80 bg-forest-deep/50 text-ivory hover:bg-gold hover:text-forest-deep"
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
            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border transition-colors lg:hidden ${isLightHeader
              ? "border-beige bg-parchment text-forest hover:bg-beige"
              : "border-white/25 bg-forest-deep/55 text-ivory hover:bg-white/15"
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

      {/* Mobile Editorial Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-beige bg-ivory px-5 py-6 text-forest shadow-xl lg:hidden"
        >
          <ul className="divide-y divide-beige/70">
            {navItems.map((item, idx) => (
              <li key={item.href}>
                {item.isRoute ? (
                  <Link
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-12 items-center justify-between py-2.5 text-base font-medium text-forest transition-colors hover:text-gold-muted"
                  >
                    <span>{item.label}</span>
                    <span className="font-serif text-sm italic text-gold-muted">
                      0{idx + 1}
                    </span>
                  </Link>
                ) : (
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-12 items-center justify-between py-2.5 text-base font-medium text-forest transition-colors hover:text-gold-muted"
                  >
                    <span>{item.label}</span>
                    <span className="font-serif text-sm italic text-gold-muted">
                      0{idx + 1}
                    </span>
                  </a>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-5 pt-2">
            <a
              href={hashHref("#contact")}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-forest px-6 text-sm font-semibold tracking-wide text-ivory transition-colors hover:bg-forest-deep"
            >
              {t.getInTouch}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
