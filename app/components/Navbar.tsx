import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !toolsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setToolsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, toolsOpen]);

  useEffect(() => {
    if (!toolsOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [toolsOpen]);

  useEffect(() => {
    setToolsOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";
  const hashHref = (hash: string) => (isHome ? hash : `/${hash}`);

  const mainNavItems: Array<{ href: string; label: string }> = [
    { href: hashHref("#home"), label: t.home },
    { href: hashHref("#about"), label: t.about },
    { href: hashHref("#activities"), label: t.activities },
    { href: hashHref("#products"), label: t.products },
    { href: hashHref("#sustainability"), label: t.sustainability },
  ];

  const toolNavItems: Array<{ href: string; label: string }> = [
    { href: "/diagnostic", label: t.diagnostic },
    { href: "/assistant", label: t.assistant },
    { href: "/weather", label: t.weather },
    { href: "/calendar", label: t.calendar },
  ];

  const isToolActive = toolNavItems.some((item) => pathname === item.href);
  const isFarmActive = pathname === "/farm";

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
            {mainNavItems.map((item) => {
              const linkClassName = `relative inline-flex min-h-11 items-center px-3.5 text-[0.84rem] font-medium tracking-[0.04em] whitespace-nowrap transition-colors duration-200 after:absolute after:inset-x-3.5 after:bottom-2.5 after:h-px after:origin-start after:bg-gold after:transition-transform after:duration-300 after:scale-x-0 hover:after:scale-x-100 ${isLightHeader
                  ? "text-forest/85 hover:text-forest"
                  : "text-ivory/90 hover:text-white"
                }`;
              return (
                <li key={item.href}>
                  <a href={item.href} className={linkClassName}>
                    {item.label}
                  </a>
                </li>
              );
            })}

            {/* Tools Dropdown */}
            <li ref={toolsRef} className="relative">
              <button
                type="button"
                onClick={() => setToolsOpen((prev) => !prev)}
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                className={`relative inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-3.5 text-[0.84rem] font-medium tracking-[0.04em] whitespace-nowrap transition-colors duration-200 after:absolute after:inset-x-3.5 after:bottom-2.5 after:h-px after:origin-start after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 ${isToolActive || toolsOpen ? "after:scale-x-100" : "after:scale-x-0"
                  } ${isLightHeader
                    ? "text-forest/85 hover:text-forest"
                    : "text-ivory/90 hover:text-white"
                  }`}
              >
                <span>{t.tools}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${toolsOpen ? "rotate-180" : ""
                    }`}
                  aria-hidden="true"
                />
              </button>

              {toolsOpen && (
                <ul
                  role="menu"
                  className="absolute start-0 top-full mt-2 min-w-52 rounded-2xl border border-beige bg-ivory/98 p-2 text-forest shadow-[0_14px_38px_-12px_rgba(16,64,39,0.22)] backdrop-blur-md"
                >
                  {toolNavItems.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <li key={item.href} role="none">
                        <Link
                          to={item.href}
                          role="menuitem"
                          aria-current={active ? "page" : undefined}
                          onClick={() => setToolsOpen(false)}
                          className={`flex min-h-10 items-center rounded-xl px-3.5 text-[0.84rem] font-medium transition-colors ${active
                              ? "bg-forest text-ivory"
                              : "text-forest/85 hover:bg-parchment hover:text-forest"
                            }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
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

          <Link
            to="/farm"
            aria-current={isFarmActive ? "page" : undefined}
            className={`hidden min-h-11 items-center rounded-full border px-4 text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap transition-all duration-200 sm:inline-flex ${isLightHeader
                ? isFarmActive
                  ? "border-forest bg-parchment text-forest"
                  : "border-forest/25 bg-transparent text-forest hover:border-forest hover:bg-parchment"
                : isFarmActive
                  ? "border-gold bg-gold/20 text-ivory"
                  : "border-white/30 bg-forest-deep/35 text-ivory hover:border-gold hover:bg-forest-deep/60"
              }`}
          >
            {t.farm}
          </Link>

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
            {mainNavItems.map((item, idx) => (
              <li key={item.href}>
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
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-beige/70 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest/60">
              {t.tools}
            </p>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {toolNavItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium transition-colors ${active
                          ? "bg-forest text-ivory"
                          : "bg-parchment/70 text-forest hover:bg-parchment"
                        }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 pt-2">
            <Link
              to="/farm"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-12 w-full items-center justify-center rounded-full border border-forest/25 bg-transparent px-6 text-sm font-semibold tracking-wide text-forest transition-colors hover:border-forest hover:bg-parchment"
            >
              {t.farm}
            </Link>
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
