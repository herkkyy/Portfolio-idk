import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/engine/env";
import { attachField } from "./fieldMotion";
import styles from "./Work.module.css";

interface Project {
  title: string;
  tags: [string, string];
  href: string;
  poster: string;
  video?: string;
  cta: string;
}

function subscribe(listener: () => void) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener("change", listener);
  return () => motion.removeEventListener("change", listener);
}

function Preview({ items, active }: { items: Project[]; active: number }) {
  const [loaded, setLoaded] = useState<number[]>([]);
  const [frame, setFrame] = useState({ current: active, beneath: active });
  if (loaded.includes(active) && active !== frame.current) {
    setFrame({ current: active, beneath: frame.current });
  }

  return (
    <div className={styles.preview} data-preview aria-hidden="true">
      <div className={styles.media} data-work-media>
        {items.map(({ href, poster }, index) => (
          <Image
            key={href}
            src={poster}
            unoptimized
            alt=""
            width={1280}
            height={720}
            loading="eager"
            fetchPriority={active === index ? "high" : "auto"}
            draggable={false}
            data-visible={frame.current === index}
            data-beneath={frame.beneath === index}
            onLoad={() => setLoaded((ready) => [...ready, index])}
            onError={(event) => {
              event.currentTarget.hidden = true;
              setLoaded((ready) => [...ready, index]);
            }}
          />
        ))}
        <span>{items[active].title}</span>
      </div>
      <span className={styles.mobileCategory}>{items[active].tags[0]}</span>
    </div>
  );
}

export function ProjectField({ mode, items, active, onSelect, heading }: {
  mode: "list" | "grid";
  items: Project[];
  active: number;
  onSelect: (index: number) => void;
  heading: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const selection = useRef(active);
  const reduced = useSyncExternalStore(subscribe, prefersReducedMotion, () => true);
  const grid = mode === "grid";

  useLayoutEffect(() => {
    selection.current = active;
  }, [active]);

  useLayoutEffect(() => {
    if (stage.current) return attachField(stage.current, grid, reduced, selection.current, onSelect);
  }, [grid, onSelect, reduced]);

  return (
    <div
      ref={stage}
      className={`${styles.stage} ${styles[mode]} ${reduced ? styles.calm : styles.loop}`}
      data-lenis-prevent
      data-pulse-on-tap
      onDragStart={(event) => event.preventDefault()}
    >
      <h1 className="sr-only">{heading}</h1>
      <div className={styles.field} data-work-field>
        {items.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            draggable={false}
            className={`${styles.link} ${grid ? "work-gallery-card" : "work-clean-row"}`}
            data-work-item={index}
            data-video={item.video}
            aria-label={`${item.title}: ${item.cta}`}
          >
            <span className={styles.face} data-work-face>
              <span className={styles.content}>
                {grid && (
                  <span className={styles.media} data-work-media>
                    <Image
                      src={item.poster}
                      alt=""
                      width={1280}
                      height={720}
                      draggable={false}
                      unoptimized
                      loading="eager"
                      fetchPriority={active === index ? "high" : "auto"}
                    />
                  </span>
                )}
                <span className={styles.caption}>
                  <span className={styles.name}>{item.title}</span>
                  <span className={styles.category}>{item.tags[0]}</span>
                </span>
              </span>
            </span>
          </Link>
        ))}
      </div>
      {!grid && <Preview active={active} items={items} />}
    </div>
  );
}
