import Image from "next/image";
import Link from "next/link";
import { ViewportVideo } from "@/components/ViewportVideo";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

export function SelectedWorkBand({ dict }: { dict: SiteDictionary }) {
  const pitch = dict.pitch;
  const coverSlide = pitch.slides[0];

  return (
    <section id="work" className="home-work-section">
      <div className="section-bar" data-reveal="up">
        <div>
          <span className="section-bar__kicker">02 · {dict.nav.work}</span>
          <h2 className="section-bar__title">{dict.workHeading}</h2>
        </div>
        <Link
          href={prefixPath(dict.lang, "/work")}
          className="inline-route-link"
        >
          {dict.workView.allWorkCta}
        </Link>
      </div>

      <div className="showcase-grid">
        {dict.projects.map((p, idx) => (
          <Link
            key={p.slug}
            href={prefixPath(dict.lang, `/work/${p.slug}`)}
            className="lab-card"
            data-reveal="up"
          >
            <div className="lab-card__media">
              <ViewportVideo
                src={p.video}
                poster={p.poster}
                alt={`${p.title}: ${p.subtitle}`}
                priority={idx === 0}
              />
              <span className="lab-card__num" aria-hidden="true">
                {p.index}
              </span>
            </div>

            <div className="lab-card__foot">
              <div className="lab-card__title-row">
                <h3 className="lab-card__title">{p.title}</h3>
                <div className="lab-card__tags" aria-hidden="true">
                  {p.cardTags.map((tag) => (
                    <span key={tag} className="lab-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <p className="lab-card__line">{p.cardLine}</p>
            </div>
          </Link>
        ))}

        {/* 04 CareerCode.id concise preview card -> opens /work/careercode for full slides */}
        <Link
          href={prefixPath(dict.lang, "/work/careercode")}
          className="lab-card lab-card--pitch"
          data-reveal="up"
        >
          <div className="lab-card__media">
            <Image
              src={coverSlide.src}
              alt={`${pitch.title}: ${pitch.badge}`}
              width={coverSlide.width}
              height={coverSlide.height}
              sizes="(max-width: 900px) 94vw, 46vw"
              className="lab-card__img"
            />
            <span className="lab-card__num" aria-hidden="true">
              04
            </span>
          </div>

          <div className="lab-card__foot">
            <div className="lab-card__title-row">
              <h3 className="lab-card__title">{pitch.title}</h3>
              <div className="lab-card__tags" aria-hidden="true">
                {pitch.cardTags.map((tag) => (
                  <span key={tag} className="lab-tag lab-tag--spot">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <p className="lab-card__line">{pitch.cardLine}</p>
          </div>
        </Link>
      </div>
    </section>
  );
}
