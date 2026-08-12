"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

export interface GalleryImage {
  id: number;
  originalName: string;
}

const src = (id: number) => `/api/documents/${id}?view=1`;

export function ImageGallery({
  images,
  onDelete,
}: {
  images: GalleryImage[];
  onDelete?: (id: number) => void;
}) {
  const [idx, setIdx] = useState<number | null>(null);
  // Portal (body'ga chiqarish) faqat mijoz tomonida ishlashi uchun
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setIdx(null), []);
  const prev = useCallback(
    () => setIdx((i) => (i === null ? i : (i + images.length - 1) % images.length)),
    [images.length]
  );
  const next = useCallback(
    () => setIdx((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [idx, close, prev, next]);

  if (images.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
        {images.map((im, i) => (
          <div
            key={im.id}
            className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 shadow-sm dark:border-slate-700"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src(im.id)}
              alt={im.originalName}
              onClick={() => setIdx(i)}
              className="h-full w-full cursor-pointer object-cover transition-transform duration-300 ease-out group-hover:scale-110"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            {onDelete ? (
              <button
                onClick={() => onDelete(im.id)}
                className="absolute right-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white opacity-0 transition hover:bg-red-600 group-hover:opacity-100"
                aria-label="delete"
              >
                ✕
              </button>
            ) : null}
          </div>
        ))}
      </div>

      {idx !== null && mounted
        ? createPortal(
        <div
          className="lb-overlay fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <button
            onClick={close}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-2xl text-white transition hover:bg-white/25"
            aria-label="close"
          >
            ✕
          </button>

          {images.length > 1 ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute left-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/25"
              aria-label="prev"
            >
              ‹
            </button>
          ) : null}

          {/* key={idx} — har almashganda animatsiya qayta ishlaydi */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={idx}
            src={src(images[idx].id)}
            alt={images[idx].originalName}
            onClick={(e) => e.stopPropagation()}
            className="lb-img max-h-[86vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
          />

          {images.length > 1 ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute right-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/25"
              aria-label="next"
            >
              ›
            </button>
          ) : null}

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-4 py-1.5 text-sm text-white/90">
            {images[idx].originalName} · {idx + 1}/{images.length}
          </div>
        </div>,
            document.body
          )
        : null}
    </>
  );
}
