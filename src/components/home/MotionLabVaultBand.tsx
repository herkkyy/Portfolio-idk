"use client";

import Image from "next/image";
import { BrandIcon } from "@/components/BrandIcon";
import { useUi } from "@/context/UiContext";
import type { SiteDictionary } from "@/data/types";

export function MotionLabVaultBand({ dict }: { dict: SiteDictionary }) {
  const { openReel } = useUi();
  const { motionlab } = dict;

  return (
    <section id="motionlab" className="band band--charcoal vault-band">
      <div className="band-head">
        <h2 className="band-title" data-split="lines">
          {motionlab.heading}
        </h2>
        <p className="band-meta">{motionlab.roleLine}</p>
      </div>

      <div className="vault-scope" data-reveal="fade">
        <p>{motionlab.scopeSummary}</p>
        <span className="vault-rule">{motionlab.posterRuleNote}</span>
      </div>

      <div className="vault-grid">
        {motionlab.reels.map((reel, idx) => (
          <button
            key={reel.id}
            type="button"
            onClick={() => openReel(motionlab.reels, idx)}
            className={`vault-card ${
              reel.aspect === "9:16" ? "vault-card--vertical" : ""
            }`}
            data-reveal="up"
          >
            <div className="vault-card__media">
              {reel.aspect === "9:16" ? (
                <Image
                  src={reel.poster}
                  alt=""
                  aria-hidden="true"
                  width={360}
                  height={640}
                  sizes="(max-width: 960px) 50vw, 25vw"
                  className="vault-card__ambient"
                />
              ) : null}
              <Image
                src={reel.poster}
                alt={reel.title}
                width={reel.aspect === "9:16" ? 720 : 1280}
                height={reel.aspect === "9:16" ? 1280 : 720}
                sizes="(max-width: 960px) 94vw, 46vw"
                className="vault-card__img"
              />
              <div className="vault-card__badges">
                <span className="vault-tag">{reel.aspect}</span>
                <span className="vault-tag">{reel.duration}</span>
                <span className="vault-tag">
                  {reel.audio ? motionlab.audioTag : motionlab.silentTag}
                </span>
              </div>
              <span className="vault-card__play">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M2.5 1.8l8 4.2-8 4.2V1.8z" />
                </svg>
                <span>{motionlab.playLabel}</span>
              </span>
            </div>

            <div className="vault-card__body">
              <span className="vault-card__campaign">
                {reel.campaign} · {reel.resolution}
              </span>
              <h3 className="vault-card__title">{reel.title}</h3>
              <p className="vault-card__hook">{reel.hook}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="vault-tools" data-reveal="up">
        <p className="vault-tools__title">{motionlab.toolsHeading}</p>
        <div className="vault-tools__grid">
          {motionlab.tools.map((tool) => (
            <div key={tool.key} className="tool-card">
              <div className="tool-card__head">
                <BrandIcon brand={tool.key} size={18} />
                <span>{tool.name}</span>
              </div>
              <span className="tool-card__role">{tool.classification}</span>
              <p className="tool-card__detail">{tool.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
