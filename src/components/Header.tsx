"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { scrollToTarget } from "@/engine";
import { isTouch } from "@/engine/env";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { useUi } from "@/context/UiContext";
import { LogoOdometer } from "./LogoOdometer";
import type { Lang } from "@/data/types";

function detectLang(pathname: string): Lang {
  return pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
}

const KNOWN_EN_PATHS = new Set([
  "/",
  "/work",
  "/work/obatin",
  "/work/warehouse-track",
  "/work/pelita-bahagia",
  "/work/careercode",
  "/motionlab",
  "/record",
  "/about",
]);

export function swapLocalePath(pathname: string, target: Lang): string {
  const clean = (pathname || "/").split("?")[0].split("#")[0];
  const baseEn =
    clean === "/id"
      ? "/"
      : clean.startsWith("/id/")
      ? clean.slice(3) || "/"
      : clean;
  if (!KNOWN_EN_PATHS.has(baseEn)) {
    return target === "id" ? "/id" : "/";
  }
  if (target === "id") {
    return baseEn === "/" ? "/id" : `/id${baseEn}`;
  }
  return baseEn;
}

export function Header() {
  const pathname = usePathname() || "/";
  const lang = detectLang(pathname);
  const dict = getDictionary(lang);
  const { theme, toggleTheme, setCmdkOpen } = useUi();

  const [scrolled, setScrolled] = useState(false);
  const [hoveredState, setHoveredState] = useState<{
    path: string;
    key: string | null;
  }>({ path: pathname, key: null });
  const [menuState, setMenuState] = useState<{ path: string; open: boolean }>({
    path: pathname,
    open: false,
  });

  const hoveredKey = hoveredState.path === pathname ? hoveredState.key : null;
  const menuOpen = menuState.path === pathname ? menuState.open : false;

  const setHoveredKey = (key: string | null) =>
    setHoveredState({ path: pathname, key });
  const setMenuOpen = (next: boolean | ((prev: boolean) => boolean)) =>
    setMenuState((prev) => {
      const curOpen = prev.path === pathname ? prev.open : false;
      const val = typeof next === "function" ? next(curOpen) : next;
      return { path: pathname, open: val };
    });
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

  const baseEn =
    pathname === "/id"
      ? "/"
      : pathname.startsWith("/id/")
      ? pathname.slice(3) || "/"
      : pathname;

  const isHome = baseEn === "/";
  const isWork = baseEn === "/work" || baseEn.startsWith("/work/");
  const isMotionLab = baseEn === "/motionlab";
  const isRecord = baseEn === "/record";
  const isAbout = baseEn === "/about";

  const navItems = [
    {
      key: "home",
      label: dict.nav.home,
      href: prefixPath(lang, "/"),
      active: isHome,
    },
    {
      key: "work",
      label: dict.nav.work,
      href: prefixPath(lang, "/work"),
      active: isWork,
    },
    {
      key: "motionlab",
      label: dict.nav.motionlab,
      href: prefixPath(lang, "/motionlab"),
      active: isMotionLab,
    },
    {
      key: "record",
      label: dict.nav.ledger,
      href: prefixPath(lang, "/record"),
      active: isRecord,
    },
    {
      key: "about",
      label: dict.nav.about,
      href: prefixPath(lang, "/about"),
      active: isAbout,
    },
  ];

  const activeKey = hoveredKey || navItems.find((i) => i.active)?.key || "home";

  useLayoutEffect(() => {
    const measure = () => {
      const navEl = navRef.current;
      const targetEl = activeKey ? linkRefs.current[activeKey] : null;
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
    };
    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [activeKey, lang, pathname]);

  useEffect(() => {
    let isScrolledLocal = false;
    const onScroll = () => {
      const next = window.scrollY > 36;
      if (next !== isScrolledLocal) {
        isScrolledLocal = next;
        setScrolled(next);
      }
    };
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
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
    if (isTouch()) {
      // Avoid 60fps ticker callbacks on mobile; refresh the Bandung clock once per second
      const id = window.setInterval(updateClock, 1000);
      return () => window.clearInterval(id);
    }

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
        setMenuState({ path: pathname, open: false });
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, pathname, setCmdkOpen]);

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

      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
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

        <div className="bar-row">
          <Link
            href={prefixPath(lang, "/")}
            className="bar-brand"
            aria-label={`${SITE_META.name} (${dict.nav.home})`}
            onClick={(e) => {
              if (isHome) {
                e.preventDefault();
                scrollToTarget(0);
              }
            }}
          >
            <LogoOdometer pathname={pathname} lang={lang} />
          </Link>

          <div className="bar-center">
            <nav
              ref={navRef}
              className="bar-nav"
              aria-label="Primary"
              onMouseLeave={() => setHoveredKey(null)}
            >
              <span
                className="bar-nav__blob"
                aria-hidden="true"
                style={{
                  width: `${blobStyle.w}px`,
                  transform: `translateX(${blobStyle.x}px)`,
                  opacity: blobStyle.show ? 1 : 0,
                }}
              />
              {navItems.map((item) => {
                const isLit = activeKey === item.key;
                return (
                  <Link
                    key={item.key}
                    ref={(el) => {
                      linkRefs.current[item.key] = el;
                    }}
                    href={item.href}
                    className={`bar-nav__link ${isLit ? "is-lit" : ""}`}
                    aria-current={item.active ? "page" : undefined}
                    onMouseEnter={() => setHoveredKey(item.key)}
                    onFocus={() => setHoveredKey(item.key)}
                  >
                    <span className="roll-text" data-text={item.label}>
                      <span>{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setCmdkOpen(true)}
              className="bar-pill bar-pill--cmdk"
              aria-label={`${dict.nav.cmdk} (Command K)`}
              aria-keyshortcuts="Meta+K Control+K"
            >
              <kbd className="bar-kbd">⌘K</kbd>
            </button>
          </div>

          <div className="bar-actions">
            <Link
              href={switchHref}
              prefetch={false}
              className="bar-pill bar-pill--lang"
              aria-label={
                lang === "en"
                  ? "Switch language to Bahasa Indonesia"
                  : "Ganti bahasa ke Bahasa Inggris"
              }
            >
              <span className={lang === "en" ? "is-current" : ""}>EN</span>
              <span aria-hidden="true">/</span>
              <span className={lang === "id" ? "is-current" : ""}>ID</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="bar-pill bar-pill--theme"
              aria-label={
                theme === "dark" ? dict.nav.themeLight : dict.nav.themeDark
              }
              aria-pressed={theme === "light"}
            >
              <span
                className={`theme-glyph ${theme === "light" ? "is-on" : ""}`}
                aria-hidden="true"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <circle cx="12" cy="12" r="4.2" />
                  <path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" />
                </svg>
              </span>
              <span
                className={`theme-glyph ${theme === "dark" ? "is-on" : ""}`}
                aria-hidden="true"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M20.4 14.8A8.5 8.5 0 0 1 9.2 3.6a8.5 8.5 0 1 0 11.2 11.2Z" />
                </svg>
              </span>
            </button>

            <button
              ref={menuBtnRef}
              type="button"
              className="bar-pill bar-pill--menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu-overlay"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? dict.nav.close : dict.nav.menu}
            </button>
          </div>
        </div>
      </header>

      <aside className="edge-files" aria-label="Quick index">
        <Link
          href={prefixPath(lang, "/work")}
          className={`edge-file ${isWork ? "is-current" : ""}`}
        >
          FILE::{lang === "id" ? "KARYA" : "WORK"}
        </Link>
        <Link
          href={prefixPath(lang, "/motionlab")}
          className={`edge-file ${isMotionLab ? "is-current" : ""}`}
        >
          FILE::MOTIONLAB
        </Link>
      </aside>

      <div
        id="mobile-menu-overlay"
        ref={overlayRef}
        className={`mobile-menu ${menuOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!menuOpen}
      >
        <div className="mobile-menu__inner">
          <ul className="mobile-menu__list">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className={`mobile-menu__link ${item.active ? "is-active" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={prefixPath(lang, "/work/careercode")}
                className={`mobile-menu__link ${
                  baseEn === "/work/careercode" ? "is-active" : ""
                }`}
                onClick={() => setMenuOpen(false)}
              >
                {dict.nav.pitch}
              </Link>
            </li>
          </ul>

          <div className="mobile-menu__foot">
            <div className="mobile-menu__tools">
              <button
                type="button"
                className="mobile-menu__cmdk"
                onClick={() => {
                  setMenuOpen(false);
                  setCmdkOpen(true);
                }}
              >
                {dict.nav.cmdk} (⌘K)
              </button>
              <button
                type="button"
                className="mobile-menu__cmdk"
                onClick={toggleTheme}
              >
                {theme === "dark" ? dict.nav.themeLight : dict.nav.themeDark}
              </button>
            </div>
            <div className="mobile-menu__socials">
              <a href={`mailto:${SITE_META.email}`}>{SITE_META.email}</a>
              <a href={SITE_META.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a href={SITE_META.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href={SITE_META.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
