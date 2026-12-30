import Image from "next/image";
import spotifyMark from "simple-icons/icons/spotify.svg";
import { useEffect, useId, useState, type Ref, type RefObject } from "react";
import type { RadioStatus } from "@/server/spotify";
import { BrandIcon } from "@/components/BrandIcon";
import { SITE_META } from "@/data/site";
import type { Lang } from "@/data/types";
import { VinylDeck } from "./VinylDeck";
import type { Panel } from "./AboutLetter";
import styles from "./DeskObjects.module.css";

function Contacts() {
  const links = [
    { title: "GitHub", href: SITE_META.github, icon: <BrandIcon brand="github" size={21} /> },
    { title: "Instagram", href: SITE_META.instagram, icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".45" />
      </svg>
    ) },
    { title: "LinkedIn", href: SITE_META.linkedin, icon: (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 2h18q1 0 1 1v18q0 1-1 1H3q-1 0-1-1V3q0-1 1-1m2 7v10h3V9Zm1.5-4.7a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4M10 9v10h3v-5.3c0-2.7 3.3-3.1 3.3 0V19h3v-6c0-5-4.2-4.8-6.3-2.6V9Z" fillRule="evenodd" />
      </svg>
    ) },
    { title: "Email", href: `mailto:${SITE_META.email}`, icon: (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="5" width="20" height="14" rx="2" /><path d="m3 6 9 7 9-7" />
      </svg>
    ) },
  ];
  return <div className={styles.contacts}>
    {links.map(({ title, href, icon }) => (
      <a key={href} href={href} data-no-transition aria-label={title} title={title}
        target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">
        <span aria-hidden="true">{icon}</span>
      </a>
    ))}
  </div>;
}

export function Postcard({ lang, open }: { lang: Lang; open: (panel: Panel) => void }) {
  const id = lang === "id";
  const metal = useId();
  const experience = id ? "Pengalaman" : "Experience";
  const awards = id ? "Pencapaian" : "Awards";
  return (
    <div className={styles.card}>
      <div className={styles.stamp}>
        <Image src={SITE_META.portrait} alt="" width={1200} height={1600}
          sizes="(max-width: 540px) 42vw, 270px" loading="eager" fetchPriority="high" />
        <span>{SITE_META.name}</span>
      </div>
      <svg className={styles.mark} viewBox="0 0 210 90" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="45" cy="45" r="41" strokeWidth="2.5" />
        <circle cx="45" cy="45" r="37" strokeWidth="1" />
        <path d="M9 35h72M9 55h72M81 25q13 -8 26 0t26 0t26 0t26 0t20 0M86 38q13 -8 26 0t26 0t26 0t26 0t15 0M86 51q13 -8 26 0t26 0t26 0t26 0t15 0M81 64q13 -8 26 0t26 0t26 0t26 0t20 0" strokeWidth="1.8" />
        <g textAnchor="middle" fill="currentColor" stroke="none" fontWeight="700">
          <text x="45" y="49" fontSize="12">BANDUNG</text>
          <text x="45" y="29" fontSize="9">INDONESIA</text>
          <text x="45" y="68" fontSize="9">JAWA BARAT</text>
        </g>
      </svg>
      <svg aria-hidden="true" className={styles.clip} viewBox="0 0 40 126" fill="none">
        <defs>
          <linearGradient id={metal} x2="0.12" y2=".33" spreadMethod="reflect">
            <stop stopColor="#5a5754"/><stop offset=".28" stopColor="#fafafa"/>
            <stop offset=".44" stopColor="#c9c8c6"/><stop offset=".8" stopColor="#8f8a83"/>
            <stop offset="1" stopColor="#e1e1dc"/>
          </linearGradient>
          <path id={metal + "-wire"} d="M36 20 C36 0 5 -4 5 20 V105 C5 125 30 125 30 105 V36 C30 22 13 22 13 36 V93" />
        </defs>
        <g strokeLinecap="round">
          <use href={"#" + metal + "-wire"} stroke="#5f5b56" strokeWidth="5.2" />
          <use href={"#" + metal + "-wire"} stroke={`url(#${metal})`} strokeWidth="3.7" />
          <use href={"#" + metal + "-wire"} transform="translate(-.9 0)" stroke="#fff9" strokeWidth=".9" />
        </g>
      </svg>
      <div className={styles.tools}>
        <button type="button" data-open-panel="experience" aria-haspopup="dialog" onClick={() => open("experience")}
          aria-label={experience} title={experience}>
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M8 7V4q0-1 1-1h6q1 0 1 1v3M2 11q10 5 20 0M12 12v4" />
            <rect x="2" y="7" width="20" height="14" rx="2" />
          </svg>
        </button>
        <button type="button" data-open-panel="awards" aria-haspopup="dialog" onClick={() => open("awards")}
          aria-label={awards} title={awards}>
          <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" aria-hidden="true">
            <path d="M6 3h12c0 8-2 12-6 12S6 11 6 3Zm0 2H2c0 4 1 7 6 7M18 5h4c0 4-1 7-6 7m-4 3v4m-5 2h10" />
          </svg>
        </button>
      </div>
      <Contacts />
      <div className={styles.actions}>
        <button data-open-panel="letter" type="button" className={styles.letter}
          aria-haspopup="dialog" onClick={() => open("letter")}>
          <svg viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">
            <rect x="1" y="1" width="18" height="14" rx="1.5" /><path d="m2 3 8 6 8-6" />
          </svg>
          {id ? "Tentang saya" : "About me"}
        </button>
        <span>Bandung, ID</span>
      </div>
    </div>
  );
}

const spotifyProfile = "https://open.spotify.com/user/31ijqr5vpsguucd246mtirwspacu";
type Spotify = RadioStatus
  | { status: "loading" | "unavailable"; track?: undefined };

export function useSpotify(desk: RefObject<HTMLElement | null>, focused: boolean, hidden: boolean) {
  const [music, setMusic] = useState<Spotify>({ status: "loading" });
  useEffect(() => {
    const slot = desk.current?.querySelector('[data-slot="vinyl"]');
    if (!slot || hidden) return;
    let inView = false;
    let timer: number;
    let request: AbortController | undefined;
    const update = async () => {
      window.clearTimeout(timer);
      request?.abort();
      if ((!inView && !focused) || document.hidden) return;
      const controller = new AbortController();
      request = controller;
      let delay = 30_000;
      try {
        const response = await fetch("/api/spotify", { signal: controller.signal });
        delay = Math.max(delay, Number(response.headers.get("Retry-After")) * 1000 || 0);
        const data = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) {
          setMusic(data?.track && (data.status === "playing" || data.status === "recent")
            ? data : { status: "unavailable" });
        }
      } catch {
        if (!controller.signal.aborted) setMusic({ status: "unavailable" });
      }
      if (!controller.signal.aborted) timer = window.setTimeout(update, delay);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(slot);
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      observer.disconnect();
      window.clearTimeout(timer);
      request?.abort();
    };
  }, [desk, focused, hidden]);
  return music;
}

function elapsed(minutes: number, id: boolean) {
  if (minutes < 1) return id ? "Baru saja" : "Just now";
  const unit = minutes < 60 ? 1 : minutes < 1440 ? 60 : 1440;
  const suffix = unit === 1 ? "m" : unit === 60 ? (id ? "j" : "h") : (id ? "h" : "d");
  return Math.floor(minutes / unit) + suffix + (id ? " lalu" : " ago");
}

function duration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export function Vinyl({ lang, spotify, attach }: { lang: Lang; spotify: Spotify; attach: Ref<HTMLDivElement> }) {
  const id = lang === "id";
  const label = { playing: "On-air", recent: "Off-air", unavailable: "Offline", loading: "Tuning" }[spotify.status];
  const { track } = spotify;
  const ago = spotify.status === "recent" && spotify.minutesAgo !== undefined
    ? elapsed(spotify.minutesAgo, id) : null;
  const loading = spotify.status === "loading";
  const profile = id ? "Profil musik" : "Music profile";
  const placeholder = loading ? "…" : "—";
  return (
    <div className={styles.vinyl} data-spotify={spotify.status}>
      <VinylDeck playing={spotify.status === "playing"} attach={attach} />
      <div data-deck-screen className={styles.screen}>
        <a className={styles.info} target="_blank" rel="noopener noreferrer" data-no-transition
          href={track?.url ?? spotifyProfile} data-spotify-link>
          <span className={styles.track}>
            <span className={styles.signal}>
              <span>{track && <Image className={styles.source} src={spotifyMark} alt="Spotify"
                width={20} height={20} unoptimized />}Radio::{label}</span>
              {ago && <span>{ago}</span>}
            </span>
            <span className={styles.song} aria-live="polite">
              <strong title={track?.title}>{track?.title ?? profile}</strong>
              <span title={track?.artist}>{track?.artist ?? (loading
                ? (id ? "Memuat…" : "Checking…")
                : (id ? "Riwayat tidak tersedia" : "History unavailable"))}</span>
            </span>
          </span>
          <span className={styles.details}>
            <span>Album::
              <span title={track?.album}>{track?.album ?? placeholder}</span>
            </span>
            <span>{id ? "Durasi" : "Length"}::
              <span>{track?.durationMs ? duration(track.durationMs) : placeholder}</span>
            </span>
          </span>
        </a>
      </div>
    </div>
  );
}
