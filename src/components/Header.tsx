"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { scrollToTarget } from "@/engine";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { useUi } from "@/context/UiContext";
import type { Lang } from "@/data/types";

function detectLang(pathname: string): Lang {
  return pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
}

const KNOWN_EN_PATHS = new Set([
  "/",
  "/about",
  "/work/obatin",
  "/work/warehouse-track",
  "/work/pelita-bahagia",
]);

function swapLocalePath(pathname: string, target: Lang): string {
  const clean = pathname || "/";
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
  const { setCmdkOpen } = useUi();

  const [away, setAway] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [homeSectionKey, setHomeSectionKey] = useState<string>("work");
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

  const isHome = pathname === "/" || pathname === "/id";
  const isAbout = pathname.endsWith("/about");
  const isWorkCase = pathname.includes("/work/");

  const navItems = [
    {
      key: "work",
      label: dict.nav.work,
      href: prefixPath(lang, "#work"),
      active: isWorkCase,
    },
    {
      key: "pitch",
      label: dict.nav.pitch,
      href: prefixPath(lang, "#careercode"),
      active: false,
    },
    {
      key: "motionlab",
      label: dict.nav.motionlab,
      href: prefixPath(lang, "#motionlab"),
      active: false,
    },
    {
      key: "ledger",
      label: dict.nav.ledger,
      href: prefixPath(lang, "#ledger"),
      active: false,
    },
    {
      key: "about",
      label: dict.nav.about,
      href: prefixPath(lang, "/about"),
      active: isAbout,
    },
  ];

  const activeKey =
    hoveredKey ||
    navItems.find((i) => i.active)?.key ||
    (isHome ? homeSectionKey : null);

  useLayoutEffect(() => {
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
  }, [activeKey, lang, pathname]);

  // Single-clock hide-on-scroll + frosted surface + active section sync on gsap.ticker
  useEffect(() => {
    let anchorY = window.scrollY;
    let isAwayLocal = false;
    let isScrolledLocal = window.scrollY > 44;
    let lastSecKey = "work";
    setScrolled(isScrolledLocal);

    const tickScroll = () => {
      const y = window.scrollY;
      const nextScrolled = y > 44;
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
        if (y > anchorY + 12 && y > 84) {
          isAwayLocal = true;
          anchorY = y;
          setAway(true);
        }
      } else {
        if (y > anchorY) anchorY = y;
        if (y < anchorY - 240) {
          isAwayLocal = false;
          anchorY = y;
          setAway(false);
        }
      }

      if (isHome) {
        const probe = y + window.innerHeight * 0.38;
        const ledgerEl = document.getElementById("ledger");
        const motionEl = document.getElementById("motionlab");
        const pitchEl = document.getElementById("careercode");
        let nextKey = "work";
        if (ledgerEl && probe >= ledgerEl.offsetTop) nextKey = "ledger";
        else if (motionEl && probe >= motionEl.offsetTop) nextKey = "motionlab";
        else if (pitchEl && probe >= pitchEl.offsetTop) nextKey = "pitch";
        if (nextKey !== lastSecKey) {
          lastSecKey = nextKey;
          setHomeSectionKey(nextKey);
        }
      }
    };

    gsap.ticker.add(tickScroll);
    return () => {
      gsap.ticker.remove(tickScroll);
    };
  }, [isHome]);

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
    setHomeSectionKey("work");
  }, [pathname]);

  useEffect(() => {
    const onPop = () => {
      setHoveredKey(null);
      setMenuOpen(false);
      setAway(window.scrollY > 84);
      setScrolled(window.scrollY > 44);
      setHomeSectionKey("work");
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
        {lang === "id" ? "Langsung ke konten utama" : "Skip to content"}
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

        <div className="bar-row">
          <Link
            href={prefixPath(lang, "/")}
            className="bar-brand"
            onClick={(e) => {
              if (isHome) {
                e.preventDefault();
                scrollToTarget(0);
              }
            }}
          >
            <span className="bar-brand__mark">{SITE_META.handle}</span>
            <span className="sr-only"> {SITE_META.name}</span>
          </Link>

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
                  <span className="bar-nav__text">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="bar-actions">
            <Link
              href={switchHref}
              prefetch={false}
              className="bar-pill bar-pill--lang"
              title={
                lang === "en"
                  ? "Switch language to Bahasa Indonesia"
                  : "Switch language to English"
              }
            >
              <span className={lang === "en" ? "is-current" : ""}>EN</span>
              <span aria-hidden="true">/</span>
              <span className={lang === "id" ? "is-current" : ""}>ID</span>
            </Link>

            <button
              type="button"
              onClick={() => setCmdkOpen(true)}
              className="bar-pill bar-pill--cmdk"
              aria-keyshortcuts="Meta+K Control+K"
            >
              <span>{dict.nav.cmdk}</span>
              <kbd className="bar-kbd">⌘K</kbd>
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
          </ul>

          <div className="mobile-menu__foot">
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
