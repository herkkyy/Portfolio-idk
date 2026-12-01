import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/data/site";

export const metadata: Metadata = {
  title: "404 · Record Not Found",
  description: "The requested record does not exist in Rizky Ananda Herly's portfolio index.",
};

export default function NotFound() {
  const n = getDictionary("en").notFound;
  return (
    <section className="not-found-section band--paper">
      <title>404 · Record Not Found | Rizky Ananda Herly</title>
      <p style={{ fontFamily: "var(--f-mono)", fontSize: "0.78rem", color: "var(--cobalt)" }}>
        {n.code}
      </p>
      <h1 className="case-head-title">{n.title}</h1>
      <p className="about-home-body">{n.body}</p>
      <div>
        <Link href="/" className="btn-fill" data-fill>
          <span className="btn-fill__bg" aria-hidden="true" />
          <span>{n.cta} →</span>
        </Link>
      </div>
    </section>
  );
}
