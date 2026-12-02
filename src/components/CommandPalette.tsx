"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { usePathname, useRouter } from "next/navigation";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { scrollToTarget, leave, cleanup } from "@/engine";
import { useUi } from "@/context/UiContext";
import { swapLocalePath } from "./Header";
import type { Lang } from "@/data/types";

export function CommandPalette() {
  const { theme, toggleTheme, cmdkOpen, setCmdkOpen, openReel } = useUi();
  const pathname = usePathname() || "/";
  const router = useRouter();
  const lang: Lang =
    pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
  const dict = getDictionary(lang);
  const [copied, setCopied] = useState(false);

  const go = async (href: string) => {
    setCmdkOpen(false);
    const url = new URL(href, window.location.origin);
    if (url.pathname === pathname && url.hash) {
      const el = document.querySelector<HTMLElement>(url.hash);
      if (el) scrollToTarget(el);
      return;
    }
    if (url.pathname === pathname) return;
    router.prefetch(href);
    await leave(href);
    cleanup();
    router.push(href, { scroll: false });
  };

  const switchHref = swapLocalePath(pathname, lang === "en" ? "id" : "en");

  return (
    <Dialog.Root open={cmdkOpen} onOpenChange={setCmdkOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="cmdk-backdrop" />
        <Dialog.Content className="cmdk-dialog" aria-describedby={undefined}>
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
                autoFocus
              />
              <button
                type="button"
                className="cmdk-esc"
                onClick={() => setCmdkOpen(false)}
              >
                ESC
              </button>
            </div>

            <Command.List className="cmdk-list" data-lenis-prevent>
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
                </Command.Item>
                <Command.Item
                  value="MotionLab PR Video Stage Reels"
                  onSelect={() => go(prefixPath(lang, "/motionlab"))}
                  className="cmdk-item"
                >
                  <span className="cmdk-item__num">M</span>
                  <span className="cmdk-item__main">{dict.nav.motionlab}</span>
                </Command.Item>
                <Command.Item
                  value="Record Experience Ledger Organizations Teaching"
                  onSelect={() => go(prefixPath(lang, "/record"))}
                  className="cmdk-item"
                >
                  <span className="cmdk-item__num">R</span>
                  <span className="cmdk-item__main">{dict.ledger.heading}</span>
                </Command.Item>
                <Command.Item
                  value="About Profile Education Telkom University"
                  onSelect={() => go(prefixPath(lang, "/about"))}
                  className="cmdk-item"
                >
                  <span className="cmdk-item__num">A</span>
                  <span className="cmdk-item__main">{dict.aboutPage.title}</span>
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
                heading={dict.cmdk.groupReels}
                className="cmdk-group"
              >
                {dict.motionlab.reels.map((reel, idx) => (
                  <Command.Item
                    key={reel.id}
                    value={`MotionLab ${reel.title} ${reel.campaign} ${reel.aspect}`}
                    onSelect={() => {
                      setCmdkOpen(false);
                      openReel(dict.motionlab.reels, idx);
                    }}
                    className="cmdk-item"
                  >
                    <span className="cmdk-item__num">{reel.aspect}</span>
                    <span className="cmdk-item__main">
                      <strong>{reel.title}</strong>
                      <small>{reel.duration}</small>
                    </span>
                    <span className="cmdk-item__tag">
                      {reel.audio ? dict.motionlab.audioTag : dict.motionlab.silentTag}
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
                  <span className="cmdk-item__main">{dict.cmdk.switchLang}</span>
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
                    window.open(SITE_META.cvUrl, "_blank", "noopener,noreferrer");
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
                    window.open(SITE_META.github, "_blank", "noopener,noreferrer");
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
                    window.open(SITE_META.linkedin, "_blank", "noopener,noreferrer");
                  }}
                  className="cmdk-item"
                >
                  <span className="cmdk-item__num">IN</span>
                  <span className="cmdk-item__main">LinkedIn · rizkyanandaherly</span>
                </Command.Item>
                <Command.Item
                  value="Instagram rizkyanly"
                  onSelect={() => {
                    setCmdkOpen(false);
                    window.open(SITE_META.instagram, "_blank", "noopener,noreferrer");
                  }}
                  className="cmdk-item"
                >
                  <span className="cmdk-item__num">IG</span>
                  <span className="cmdk-item__main">Instagram · rizkyanly</span>
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
