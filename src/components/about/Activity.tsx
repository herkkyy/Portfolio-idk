import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { getExperienceDossierBooks, type DossierSlug } from "@/data/dossiers";
import { SITE_META } from "@/data/site";
import type { Lang } from "@/data/types";
import styles from "./Activity.module.css";

// Record periods include partial months, phased appointments and undated plans.
// Keep month boundaries independent of the localized prose in each book.
const rows: { name: string; books: DossierSlug[]; periods: [number, number][] }[] = [
  { name: "SRE", books: ["sre"], periods: [[202507, 202511]] },
  { name: "Produktifkuy", books: ["produktifkuy"], periods: [[202507, 202512]] },
  { name: "MotionLab", books: ["motionlab"], periods: [[202511, 202602], [202604, 202604], [202609, 202612]] },
  { name: "CCI", books: ["cci"], periods: [[202601, 202612]] },
  { name: "DASPRO", books: ["daspro-sql"], periods: [[202602, 202605]] },
  { name: "EISD", books: ["eisd-practicum", "eisd-hrd"], periods: [[202609, 202612]] },
];

const months = Array.from({ length: 18 }, (_, month) => {
  const date = new Date(Date.UTC(2025, month + 6));
  return {
    value: date.getUTCFullYear() * 100 + date.getUTCMonth() + 1,
    label: (["en", "id"] as const).map((lang) =>
      date.toLocaleDateString(lang, { year: "numeric", month: "short", timeZone: "UTC" })),
  };
});

function Roles({ lang, row }: { lang: Lang; row: typeof rows[number] }) {
  const books = getExperienceDossierBooks(lang).filter((book) => row.books.includes(book.slug));
  return (
    <div className={styles.roles} aria-live="polite">
      {books.map((book) => {
        const plan = book.chapters.find((chapter) => chapter.status === "planned");
        const title = book.slug === "sre" ? (lang === "id" ? "Staf bidang dan sponsor SREssay" : "Division staff and SREssay sponsorship")
          : book.slug === "motionlab" ? "Digital Business · Public Relations" : book.role;
        return <Link href={book.href} key={book.slug} prefetch={false}>
          <span>{title} ↗</span>
          {plan && <small>{plan.title} · {plan.statusLabel}</small>}
        </Link>;
      })}
    </div>
  );
}

type Day = { date: string; count: number };
type Counts = { days: Day[]; year?: number };
type Calendar = "loading" | "failed" | "disconnected" | "limited" | Counts;
const bandung = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit",
});

function BandungTime() {
  const [clock, setClock] = useState("––:––");
  useEffect(() => {
    let timer: number;
    const tick = () => {
      setClock(bandung.format());
      timer = window.setTimeout(tick, 60000 - Date.now() % 60000);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);
  return <time>{clock}WIB</time>;
}

// The desk and dialog mount separately. Keep the graph visible throughout the handoff.
let saved: { counts: Counts; until: number } | undefined;
let pending: Promise<Calendar> | undefined;

async function loadCalendar(): Promise<Calendar> {
  try {
    const response = await fetch("/api/github");
    if (!response.ok) return response.status === 429 ? "limited" : "failed";
    const { days, year } = await response.json();
    if (days === null) return "disconnected";
    if (!Array.isArray(days)) return "failed";
    const counts = { days, year };
    if (days.length) saved = { counts, until: Date.now() + 300000 };
    return counts;
  } catch {
    return "failed";
  } finally {
    pending = undefined;
  }
}

function Contributions({ lang }: { lang: Lang }) {
  const id = lang === "id";
  const [calendar, setCalendar] = useState<Calendar>(() =>
    saved && saved.until > Date.now() ? saved.counts : "loading");
  useEffect(() => {
    if (calendar !== "loading") return;
    let active = true;
    pending ??= loadCalendar();
    pending.then(data => {
      if (active) setCalendar(data);
    });
    return () => {
      active = false;
    };
  }, [calendar]);
  const days = typeof calendar === "string" ? [] : calendar.days;
  const recent = days.reduce((sum, day) => sum + day.count, 0);
  const year = typeof calendar === "string" ? undefined : calendar.year;
  const state = typeof calendar === "string" ? calendar : recent ? "ready" : "empty";
  const total = year ?? recent;
  const label = id ? "kontribusi" : "contributions";
  const messages = {
    loading: id ? "Memuat kontribusi…" : "Loading contributions…",
    failed: id ? "Gagal memuat kontribusi. Lihat profil GitHub." : "Couldn’t load contributions. Visit GitHub.",
    limited: id ? "Batas permintaan GitHub tercapai." : "GitHub’s request limit was reached.",
    disconnected: id ? "Kalender GitHub belum terhubung." : "GitHub calendar isn’t connected.",
    empty: id ? "Belum ada kontribusi pada periode ini." : "No contributions in this period.",
    ready: `${recent} ${label} · ${days.at(0)?.date} – ${days.at(-1)?.date}`,
  };
  return (
    <div className={styles.github} data-calendar={state}>
      <header>
        <strong>TELEMETRY ::{days.length ? "LIVE" : state === "loading" ? "…" : "OFF"}</strong>
        <span className={styles.led} aria-hidden />
      </header>
      <dl className={styles.readout}>
        <div><dt>{id ? "LOKAL" : "LOCAL"}</dt><dd><BandungTime /></dd></div>
        <div className={styles.coordinates} title="Bandung, Indonesia">
          <dt>POS</dt><dd>S 06°54′44″ / E 107°36′24″</dd>
        </div>
        <div><dt>GITHUB</dt><dd>
          <a href={SITE_META.github} target="_blank" rel="noopener noreferrer">@herkkyy ↗</a>
        </dd></div>
        <div>
          <dt>{id ? "KONTRIB" : "CONTRIB"}</dt>
          <dd data-contributions={year} title={id ? "Kontribusi selama 365 hari terakhir" : "Contributions over the last 365 days"}>
            {typeof calendar === "string" ? "––" : total.toLocaleString(id ? "id-ID" : "en-US")}
            {year !== undefined && (id ? "/TH" : "/YR")}
          </dd>
        </div>
      </dl>
      <p role="status" className={days.length ? "sr-only" : styles.notice}>{messages[state]}</p>
      {!!days.length && <div className={styles.days} aria-hidden>
        {days.map(({ date, count }) => {
          const level = count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 7 ? 3 : 4;
          return <i key={date} title={`${date} · ${count} ${label}`}
            data-day={date} data-count={count} data-level={level} />;
        })}
      </div>}
    </div>
  );
}

export type ActivitySelection = { source: "roles" | "github"; selected: number };

export function Activity({ lang, focused, selection, onSelect }: {
  lang: Lang;
  focused: boolean;
  selection: ActivitySelection;
  onSelect: (next: ActivitySelection) => void;
}) {
  const id = lang === "id";
  const { source, selected } = selection;
  const github = source === "github";
  const [switched, setSwitched] = useState(false);
  const title = id ? "Organisasi" : "Organizations";
  const period = id ? "Jul 2025 – Des 2026" : "Jul 2025 – Dec 2026";
  return (
    <div className={styles.activity} data-expanded={focused} data-source={source} data-switched={switched || undefined}>
      {focused && <button type="button" data-activity-toggle className={styles.swap}
        aria-label={github ? title : "GitHub"} onClick={() => {
          setSwitched(true);
          onSelect({ source: github ? "roles" : "github", selected });
        }}>
        {github ? <><span className={styles.long}>{title}</span><span className={styles.short}>Org.</span></> : "GitHub"} <span aria-hidden>⇄</span>
      </button>}
      {github ? <Contributions lang={lang} /> : <>
        <header><strong>{title}</strong><span>{period}</span></header>
        <div className={styles.chart}>
          {rows.map(({ name, periods }, index) => (
            <button key={name} type="button" aria-pressed={index === selected}
              onClick={() => onSelect({ source, selected: index })}>
              <span>{name}</span>
              {months.map(({ value, label }, col) => {
                const active = periods.some(([start, end]) => value >= start && value <= end);
                const date = label[id ? 1 : 0];
                return <i key={value} data-month={value} data-active={active}
                  style={{ "--delay": `${col * 9 + index * 16}ms` } as CSSProperties} title={name + " · " + date}>
                  {active && <span className="sr-only">{date} </span>}
                </i>;
              })}
            </button>
          ))}
        </div>
        <Roles row={rows[selected]} lang={lang} />
      </>}
    </div>
  );
}
