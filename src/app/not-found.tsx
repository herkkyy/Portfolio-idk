import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/data/site";

export const metadata: Metadata = {
  title: "404 · Record Not Found",
  description:
    "The requested record does not exist in Rizky Ananda Herly's portfolio index.",
};

export default function NotFound() {
  const n = getDictionary("en").notFound;
  return (
    <section className="page-container not-found-section">
      <title>404 · Record Not Found | Rizky Ananda Herly</title>
      <p className="page-head__kicker">{n.code}</p>
      <h1 className="case-head-title">{n.title}</h1>
      <p className="case-head-sub">{n.body}</p>
      <div style={{ marginTop: "1.5rem" }}>
        <Link href="/" className="btn-fill" data-fill>
          <span className="btn-fill__bg" aria-hidden="true" />
          <span>{n.cta}</span>
        </Link>
      </div>
    </section>
  );
}
