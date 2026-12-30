"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollToTarget } from "@/engine";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { swapLocalePath } from "@/data/localePath";
import { useUi } from "@/context/UiContext";
import { LogoOdometer } from "./LogoOdometer";
import { computeHeaderState } from "./headerState";
import { HeaderMetrics } from "./HeaderMetrics";
import type { Lang } from "@/data/types";

function detectLang(pathname: string): Lang {
  return pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
}

export { swapLocalePath };

const headerReleaseY = 96;

// The two typefaces have different line boxes. Exchange them between the
// outgoing and incoming strokes so a link never jumps while it's visible.
function useHeaderFace(pathname: string, home: boolean, scrolled: boolean) {
  const row = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState({ pathname, paper: false });
  const paper = face.pathname === pathname && face.paper;
  const motion = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const bar = row.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!bar || !home || reduced.matches) {
      motion.current?.cancel();
      motion.current = null;
      const frame = requestAnimationFrame(() => setFace({ pathname, paper: scrolled }));
      return () => cancelAnimationFrame(frame);
    }
    const ongoing = motion.current;
    if (scrolled === paper && !ongoing) return;
    const leaving = scrolled !== paper;
    const style = getComputedStyle(bar);
    const offset = scrolled ? -9 : 9;
    const start = !leaving && ongoing?.playState === "finished"
      ? { opacity: 0, transform: `translateY(${offset}px)`, filter: "blur(3px)" }
      : { opacity: style.opacity, transform: style.transform, filter: style.filter };
    ongoing?.cancel();
    const animation = bar.animate([start, leaving
      ? { opacity: 0, transform: `translateY(${-offset}px)`, filter: "blur(3px)" }
      : { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" }
    ], {
      duration: leaving ? 135 : 330,
      easing: leaving ? "cubic-bezier(.4,0,.8,.55)" : "cubic-bezier(.18,.82,.24,1)",
      fill: "forwards",
    });
    motion.current = animation;
    animation.onfinish = () => {
      if (leaving) setFace({ pathname, paper: scrolled });
      else {
        animation.cancel();
        motion.current = null;
      }
    };
    const settle = () => {
      animation.cancel();
      motion.current = null;
      setFace({ pathname, paper: scrolled });
    };
    reduced.addEventListener("change", settle);
    return () => {
      reduced.removeEventListener("change", settle);
      animation.onfinish = null;
    };
  }, [pathname, home, paper, scrolled]);

  return { row, paper };
}

export function Header() {
  const pathname = usePathname() || "/";
  const lang = detectLang(pathname);
  const dict = getDictionary(lang);
  const {
    theme,
    toggleTheme,
    cmdkOpen,
    setCmdkOpen,
    activeReel,
    activeSlide,
  } = useUi();

  const [scrollMeta, setScrollMeta] = useState<{
    path: string;
    scrolled: boolean;
    away: boolean;
  }>({
    path: pathname,
    scrolled: false,
    away: false,
  });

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

  const baseEn =
    pathname === "/id"
      ? "/"
      : pathname.startsWith("/id/")
      ? pathname.slice(3) || "/"
      : pathname;

  const isSamePath = scrollMeta.path === pathname;
  const scrolled = isSamePath ? scrollMeta.scrolled : false;
  const headerAway = isSamePath && !menuOpen ? scrollMeta.away : false;
  const overlayOpen =
    baseEn === "/about/hobby" || cmdkOpen || activeReel !== null || activeSlide !== null;
  const showQuickDock = headerAway && !menuOpen && !overlayOpen;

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
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const anchorYRef = useRef(0);
  const awayRef = useRef(false);
  const topHoverRef = useRef(false);
  const headerHoveredRef = useRef(false);
  const menuOpenRef = useRef(menuOpen);
  const pathRef = useRef(pathname);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    pathRef.current = pathname;
    anchorYRef.current = typeof window !== "undefined" ? Math.max(0, window.scrollY) : 0;
    awayRef.current = false;
  }, [pathname]);

  const isHome = baseEn === "/";
  const { row, paper } = useHeaderFace(pathname, isHome, isHome && scrolled);
  const coverNav = isHome && !paper && !menuOpen;
  const isWork = baseEn === "/work" || baseEn.startsWith("/work/");
  const isMotionLab = baseEn === "/motionlab";
  const isRecord = baseEn === "/record" || baseEn.startsWith("/record/");
  const isAbout = baseEn === "/about" || baseEn === "/about/hobby";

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
    const resize = new ResizeObserver(measure);
    if (navRef.current) resize.observe(navRef.current);
    const current = linkRefs.current[activeKey];
    if (current) resize.observe(current);
    return () => resize.disconnect();
  }, [activeKey, lang, pathname]);

  useEffect(() => {
    const cover = document.querySelector<HTMLElement>("[data-portfolio-cover]");
    let coverEnd = 0;
    let pastCover = false;
    const measure = () => { coverEnd = cover ? cover.offsetHeight - 74 : 0; };
    const syncScroll = () => {
      const y = Math.max(0, window.scrollY);
      const next = computeHeaderState({
        scrollY: y,
        prevScrollY: anchorYRef.current,
        prevAway: awayRef.current,
        menuOpen: menuOpenRef.current,
        topHover: topHoverRef.current,
        overlayOpen: false,
      });
      if (cover) {
        // A trackpad settling at the boundary should not retrigger the handoff.
        pastCover = y >= coverEnd + (pastCover ? -10 : 10);
        next.scrolled = pastCover;
      }
      anchorYRef.current = next.nextAnchorY;
      awayRef.current = next.headerAway;
      const curPath = pathRef.current;
      setScrollMeta((prev) => {
        if (
          prev.path === curPath &&
          prev.scrolled === next.scrolled &&
          prev.away === next.headerAway
        ) {
          return prev;
        }
        return {
          path: curPath,
          scrolled: next.scrolled,
          away: next.headerAway,
        };
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (e.clientY <= 28) {
        topHoverRef.current = true;
        if (awayRef.current) {
          awayRef.current = false;
          anchorYRef.current = Math.max(0, window.scrollY);
          const curPath = pathRef.current;
          setScrollMeta((prev) => ({
            ...prev,
            path: curPath,
            away: false,
          }));
        }
      } else if (e.clientY > headerReleaseY && !headerHoveredRef.current) {
        topHoverRef.current = false;
      }
    };

    measure();
    const observer = new ResizeObserver(() => { measure(); syncScroll(); });
    if (cover) observer.observe(cover);
    const raf = requestAnimationFrame(syncScroll);
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [pathname]);

  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!e.repeat) setCmdkOpen(!cmdkOpen, { instant: true });
      } else if (e.key === "Escape" && cmdkOpen && !e.isComposing) {
        e.preventDefault();
        e.stopPropagation();
        setCmdkOpen(false);
      } else if (e.key === "Escape" && menuOpen && !cmdkOpen) {
        setMenuState({ path: pathname, open: false });
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [cmdkOpen, menuOpen, pathname, setCmdkOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const firstLink = overlayRef.current?.querySelector<HTMLElement>("a, button");
    firstLink?.focus();
    const desktop = window.matchMedia("(min-width: 901px)");
    const closeOnRotate = () => {
      if (desktop.matches) setMenuState({ path: pathname, open: false });
    };
    desktop.addEventListener("change", closeOnRotate);
    return () => desktop.removeEventListener("change", closeOnRotate);
  }, [menuOpen, pathname]);

  const switchHref = swapLocalePath(pathname, lang === "en" ? "id" : "en");
  const langLabel =
    lang === "en"
      ? "Switch language to Bahasa Indonesia"
      : "Ganti bahasa ke Bahasa Inggris";
  const themeLabel =
    theme === "dark" ? dict.nav.themeLight : dict.nav.themeDark;

  return (
    <>
      <a className="skip-link" href="#main">
        {dict.nav.skip}
      </a>

      <header
        data-cover-nav={coverNav || undefined}
        data-cover-shade={isHome && !scrolled && !menuOpen || undefined}
        className={`site-header ${scrolled ? "is-scrolled" : ""} ${headerAway ? "is-away" : ""}`}
        onPointerEnter={(event) => {
          if (event.pointerType === "touch") return;
          headerHoveredRef.current = true;
          topHoverRef.current = true;
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "touch") return;
          headerHoveredRef.current = false;
          // Changing the typeface moves links out from under a stationary pointer.
          topHoverRef.current = event.relatedTarget !== null && event.clientY <= headerReleaseY;
        }}
        onFocusCapture={() => {
          if (awayRef.current) {
            awayRef.current = false;
            anchorYRef.current = Math.max(0, window.scrollY);
            setScrollMeta((prev) => ({
              ...prev,
              path: pathname,
              away: false,
            }));
          }
        }}
      >
        <div ref={row}>
          {(!isHome || paper) && <HeaderMetrics />}
          <div className="bar-row">
            <Link
              href={prefixPath(lang, "/")}
              className="bar-brand"
              aria-label={`${SITE_META.name} (${dict.nav.home})`}
              onClick={(e) => {
                if (menuOpen) setMenuOpen(false);
                if (isHome) {
                  e.preventDefault();
                  scrollToTarget(0);
                }
              }}
            >
              {coverNav ? <span className="cover-brand">herky.</span> : <LogoOdometer pathname={pathname} lang={lang} />}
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
                aria-label={langLabel}
              >
                <span className={lang === "en" ? "is-current" : ""}>EN</span>
                <span aria-hidden="true">/</span>
                <span className={lang === "id" ? "is-current" : ""}>ID</span>
              </Link>

              <button
                type="button"
                onClick={toggleTheme}
                className="bar-pill bar-pill--theme"
                aria-label={themeLabel}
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
        </div>
      </header>

      <aside
        className={`quick-dock ${showQuickDock ? "is-visible" : ""}`}
        aria-label={lang === "id" ? "Kontrol cepat" : "Quick controls"}
        inert={!showQuickDock ? true : undefined}
      >
        <Link
          href={switchHref}
          prefetch={false}
          className="quick-dock__btn quick-dock__lang"
          aria-label={langLabel}
        >
          <span className={lang === "en" ? "is-current" : ""}>EN</span>
          <span aria-hidden="true">/</span>
          <span className={lang === "id" ? "is-current" : ""}>ID</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="quick-dock__btn quick-dock__theme"
          aria-label={themeLabel}
          aria-pressed={theme === "light"}
        >
          {theme === "dark" ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <circle cx="12" cy="12" r="4.2" />
              <path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <path d="M20.4 14.8A8.5 8.5 0 0 1 9.2 3.6a8.5 8.5 0 1 0 11.2 11.2Z" />
            </svg>
          )}
        </button>

        <button
          type="button"
          onClick={() => setCmdkOpen(true)}
          className="quick-dock__btn quick-dock__cmdk"
          aria-label={`${dict.nav.cmdk} (Command K)`}
        >
          <kbd className="bar-kbd">⌘K</kbd>
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="quick-dock__btn quick-dock__menu"
          aria-controls="mobile-menu-overlay"
          aria-expanded={menuOpen}
        >
          {dict.nav.menu}
        </button>
      </aside>

      <div
        id="mobile-menu-overlay"
        ref={overlayRef}
        className={`mobile-menu ${menuOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={dict.nav.menu}
        hidden={!menuOpen}
      >
        <div className="mobile-menu__inner" data-lenis-prevent>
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
                {themeLabel}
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
