"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { useUi } from "@/context/UiContext";
import type { Lang } from "@/data/types";
import type { getDocumentation } from "@/data/documentation";
import styles from "./Reader.module.css";

type Photos = ReturnType<typeof getDocumentation>;

const previewFocus: Record<string, string> = {
  "motion-pitch": "left center",
  "sre-team": "50% 66%",
};

const mounted = new Set(["eisd-team", "sre-pair", "sre-collage"]);

function Photo({ photo, lang, full = false }: {
  photo: Photos[number]; lang: Lang; full?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [retried, setRetried] = useState(false);
  if (failed) {
    return (
      <span role="status" className={styles.failed}>
        {lang === "id" ? "Foto gagal dimuat." : "Photo unavailable."} {photo.alt}
      </span>
    );
  }

  return (
    <picture>
      <img
        alt={photo.alt} width={photo.width} height={photo.height}
        src={retried ? photo.thumb : full ? photo.full : photo.src}
        srcSet={retried || full ? undefined : photo.srcSet}
        sizes={full ? undefined : mounted.has(photo.id) ? "(max-width: 720px) 42vw, 320px" : "(max-width: 720px) 90vw, 664px"}
        style={full || mounted.has(photo.id) ? undefined : { objectPosition: previewFocus[photo.id] ?? photo.focus }}
        loading={full ? "eager" : "lazy"}
        decoding="async"
        onError={() => retried ? setFailed(true) : setRetried(true)}
      />
    </picture>
  );
}

function GalleryPhoto({ photo, photos, lang }: { photo: Photos[number]; photos: Photos; lang: Lang }) {
  const { cmdkOpen } = useUi();
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? photo : photos[index];
  const id = lang === "id";
  const step = (by: number) => setIndex((value) => value === null ? null : (value + by + photos.length) % photos.length);

  return (
    <Dialog.Root open={index !== null} onOpenChange={(open) => setIndex(open ? photos.indexOf(photo) : null)}>
      <figure className={styles.photo} data-mounted={mounted.has(photo.id) || undefined}>
        <Dialog.Trigger
          type="button"
          data-dossier-photo={photo.id}
          aria-label={`${id ? "Perbesar" : "Enlarge"} ${photo.caption}`}
        >
          <Photo photo={photo} lang={lang} />
        </Dialog.Trigger>
        <figcaption>{photo.caption}</figcaption>
      </figure>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.scrim} data-lenis-prevent>
          <Dialog.Content
            className={styles.viewer}
            data-photo-viewer={current.id}
            aria-describedby={undefined}
            onKeyDown={(event) => {
              if (cmdkOpen || photos.length < 2) return;
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              step(event.key === "ArrowLeft" ? -1 : 1);
            }}
            onEscapeKeyDown={(event) => {
              event.preventDefault();
              if (!cmdkOpen) setIndex(null);
            }}
          >
            <Photo key={current.id} photo={current} lang={lang} full />
            <Dialog.Title aria-live="polite">{current.caption}</Dialog.Title>
            {photos.length > 1 && index !== null && (
              <div className={styles.controls}>
                <button type="button" onClick={() => step(-1)} aria-label={id ? "Foto sebelumnya" : "Previous photo"}>←</button>
                <span>{index + 1} / {photos.length}</span>
                <button type="button" onClick={() => step(1)} aria-label={id ? "Foto berikutnya" : "Next photo"}>→</button>
              </div>
            )}
            <Dialog.Close type="button" className={styles.close} aria-label={id ? "Tutup foto" : "Close photo"}>×</Dialog.Close>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function DossierGallery({ photos, lang }: { photos: Photos; lang: Lang }) {
  const groups = new Map<string, Photos>();
  for (const photo of photos) {
    const group = groups.get(photo.title) ?? [];
    group.push(photo);
    groups.set(photo.title, group);
  }

  return (
    <section id="sec-artifacts" className={styles.gallery}>
      <h2 className="dossier-sec-heading">{lang === "id" ? "Dokumentasi" : "Documentation"}</h2>
      {Array.from(groups, ([title, group]) => (
        <div key={title}>
          {groups.size > 1 && <h3>{title}</h3>}
          <div className={styles.prints}>
            {group.map((photo) => <GalleryPhoto key={photo.id} photo={photo} photos={photos} lang={lang} />)}
          </div>
        </div>
      ))}
    </section>
  );
}
