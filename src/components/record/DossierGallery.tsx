"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { useUi } from "@/context/UiContext";
import type { Lang } from "@/data/types";
import type { getDocumentation } from "@/data/documentation";
import styles from "./Reader.module.css";

type Photos = ReturnType<typeof getDocumentation>;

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
        sizes={full ? undefined : "(max-width: 720px) 90vw, 660px"}
        loading={full ? "eager" : "lazy"}
        decoding="async"
        onError={() => retried ? setFailed(true) : setRetried(true)}
      />
    </picture>
  );
}

function GalleryPhoto({ photo, lang }: { photo: Photos[number]; lang: Lang }) {
  const { cmdkOpen } = useUi();
  const [open, setOpen] = useState(false);
  const id = lang === "id";

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <figure className={styles.photo} data-portrait={photo.ratio < 1 || undefined}>
        <Dialog.Trigger
          type="button"
          data-dossier-photo={photo.id}
          aria-label={`${id ? "Perbesar" : "Enlarge"} ${photo.caption}`}
          style={{ aspectRatio: photo.ratio }}
        >
          <Photo photo={photo} lang={lang} />
        </Dialog.Trigger>
        <figcaption>{photo.caption}</figcaption>
      </figure>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.scrim} data-lenis-prevent>
          <Dialog.Content
            className={styles.viewer}
            data-photo-viewer={photo.id}
            aria-describedby={undefined}
            onEscapeKeyDown={(event) => {
              event.preventDefault();
              if (!cmdkOpen) setOpen(false);
            }}
          >
            <Photo photo={photo} lang={lang} full />
            <Dialog.Title>{photo.caption}</Dialog.Title>
            <Dialog.Close type="button" aria-label={id ? "Tutup foto" : "Close photo"}>×</Dialog.Close>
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
            {group.map((photo) => <GalleryPhoto key={photo.id} photo={photo} lang={lang} />)}
          </div>
        </div>
      ))}
    </section>
  );
}
