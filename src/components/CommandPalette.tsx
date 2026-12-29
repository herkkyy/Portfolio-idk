"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { gsap } from "gsap";
import { usePathname, useRouter } from "next/navigation";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { getExperienceDossierBooks } from "@/data/dossiers";
import { scrollToTarget, leave, cleanup } from "@/engine";
import { beginNavEpoch, isNavEpochCurrent } from "@/engine/veilTiming";
import { isAlbumStep, useCloseHobby } from "@/engine/hobby";
import { prefersReducedMotion } from "@/engine/env";
import { useUi } from "@/context/UiContext";
import { swapLocalePath } from "./Header";
import type { Lang } from "@/data/types";

export function CommandPalette() {
  const {
    theme,
    toggleTheme,
    cmdkOpen,
    cmdkInstant,
    setCmdkOpen,
    openReel,
  } = useUi();
  const pathname = usePathname() || "/";
  const router = useRouter();
  const closeAlbum = useCloseHobby();
  const returnFocus = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lang: Lang =
    pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
  const dict = getDictionary(lang);
  const dossiers = useMemo(() => getExperienceDossierBooks(lang), [lang]);
  const [copied, setCopied] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const hlRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cmdkOpen) return;

    let primed = false;
    let rafId = 0;
    let mo: MutationObserver | null = null;
    let ro: ResizeObserver | null = null;

    const syncHighlight = () => {
      const list = listRef.current;
      const hl = hlRef.current;
      if (!list || !hl) return;

      const selected = list.querySelector<HTMLElement>(
        '[cmdk-item][data-selected="true"]'
      );
      if (!selected) {
        gsap.set(hl, { opacity: 0 });
        primed = false;
        return;
      }

      const listRect = list.getBoundingClientRect();
      const itemRect = selected.getBoundingClientRect();
      const x = itemRect.left - listRect.left;
      const y = itemRect.top - listRect.top + list.scrollTop;
      const w = itemRect.width;
      const h = itemRect.height;

      if (!primed || prefersReducedMotion()) {
        primed = true;
        gsap.set(hl, { x, y, width: w, height: h, opacity: 1 });
      } else {
        gsap.to(hl, {
          x,
          y,
          width: w,
          height: h,
          opacity: 1,
          duration: 0.2,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const scheduleAttach = () => {
      const list = listRef.current;
      if (!list) {
        rafId = requestAnimationFrame(scheduleAttach);
        return;
      }
      syncHighlight();
      mo = new MutationObserver(() => syncHighlight());
      mo.observe(list, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["data-selected", "aria-selected", "hidden"],
      });
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => syncHighlight());
        ro.observe(list);
      }
    };

    rafId = requestAnimationFrame(scheduleAttach);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      mo?.disconnect();
      ro?.disconnect();
    };
  }, [cmdkOpen]);

  const go = async (href: string) => {
    setCmdkOpen(false);
    const url = new URL(href, window.location.origin);
    if (url.pathname === pathname && url.hash) {
      const el = document.querySelector<HTMLElement>(url.hash);
      if (el) scrollToTarget(el);
      return;
    }
    if (url.pathname === pathname) return;
    if (isAlbumStep(pathname, url.pathname)) {
      if (pathname.endsWith("/hobby")) closeAlbum();
      else router.push(href, { scroll: false });
      return;
    }
    const token = beginNavEpoch();
    router.prefetch(href);
    await leave(href);
    if (!isNavEpochCurrent(token)) return;
    cleanup();
    router.push(href, { scroll: false });
  };

  const switchHref = swapLocalePath(pathname, lang === "en" ? "id" : "en");

  return (
    <Dialog.Root open={cmdkOpen} onOpenChange={(v) => setCmdkOpen(v)}>
      <Dialog.Portal>
        <Dialog.Overlay className="cmdk-backdrop" />
        <Dialog.Content
          className="cmdk-dialog"
          data-instant={cmdkInstant ? "true" : "false"}
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            returnFocus.current = document.activeElement as HTMLElement;
            inputRef.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (returnFocus.current?.isConnected) {
              returnFocus.current.focus({ preventScroll: true });
            }
          }}
          onKeyDown={(event) => {
            if (event.key.startsWith("Arrow")) event.stopPropagation();
          }}
        >
          <Dialog.Title className="sr-only">{dict.nav.cmdk}</Dialog.Title>
          <Command className="cmdk-root" loop>
            <div className="cmdk-input-wrap">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <Command.Input
                placeholder={dict.cmdk.placeholder}
                className="cmdk-input"
                ref={inputRef}
              />
              <button
                type="button"
                className="cmdk-esc"
                onClick={() => setCmdkOpen(false)}
              >
                ESC
              </button>
            </div>

            <div className="cmdk-list-shell">
              <Command.List
                ref={listRef}
                className="cmdk-list"
                data-lenis-prevent
              >
                <div
                  ref={hlRef}
                  className="cmdk-hl"
                  data-cmdk-hl
                  aria-hidden="true"
                />

                <Command.Empty className="cmdk-empty">
                  {dict.cmdk.empty}
                </Command.Empty>

                <Command.Group
                  heading={dict.cmdk.groupNavigate}
                  className="cmdk-group"
                >
                  <Command.Item
                    value="Home Index Overview"
                    onSelect={() => go(prefixPath(lang, "/"))}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">H</span>
                    <span className="cmdk-item__main">{dict.nav.home}</span>
                    <span className="cmdk-item__arrow" aria-hidden="true">
                      ↵
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="Work Rotary Wheel Projects Showcase"
                    onSelect={() => go(prefixPath(lang, "/work"))}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">W</span>
                    <span className="cmdk-item__main">
                      {dict.nav.work} · {dict.workView.wheelLabel}
                    </span>
                    <span className="cmdk-item__arrow" aria-hidden="true">
                      ↵
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="CareerCode Pitch Assignment Deck Slides"
                    onSelect={() => go(prefixPath(lang, "/work/careercode"))}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">04</span>
                    <span className="cmdk-item__main">
                      CareerCode.id · {dict.pitch.badge}
                    </span>
                    <span className="cmdk-item__arrow" aria-hidden="true">
                      ↵
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="MotionLab PR Video Stage Reels"
                    onSelect={() => go(prefixPath(lang, "/motionlab"))}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">M</span>
                    <span className="cmdk-item__main">{dict.nav.motionlab}</span>
                    <span className="cmdk-item__arrow" aria-hidden="true">
                      ↵
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="Record Experience Ledger Organizations Teaching"
                    onSelect={() => go(prefixPath(lang, "/record"))}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">R</span>
                    <span className="cmdk-item__main">{dict.ledger.heading}</span>
                    <span className="cmdk-item__arrow" aria-hidden="true">
                      ↵
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="About Profile Education Telkom University"
                    onSelect={() => go(prefixPath(lang, "/about"))}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">A</span>
                    <span className="cmdk-item__main">
                      {dict.aboutPage.title}
                    </span>
                    <span className="cmdk-item__arrow" aria-hidden="true">
                      ↵
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="What’s Up On Socials Social Media Media Sosial Hobby Hobbies Hobi Photography Golf Billiards Fotografi Biliar"
                    onSelect={() => go(prefixPath(lang, "/about/hobby"))}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">H</span>
                    <span className="cmdk-item__main">
                      {lang === "id" ? "Media sosial" : "What’s up on socials"}
                    </span>
                    <span className="cmdk-item__arrow" aria-hidden="true">↵</span>
                  </Command.Item>
                </Command.Group>

                <Command.Group
                  heading={dict.cmdk.groupCases}
                  className="cmdk-group"
                >
                  {dict.projects.map((p) => (
                    <Command.Item
                      key={p.slug}
                      value={`${p.index} ${p.title} ${p.subtitle} ${p.role}`}
                      onSelect={() => go(prefixPath(lang, `/work/${p.slug}`))}
                      className="cmdk-item"
                    >
                      <span className="cmdk-item__num">{p.index}</span>
                      <span className="cmdk-item__main">
                        <strong>{p.title}</strong>
                        <small>{p.role}</small>
                      </span>
                      <span className="cmdk-item__tag">
                        {p.badge || p.yearShort}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading={
                    lang === "id" ? "Buku Dossier (07)" : "Dossier Books (07)"
                  }
                  className="cmdk-group"
                >
                  {dossiers.map((b) => (
                    <Command.Item
                      key={b.slug}
                      value={`Dossier ${b.num} ${b.org} ${b.role} ${b.spineCode}`}
                      onSelect={() => go(b.href)}
                      className="cmdk-item"
                    >
                      <span className="cmdk-item__num">{b.num}</span>
                      <span className="cmdk-item__main">
                        <strong>{b.org}</strong>
                        <small>{b.role}</small>
                      </span>
                      <span className="cmdk-item__tag">{b.spineCode}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading={dict.cmdk.groupReels}
                  className="cmdk-group"
                >
                  {dict.motionlab.reels.map((reel, idx) => (
                    <Command.Item
                      key={reel.id}
                      value={`MotionLab ${reel.title} ${reel.campaign} ${reel.aspect}`}
                      onSelect={() => {
                        setCmdkOpen(false);
                        openReel(dict.motionlab.reels, idx, returnFocus.current ?? undefined);
                        returnFocus.current = null;
                      }}
                      className="cmdk-item"
                    >
                      <span className="cmdk-item__num">{reel.aspect}</span>
                      <span className="cmdk-item__main">
                        <strong>{reel.title}</strong>
                        <small>{reel.duration}</small>
                      </span>
                      <span className="cmdk-item__tag">
                        {reel.audio
                          ? dict.motionlab.audioTag
                          : dict.motionlab.silentTag}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading={dict.cmdk.groupActions}
                  className="cmdk-group"
                >
                  <Command.Item
                    value="Toggle Theme Light Paper Dark Charcoal Mode"
                    onSelect={() => {
                      toggleTheme();
                      setCmdkOpen(false);
                    }}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">
                      {theme === "dark" ? "☀" : "☾"}
                    </span>
                    <span className="cmdk-item__main">
                      {theme === "dark"
                        ? dict.cmdk.switchThemeLight
                        : dict.cmdk.switchThemeDark}
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="Switch Language Bahasa Indonesia English"
                    onSelect={() => go(switchHref)}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">EN/ID</span>
                    <span className="cmdk-item__main">
                      {dict.cmdk.switchLang}
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="Copy Email Contact rizkyherly14@gmail.com"
                    onSelect={async () => {
                      try {
                        await navigator.clipboard.writeText(SITE_META.email);
                        setCopied(true);
                        setTimeout(() => {
                          setCopied(false);
                          setCmdkOpen(false);
                        }, 700);
                      } catch {
                        window.location.href = `mailto:${SITE_META.email}`;
                      }
                    }}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">@</span>
                    <span className="cmdk-item__main">
                      {copied ? dict.footer.copied : dict.cmdk.copyEmail}
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="CV Resume PDF Download"
                    onSelect={() => {
                      setCmdkOpen(false);
                      window.open(
                        SITE_META.cvUrl,
                        "_blank",
                        "noopener,noreferrer"
                      );
                    }}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">PDF</span>
                    <span className="cmdk-item__main">{dict.cmdk.openCv}</span>
                  </Command.Item>
                  <Command.Item
                    value="GitHub herkkyy Source Code"
                    onSelect={() => {
                      setCmdkOpen(false);
                      window.open(
                        SITE_META.github,
                        "_blank",
                        "noopener,noreferrer"
                      );
                    }}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">GH</span>
                    <span className="cmdk-item__main">GitHub · herkkyy</span>
                  </Command.Item>
                  <Command.Item
                    value="LinkedIn Rizky Ananda Herly"
                    onSelect={() => {
                      setCmdkOpen(false);
                      window.open(
                        SITE_META.linkedin,
                        "_blank",
                        "noopener,noreferrer"
                      );
                    }}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">IN</span>
                    <span className="cmdk-item__main">
                      LinkedIn · rizkyanandaherly
                    </span>
                  </Command.Item>
                  <Command.Item
                    value="Instagram rizkyanly"
                    onSelect={() => {
                      setCmdkOpen(false);
                      window.open(
                        SITE_META.instagram,
                        "_blank",
                        "noopener,noreferrer"
                      );
                    }}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">IG</span>
                    <span className="cmdk-item__main">
                      Instagram · rizkyanly
                    </span>
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </div>

            <div className="cmdk-foot" aria-hidden="true">
              <span className="cmdk-foot__group">
                <kbd>↑</kbd>
                <kbd>↓</kbd>
                <span>{lang === "id" ? "Navigasi" : "Navigate"}</span>
              </span>
              <span className="cmdk-foot__group">
                <kbd>↵</kbd>
                <span>{lang === "id" ? "Buka" : "Select"}</span>
              </span>
              <span className="cmdk-foot__group">
                <kbd>esc</kbd>
                <span>{lang === "id" ? "Tutup" : "Close"}</span>
              </span>
            </div>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
