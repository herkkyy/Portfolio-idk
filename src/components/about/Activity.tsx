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
type Calendar = "loading" | "failed" | "disconnected" | "limited" | Day[];

function Contributions({ lang }: { lang: Lang }) {
  const [calendar, setCalendar] = useState<Calendar>("loading");
  const id = lang === "id";
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const response = await fetch("/api/github", { signal });
        if (!response.ok) {
          setCalendar(response.status === 429 ? "limited" : "failed");
          return;
        }
        const { days } = await response.json();
        setCalendar(days === null ? "disconnected" : Array.isArray(days) ? days : "failed");
      } catch {
        if (!signal.aborted) setCalendar("failed");
      }
    }
    load();
    return () => controller.abort();
  }, []);
  const messages = {
    loading: id ? "Memuat kontribusi…" : "Loading contributions…",
    failed: id ? "Kontribusi gagal dimuat." : "Couldn’t load contributions.",
    limited: id ? "Batas permintaan GitHub tercapai." : "GitHub’s request limit was reached.",
    disconnected: id ? "Kalender GitHub belum terhubung." : "GitHub calendar isn’t connected.",
  };
  const days = Array.isArray(calendar) ? calendar : [];
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const label = id ? "kontribusi" : "contributions";
  return (
    <div className={styles.github} data-calendar={typeof calendar === "string" ? calendar : total ? "ready" : "empty"}>
      <p role="status">{typeof calendar === "string" ? messages[calendar] : total
        ? `${total} ${label} · ${days[0].date} – ${days[days.length - 1].date}`
        : id ? "Belum ada kontribusi pada periode ini." : "No contributions in this period."}</p>
      {!!days.length && <div className={styles.days}>
        {days.map(({ date, count }, index) => {
          const description = `${date} · ${count} ${label}`;
          return <i key={date} title={description} data-day={date} data-count={count}
            style={{ opacity: count ? Math.min(.46 + Math.log2(count) * .15, 1) : .14,
              "--delay": `${Math.floor(index / 7) * 8 + index % 7 * 15}ms` } as CSSProperties}>
            <span className="sr-only">{description}</span>
          </i>;
        })}
      </div>}
      <a href={SITE_META.github} target="_blank" rel="noopener noreferrer">github.com/herkkyy ↗</a>
    </div>
  );
}

export function Activity({ lang, focused }: { lang: Lang; focused: boolean }) {
  const id = lang === "id";
  const [github, setGithub] = useState(false);
  const [selected, setSelected] = useState(2);
  const title = id ? "Organisasi" : "Organizations";
  const period = id ? "Jul 2025 – Des 2026" : "Jul 2025 – Dec 2026";
  return (
    <div className={styles.activity} data-expanded={focused}>
      <header>
        {focused ? <div className={styles.sources}>
          <button type="button" aria-pressed={!github} onClick={() => setGithub(false)}>{title}</button>
          <button type="button" aria-pressed={github} data-activity-toggle onClick={() => setGithub(true)}>GitHub</button>
        </div> : <strong>{title}</strong>}
        {!github && <span>{period}</span>}
      </header>
      {github ? <Contributions lang={lang} /> : <>
        <div className={styles.chart}>
          {rows.map(({ name, periods }, index) => (
            <button key={name} type="button" aria-pressed={focused && index === selected}
              onClick={() => setSelected(index)}>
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
        {focused ? <Roles row={rows[selected]} lang={lang} />
          : <footer>{id ? "Masa aktif per bulan" : "Active months"}</footer>}
      </>}
    </div>
  );
}
