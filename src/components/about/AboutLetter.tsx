import Link from "next/link";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { getExperienceDossierBooks } from "@/data/dossiers";
import type { Lang } from "@/data/types";
import { InkSignature } from "@/components/record/InkSignature";
import styles from "./AboutDesk.module.css";

export type Panel = "letter" | "experience" | "awards";

function Experience({ lang }: { lang: Lang }) {
  const id = lang === "id";
  const groups = [
    { title: id ? "Magang" : "Internships", rows: ["produktifkuy", "motionlab:1"] },
    { title: id ? "Asisten praktikum" : "Teaching assistantships", rows: ["eisd-practicum", "daspro-sql"] },
    { title: id ? "Organisasi & laboratorium" : "Organizations & labs",
      rows: ["motionlab:4", "motionlab:3", "eisd-hrd", "cci", "sre:0", "sre:1"] },
  ];
  const books = getExperienceDossierBooks(lang);
  return (
    <>
      <h2 id="desk-panel-title">{id ? "Pengalaman" : "Experience"}</h2>
      <table className={styles.history}>
        <thead>
          <tr>
            <th scope="col">{id ? "Organisasi" : "Organization"}</th>
            <th scope="col">{id ? "Peran" : "Role"}</th>
            <th scope="col">{id ? "Periode" : "Period"}</th>
          </tr>
        </thead>
        {groups.map(({ title, rows }) => (
          <tbody key={title}>
            <tr><th colSpan={3} scope="rowgroup">{title}</th></tr>
            {rows.map((key) => {
              const [slug, index] = key.split(":");
              const book = books.find((item) => item.slug === slug)!;
              const chapter = book.chapters[Number(index)];
              return (
                <tr key={key}>
                  <td>{book.org}</td>
                  <td>{chapter?.title.replace(/^\d+ · /, "") || book.role}
                    {chapter?.statusLabel && <small>{chapter.statusLabel}</small>}
                  </td>
                  <td>{chapter?.period || book.period}</td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
      <a href={SITE_META.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
    </>
  );
}

export function AboutLetter({ lang, panel }: { lang: Lang; panel: Panel }) {
  const id = lang === "id";
  const dict = getDictionary(lang);
  const bio = dict.aboutPage;
  if (panel === "experience") return <Experience lang={lang} />;
  if (panel === "awards") {
    const award = dict.ledger.orgGroups.find((item) => item.id === "motionlab")!.records[2];
    return (
      <>
        <h2 id="desk-panel-title">{id ? "Pencapaian" : "Awards"}</h2>
        <p>{award.period}</p>
        <h3>ObatIn · {id ? "Juara 1" : "1st place"}, MotionHack 5.0</h3>
        <p>{award.detail}</p>
        <Link href={prefixPath(lang, "/work/obatin")}>
          {id ? "Baca studi kasus ObatIn" : "Read the ObatIn case study"}
        </Link>
      </>
    );
  }
  return (
    <>
      <h2 id="desk-panel-title">{id ? "Halo, saya Rizky." : "Hi, I’m Rizky."}</h2>
      <p>{bio.lead}</p>
      {bio.paragraphs.map((text) => <p key={text}>{text}</p>)}
      <p>{bio.guardrailBody}</p>
      <p className={styles.education}>
        <strong>{bio.educationDegree}, {bio.educationSchool}</strong>
        <br />{bio.educationLocation}
      </p>
      <div className={styles.sign}>
        {id ? "Salam," : "Sincerely,"}
        <InkSignature lang={lang} />
      </div>
    </>
  );
}
