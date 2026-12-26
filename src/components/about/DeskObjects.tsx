import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { BrandIcon } from "@/components/BrandIcon";
import { getDictionary, SITE_META } from "@/data/site";
import type { Lang } from "@/data/types";
import { prefersReducedMotion } from "@/engine/env";
import type { Panel } from "./AboutLetter";
import styles from "./DeskObjects.module.css";

function Contacts({ lang }: { lang: Lang }) {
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
    { title: getDictionary(lang).aboutHome.cvLabel, href: SITE_META.cvUrl, icon: <strong>CV</strong> },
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
  const bio = getDictionary(lang).aboutPage;
  const experience = id ? "Pengalaman" : "Experience";
  const awards = id ? "Pencapaian" : "Awards";
  return (
    <div className={styles.card}>
      <div className={styles.stamp}>
        <Image src={SITE_META.portrait} alt={SITE_META.name} width={720} height={900}
          sizes="(max-width: 760px) 25vw, 190px" loading="eager" fetchPriority="high" />
        <span>INDONESIA</span>
      </div>
      <svg className={styles.mark} viewBox="0 0 210 90" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="45" cy="45" r="41" strokeWidth="2.5" />
        <circle cx="45" cy="45" r="37" strokeWidth="1" />
        <path d="M11 35h68M11 55h68M97 29q13 -8 26 0t26 0t26 0t26 0M97 45q13 -8 26 0t26 0t26 0t26 0M97 61q13 -8 26 0t26 0t26 0t26 0" strokeWidth="1.8" />
        <g textAnchor="middle" fill="currentColor" stroke="none" fontWeight="700">
          <text x="45" y="49" fontSize="12">BANDUNG</text>
          <text x="45" y="29" fontSize="10">ID</text>
          <text x="45" y="68" fontSize="9">JAWA BARAT</text>
        </g>
      </svg>
      <span aria-hidden="true" className={styles.clip} />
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
      <div className={styles.identity}>
        <h1>{SITE_META.name}</h1>
        <div>
          <Image src="/media/about/telkom.webp" width={512} height={625} unoptimized alt="" />
          <p>{bio.educationDegree}<br />{bio.educationSchool}, Bandung</p>
        </div>
      </div>
      <div className={styles.actions}>
        <Contacts lang={lang} />
        <button data-open-panel="letter" type="button" className={styles.letter}
          aria-haspopup="dialog" onClick={() => open("letter")}>{id ? "Tentang saya" : "About me"}</button>
      </div>
    </div>
  );
}

// Month 0 is July 2025. Only include documented periods through December 2026.
const appointments = [
  ["SRE", [[0, 4]]],
  ["Produktifkuy", [[0, 5]]],
  ["MotionLab", [[4, 7], [9, 9], [14, 17]]],
  ["CCI", [[6, 17]]],
  ["DASPRO", [[7, 10]]],
  ["EISD", [[14, 17]]],
] as const;

export function Activity({ lang, focused, green, toggle }: {
  lang: Lang; focused: boolean; green: boolean; toggle: () => void;
}) {
  const id = lang === "id";
  const label = id ? "Grafik hijau" : "Green chart";
  return (
    <div className={styles.activity} data-green={green}>
      <div className={styles.chartTop}>
        <strong>{id ? "Aktivitas" : "Activity"}</strong>
        {focused ? (
          <button data-activity-toggle type="button" aria-pressed={green} aria-label={label}
            title={label} onClick={toggle}><span /></button>
        ) : <span />}
      </div>
      <p>{id ? "Jul 2025 – Des 2026" : "Jul 2025 – Dec 2026"}</p>
      <div className={styles.chart}>
        {appointments.map(([name, periods], row) => (
          <div key={name}>
            <span>{name}</span>
            {Array.from({ length: 18 }, (_, month) => {
              const active = periods.some(([start, end]) => month >= start && month <= end);
              const label = new Date(2025, month + 6, 1).toLocaleDateString(id ? "id-ID" : "en-US",
                { year: "numeric", month: "short" });
              return <i key={month} data-month={month} data-active={active}
                style={{ "--delay": `${(17 - month + row) * 15}ms` } as CSSProperties}
                title={active ? `${name} · ${label}` : undefined}>
                {active && <span className="sr-only">{label} </span>}
              </i>;
            })}
          </div>
        ))}
      </div>
      <footer>{id ? "Periode kegiatan per bulan" : "Appointments by month"}</footer>
    </div>
  );
}

export function Vinyl({ lang, focused, track, select }: {
  lang: Lang; focused: boolean; track: number; select: (index: number) => void;
}) {
  const deck = useRef<HTMLDivElement>(null);
  const reels = getDictionary(lang).motionlab.reels.filter((item) => item.reelUrl);
  const reel = reels[track];
  const change = (offset: number) => select((track + offset + reels.length) % reels.length);
  return (
    <div ref={deck} className={styles.vinyl} data-track={track}
      onPointerMove={(event) => {
        if (!focused || event.pointerType === "touch" || prefersReducedMotion()) return;
        const { left, top, width, height } = event.currentTarget.parentElement!.getBoundingClientRect();
        const x = (event.clientX - left) / width - 0.5;
        const y = (event.clientY - top) / height - 0.5;
        deck.current!.style.transform = `perspective(1100px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg)`;
      }}
      onPointerLeave={() => { deck.current!.style.removeProperty("transform"); }}>
      <div className={styles.platter}>
        <div className={styles.record}>
          <Image src={reel.poster} alt="" width={180} height={180} sizes="130px" />
        </div>
        <div className={styles.arm}><i /></div>
      </div>
      <div className={styles.info}>
        <span>MotionLab · {reel.duration}</span>
        <strong>{reel.title}</strong>
        {focused && <div className={styles.transport}>
          <button type="button" onClick={() => change(-1)}
            aria-label={lang === "id" ? "Reel sebelumnya" : "Previous reel"}>‹</button>
          <a href={reel.reelUrl} data-vinyl-reel target="_blank" rel="noopener noreferrer">
            {lang === "id" ? "Lihat Reel" : "View Reel"}
          </a>
          <button type="button" onClick={() => change(1)}
            aria-label={lang === "id" ? "Reel berikutnya" : "Next reel"}>›</button>
        </div>}
      </div>
    </div>
  );
}
