import Link from "next/link";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

export function ApproachBand({ dict }: { dict: SiteDictionary }) {
  const isId = dict.lang === "id";

  return (
    <section className="approach-band" data-reveal="up">
      <div className="approach-band__inner">
        <span className="approach-band__kicker">{dict.approach.kicker}</span>

        <div className="approach-band__body">
          <p className="approach-band__statement">
            {dict.approach.statement}{" "}
            <span className="approach-band__accent">{dict.approach.accent}</span>
          </p>

          <div className="approach-band__links">
            <Link
              href={prefixPath(dict.lang, "/work/warehouse-track")}
              className="inline-route-link"
            >
              {isId ? "15-tabel ERD WMS" : "15-table WMS schema"}
            </Link>
            <Link
              href={prefixPath(dict.lang, "/work/careercode")}
              className="inline-route-link"
            >
              {isId ? "Pitch CareerCode.id" : "CareerCode.id pitch"}
            </Link>
            <Link
              href={prefixPath(dict.lang, "/motionlab")}
              className="inline-route-link"
            >
              {isId ? "Panggung PR MotionLab" : "MotionLab PR stage"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
