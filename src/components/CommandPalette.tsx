"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { usePathname, useRouter } from "next/navigation";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { cleanup, leave, scrollToTarget } from "@/engine";
import { useUi } from "@/context/UiContext";
import { swapLocalePath } from "./Header";
import type { Lang } from "@/data/types";

export function CommandPalette() {
  const { theme, setTheme, cmdkOpen, setCmdkOpen, openReel } = useUi();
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
    if (url.pathname === pathname && !url.hash) return;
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
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <Command.Input
                autoFocus
                placeholder={dict.cmdk.placeholder}
                className="cmdk-input"
              />
              <button
                type="button"
                className="cmdk-esc"
                onClick={() => setCmdkOpen(false)}
              >
                ESC
              </button>
            </div>

            <Command.List className="cmdk-list">
              <Command.Empty className="cmdk-empty">
                {dict.cmdk.empty}
              </Command.Empty>

              <Command.Group
                heading={dict.cmdk.groupNavigate}
                className="cmdk-group"
              >
                <Command.Item
                  className="cmdk-item"
                  onSelect={() => go(prefixPath(lang, "/"))}
                >
                  <span>{dict.nav.home}</span>
                  <span className="cmdk-item__meta">/</span>
                </Command.Item>
                <Command.Item
                  className="cmdk-item"
                  onSelect={() => go(prefixPath(lang, "/work"))}
                >
                  <span>{dict.nav.work}</span>
                  <span className="cmdk-item__meta">/work</span>
                </Command.Item>
                <Command.Item
                  className="cmdk-item"
                  onSelect={() => go(prefixPath(lang, "/work/careercode"))}
                >
                  <span>CareerCode.id · Pitch Deck</span>
                  <span className="cmdk-item__meta">/work/careercode</span>
                </Command.Item>
                <Command.Item
                  className="cmdk-item"
                  onSelect={() => go(prefixPath(lang, "/motionlab"))}
                >
                  <span>{dict.nav.motionlab}</span>
                  <span className="cmdk-item__meta">/motionlab</span>
                </Command.Item>
                <Command.Item
                  className="cmdk-item"
                  onSelect={() => go(prefixPath(lang, "/record"))}
                >
                  <span>{dict.nav.ledger}</span>
                  <span className="cmdk-item__meta">/record</span>
                </Command.Item>
                <Command.Item
                  className="cmdk-item"
                  onSelect={() => go(prefixPath(lang, "/about"))}
                >
                  <span>{dict.nav.about}</span>
                  <span className="cmdk-item__meta">/about</span>
                </Command.Item>
              </Command.Group>

              <Command.Group
                heading={dict.cmdk.groupCases}
                className="cmdk-group"
              >
                {dict.projects.map((p) => (
                  <Command.Item
                    key={p.slug}
                    className="cmdk-item"
                    onSelect={() => go(prefixPath(lang, `/work/${p.slug}`))}
                  >
                    <span>
                      {p.index} · {p.title} ({p.role})
                    </span>
                    <span className="cmdk-item__meta">/work/{p.slug}</span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Group
                heading={dict.cmdk.groupReels}
                className="cmdk-group"
              >
                {dict.motionlab.reels.map((r, idx) => (
                  <Command.Item
                    key={r.id}
                    className="cmdk-item"
                    onSelect={() => {
                      setCmdkOpen(false);
                      openReel(dict.motionlab.reels, idx);
                    }}
                  >
                    <span>
                      #{idx + 1} · {r.title}
                    </span>
                    <span className="cmdk-item__meta">
                      {r.aspect} · {r.duration}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Group
                heading={dict.cmdk.groupActions}
                className="cmdk-group"
              >
                <Command.Item
                  className="cmdk-item"
                  onSelect={() => {
                    setTheme(theme === "dark" ? "light" : "dark");
                    setCmdkOpen(false);
                  }}
                >
                  <span>
                    {theme === "dark"
                      ? dict.cmdk.switchThemeLight
                      : dict.cmdk.switchThemeDark}
                  </span>
                  <span className="cmdk-item__meta">
                    {theme === "dark" ? "☀" : "☾"}
                  </span>
                </Command.Item>

                <Command.Item
                  className="cmdk-item"
                  onSelect={() => go(switchHref)}
                >
                  <span>{dict.cmdk.switchLang}</span>
                  <span className="cmdk-item__meta">
                    {lang === "en" ? "ID" : "EN"}
                  </span>
                </Command.Item>

                <Command.Item
                  className="cmdk-item"
                  onSelect={async () => {
                    try {
                      await navigator.clipboard.writeText(SITE_META.email);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    } catch {
                      window.location.href = `mailto:${SITE_META.email}`;
                    }
                  }}
                >
                  <span>
                    {copied ? dict.footer.copied : dict.cmdk.copyEmail}
                  </span>
                  <span className="cmdk-item__meta">MAIL</span>
                </Command.Item>

                <Command.Item
                  className="cmdk-item"
                  onSelect={() => {
                    setCmdkOpen(false);
                    window.open(SITE_META.cvUrl, "_blank", "noopener,noreferrer");
                  }}
                >
                  <span>{dict.cmdk.openCv}</span>
                  <span className="cmdk-item__meta">PDF</span>
                </Command.Item>

                <Command.Item
                  className="cmdk-item"
                  onSelect={() => {
                    setCmdkOpen(false);
                    window.open(SITE_META.github, "_blank", "noopener,noreferrer");
                  }}
                >
                  <span>GitHub · herkkyy</span>
                  <span className="cmdk-item__meta">EXT</span>
                </Command.Item>

                <Command.Item
                  className="cmdk-item"
                  onSelect={() => {
                    setCmdkOpen(false);
                    window.open(SITE_META.linkedin, "_blank", "noopener,noreferrer");
                  }}
                >
                  <span>LinkedIn · rizkyanandaherly</span>
                  <span className="cmdk-item__meta">EXT</span>
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
