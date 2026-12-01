"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { useUi } from "@/context/UiContext";
import type { Lang } from "@/data/types";

function detectLang(pathname: string): Lang {
  return pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
}

const KNOWN_EN_PATHS = new Set([
  "/",
  "/work",
  "/work/careercode",
  "/work/obatin",
  "/work/warehouse-track",
  "/work/pelita-bahagia",
  "/motionlab",
  "/record",
  "/about",
]);

export function swapLocalePath(pathname: string, target: Lang): string {
  const clean =
    pathname === "/id"
      ? "/"
      : pathname.startsWith("/id/")
        ? pathname.slice(3) || "/"
        : pathname || "/";
  if (!KNOWN_EN_PATHS.has(clean)) {
    return target === "en" ? "/" : "/id";
  }
  if (target === "en") return clean;
  return clean === "/" ? "/id" : `/id${clean}`;
}

export function Header() {
  const pathname = usePathname() || "/";
  const lang = detectLang(pathname);
  const dict = getDictionary(lang);
  const { theme, toggleTheme, setCmdkOpen } = useUi();

  const [away, setAway] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [blobStyle, setBlobStyle] = useState<{
    x: number;
    w: number;
    show: boolean;
  }>({ x: 0, w: 0, show: false });

  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const clockRef = useRef<HTMLSpanElement>(null);
  const fpsRef = useRef<HTMLSpanElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const cleanPath =
    pathname === "/id"
      ? "/"
      : pathname.startsWith("/id/")
        ? pathname.slice(3) || "/"
        : pathname || "/";

  const activeKey =
    cleanPath === "/"
      ? "home"
      : cleanPath.startsWith("/work")
        ? "work"
        : cleanPath.startsWith("/motionlab")
          ? "motionlab"
          : cleanPath.startsWith("/record")
            ? "record"
            : cleanPath.startsWith("/about")
              ? "about"
              : "home";

  const activeRouteBadge = (() => {
    if (cleanPath === "/") return dict.nav.home;
    if (cleanPath === "/work/careercode") return `${dict.nav.work} :: CareerCode`;
    if (cleanPath === "/work/obatin") return `${dict.nav.work} :: ObatIn`;
    if (cleanPath === "/work/warehouse-track")
      return `${dict.nav.work} :: WMS`;
    if (cleanPath === "/work/pelita-bahagia")
      return `${dict.nav.work} :: Pelita`;
    if (cleanPath.startsWith("/work")) return dict.nav.work;
    if (cleanPath.startsWith("/motionlab")) return dict.nav.motionlab;
    if (cleanPath.startsWith("/record")) return dict.nav.ledger;
    if (cleanPath.startsWith("/about")) return dict.nav.about;
    return dict.nav.home;
  })();

  const navItems = [
    { key: "home", label: dict.nav.home, href: prefixPath(lang, "/") },
    { key: "work", label: dict.nav.work, href: prefixPath(lang, "/work") },
    {
      key: "motionlab",
      label: dict.nav.motionlab,
      href: prefixPath(lang, "/motionlab"),
    },
    { key: "record", label: dict.nav.ledger, href: prefixPath(lang, "/record") },
    { key: "about", label: dict.nav.about, href: prefixPath(lang, "/about") },
  ];

  const targetKey = hoveredKey ?? activeKey;

  useLayoutEffect(() => {
    const navEl = navRef.current;
    const targetEl = linkRefs.current[targetKey];
    if (!navEl || !targetEl) {
      setBlobStyle((s) => ({ ...s, show: false }));
      return;
    }
    const nr = navEl.getBoundingClientRect();
    const tr = targetEl.getBoundingClientRect();
    setBlobStyle({
      x: tr.left - nr.left,
      w: tr.width,
      show: tr.width > 0,
    });
  }, [targetKey, lang, pathname]);

  useEffect(() => {
    let anchorY = window.scrollY;
    let isAwayLocal = false;
    let isScrolledLocal = window.scrollY > 36;
    setScrolled(isScrolledLocal);

    const tickScroll = () => {
      const y = window.scrollY;
      const nextScrolled = y > 36;
      if (nextScrolled !== isScrolledLocal) {
        isScrolledLocal = nextScrolled;
        setScrolled(nextScrolled);
      }

      if (y <= 56) {
        anchorY = y;
        if (isAwayLocal) {
          isAwayLocal = false;
          setAway(false);
        }
      } else if (!isAwayLocal) {
        if (y < anchorY) anchorY = y;
        if (y > anchorY + 16 && y > 92) {
          isAwayLocal = true;
          anchorY = y;
          setAway(true);
        }
      } else {
        if (y > anchorY) anchorY = y;
        if (y < anchorY - 120) {
          isAwayLocal = false;
          anchorY = y;
          setAway(false);
        }
      }
    };

    gsap.ticker.add(tickScroll);
    return () => {
      gsap.ticker.remove(tickScroll);
    };
  }, []);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const updateClock = () => {
      if (clockRef.current) {
        clockRef.current.textContent = `${fmt.format(new Date())} WIB`;
      }
    };
    updateClock();

    let frames = 0;
    let lastSec = performance.now();
    const tick = () => {
      frames++;
      const now = performance.now();
      if (now - lastSec >= 1000) {
        const fps = Math.min(120, Math.round((frames * 1000) / (now - lastSec)));
        if (fpsRef.current) fpsRef.current.textContent = String(fps);
        updateClock();
        frames = 0;
        lastSec = now;
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdkOpen(true);
      } else if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, setCmdkOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setAway(false);
    setHoveredKey(null);
  }, [pathname]);

  useEffect(() => {
    const onPop = () => {
      setHoveredKey(null);
      setMenuOpen(false);
      setAway(window.scrollY > 92);
      setScrolled(window.scrollY > 36);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const firstLink = overlayRef.current?.querySelector<HTMLElement>("a, button");
    firstLink?.focus();
  }, [menuOpen]);

  const switchHref = swapLocalePath(pathname, lang === "en" ? "id" : "en");

  return (
    <>
      <a className="skip-link" href="#main">
        {dict.nav.skip}
      </a>

      <header
        className={`site-header ${scrolled ? "is-scrolled" : ""} ${
          away && !menuOpen ? "is-away" : ""
        }`}
      >
        <div className="hud-strip" aria-label="System telemetry">
          <span className="hud-chip">
            <span className="hud-k">{dict.hud.city}::</span>
            <span ref={clockRef} className="hud-v">
              --:--:-- WIB
            </span>
          </span>
          <span className="hud-chip">
            <span className="hud-k">FPS::</span>
            <span ref={fpsRef} className="hud-v">
              60
            </span>
          </span>
          <span className="hud-chip hud-chip--live">
            <span className="hud-dot" aria-hidden="true" />
            <span className="hud-v">{dict.hud.status}</span>
          </span>
          <span className="hud-chip hud-chip--muted">{dict.hud.affiliation}</span>
        </div>

        <div className="carter-bar">
          {/* Top-left: (H) [Route] Carter badge */}
          <Link href={prefixPath(lang, "/")} className="brand-badge">
            <span className="brand-badge__mono" aria-hidden="true">
              H
            </span>
            <span className="brand-badge__route">{activeRouteBadge}</span>
            <span className="sr-only"> ({SITE_META.name})</span>
          </Link>

          {/* Center: Floating 5-route pill + separate Cmd+K button */}
          <div className="carter-bar__center">
            <nav
              ref={navRef}
              className="nav-pill"
              aria-label="Primary"
              onMouseLeave={() => setHoveredKey(null)}
            >
              <span
                className="nav-blob"
                aria-hidden="true"
                style={{
                  width: `${blobStyle.w}px`,
                  opacity: blobStyle.show ? 1 : 0,
                  transform: `translate3d(${blobStyle.x}px, 0, 0)`,
                }}
              />
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  ref={(el) => {
                    linkRefs.current[item.key] = el;
                  }}
                  href={item.href}
                  data-active={activeKey === item.key}
                  aria-current={activeKey === item.key ? "page" : undefined}
                  className="nav-link"
                  onMouseEnter={() => setHoveredKey(item.key)}
                  onFocus={() => setHoveredKey(item.key)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <button
              type="button"
              className="cmdk-chip"
              onClick={() => setCmdkOpen(true)}
            >
              <span aria-hidden="true">⌘K</span>
              <span className="sr-only">{dict.nav.cmdk} (⌘K)</span>
            </button>
          </div>

          {/* Right: Locale pill + Sun/Moon dual-theme switch + Mobile menu */}
          <div className="carter-bar__right">
            <Link
              href={switchHref}
              className="locale-chip"
              hrefLang={lang === "en" ? "id" : "en"}
            >
              <span className={lang === "en" ? "is-on" : ""}>EN</span>
              <span aria-hidden="true">/</span>
              <span className={lang === "id" ? "is-on" : ""}>ID</span>
            </Link>

            <button
              type="button"
              className="theme-switch"
              onClick={toggleTheme}
              aria-pressed={theme === "light"}
            >
              <span
                className={`theme-switch__opt ${theme === "light" ? "is-on" : ""}`}
                aria-hidden="true"
              >
                ☀
              </span>
              <span
                className={`theme-switch__opt ${theme === "dark" ? "is-on" : ""}`}
                aria-hidden="true"
              >
                ☾
              </span>
              <span className="sr-only">
                {theme === "dark" ? dict.nav.themeLight : dict.nav.themeDark}
              </span>
            </button>

            <button
              ref={menuBtnRef}
              type="button"
              className="burger-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span>{menuOpen ? dict.nav.close : dict.nav.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Right-Edge File Tabs (Carter Ogunsola motif) */}
      <aside className="file-tabs" aria-label="Quick file tabs">
        {activeKey !== "work" ? (
          <Link href={prefixPath(lang, "/work")} className="file-tab">
            FILE:: WORK
          </Link>
        ) : null}
        {activeKey !== "motionlab" ? (
          <Link href={prefixPath(lang, "/motionlab")} className="file-tab">
            FILE:: MOTIONLAB
          </Link>
        ) : null}
      </aside>

      {/* Mobile Menu Drawer */}
      <div
        id="mobile-menu"
        ref={overlayRef}
        className={`menu-overlay ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="menu-overlay__links">
          {navItems.map((item, idx) => (
            <Link
              key={item.key}
              href={item.href}
              className="menu-overlay__link"
              data-active={activeKey === item.key}
              onClick={() => setMenuOpen(false)}
            >
              <span>{item.label}</span>
              <span className="menu-overlay__num" aria-hidden="true">
                0{idx + 1}
              </span>
            </Link>
          ))}
          <Link
            href={prefixPath(lang, "/work/careercode")}
            className="menu-overlay__link"
            data-active={cleanPath === "/work/careercode"}
            onClick={() => setMenuOpen(false)}
          >
            <span>{dict.nav.pitch}</span>
            <span className="menu-overlay__num" aria-hidden="true">
              06
            </span>
          </Link>
        </div>

        <div className="menu-overlay__foot">
          <button
            type="button"
            className="locale-chip"
            onClick={() => {
              toggleTheme();
            }}
          >
            {theme === "dark" ? dict.nav.themeLight : dict.nav.themeDark}
          </button>

          <Link
            href={switchHref}
            className="locale-chip"
            onClick={() => setMenuOpen(false)}
          >
            {lang === "en" ? "Bahasa Indonesia" : "English"}
          </Link>

          <button
            type="button"
            className="locale-chip"
            onClick={() => {
              setMenuOpen(false);
              setCmdkOpen(true);
            }}
          >
            {dict.nav.cmdk} (⌘K)
          </button>
        </div>
      </div>
    </>
  );
}
