"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryItem } from "@/lib/gallery";

/** Grille de photos + agrandissement plein écran (flèches clavier, Échap, glisser sur mobile) */
export default function Gallery({ items }: { items: GalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);

  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const go = useCallback((step: number) => setIndex((i) => (i === null ? i : (i + step + items.length) % items.length)), [items.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!dialog.current?.open) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const current = index === null ? null : items[index];

  return (
    <>
      <ul className="gal2">
        {items.map((it, i) => (
          <li key={it.title + i} className={it.src.height > it.src.width ? "tall" : undefined}>
            <button type="button" onClick={() => open(i)} aria-label={`Agrandir : ${it.title}`}>
              <Image src={it.src} alt={it.alt} fill sizes="(max-width: 520px) 100vw, (max-width: 900px) 50vw, 33vw" placeholder="blur" />
              <span className="gal2-cap">
                <span>{String(i + 1).padStart(2, "0")}</span>
                {it.title}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="lb"
        aria-label="Photo agrandie"
        onClose={() => setIndex(null)}
        onClick={(e) => e.target === e.currentTarget && close()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {current && (
          <figure>
            <div className="lb-img">
              <Image src={current.src} alt={current.alt} fill sizes="100vw" placeholder="blur" />
            </div>
            <figcaption>
              <span>
                {index! + 1} / {items.length}
              </span>
              {current.title}
            </figcaption>
          </figure>
        )}
        <button type="button" className="lb-close" onClick={close} aria-label="Fermer">
          ×
        </button>
        <button type="button" className="lb-nav prev" onClick={() => go(-1)} aria-label="Photo précédente">
          ←
        </button>
        <button type="button" className="lb-nav next" onClick={() => go(1)} aria-label="Photo suivante">
          →
        </button>
      </dialog>
    </>
  );
}
