"use client";
import { useState } from "react";
import type { Photo } from "@/lib/types";

export function Gallery({ photos, name, allLabel }: { photos: Photo[]; name: string; allLabel: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!photos.length) return <div className="aspect-[16/7] rounded-3xl bg-soft" />;
  const main = photos.slice(0, 5);
  return (
    <>
      <div className="relative grid gap-2 overflow-hidden rounded-3xl sm:grid-cols-4 sm:grid-rows-2" style={{ aspectRatio: "16/7" }}>
        {main.map((p, i) => (
          <button
            key={p.url}
            type="button"
            onClick={() => setOpen(i)}
            className={`${i === 0 ? "sm:col-span-2 sm:row-span-2" : "hidden sm:block"} h-full w-full overflow-hidden bg-soft`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt={`${name} ${i + 1}`} className="h-full w-full object-cover hover:opacity-90" loading={i ? "lazy" : "eager"} />
          </button>
        ))}
        <button type="button" onClick={() => setOpen(0)} className="absolute right-3 bottom-3 chip bg-white font-medium shadow">
          ▦ {allLabel} ({photos.length})
        </button>
      </div>
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90" onClick={() => setOpen(null)}>
          <button className="absolute top-4 right-5 text-3xl text-white" aria-label="close">×</button>
          <button
            className="absolute left-2 p-4 text-4xl text-white"
            onClick={(e) => (e.stopPropagation(), setOpen((open - 1 + photos.length) % photos.length))}
            aria-label="prev"
          >
            ‹
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[open].url} alt={`${name} ${open + 1}`} className="max-h-[88vh] max-w-[92vw] object-contain" onClick={(e) => e.stopPropagation()} />
          <button
            className="absolute right-2 p-4 text-4xl text-white"
            onClick={(e) => (e.stopPropagation(), setOpen((open + 1) % photos.length))}
            aria-label="next"
          >
            ›
          </button>
          <span className="absolute bottom-4 text-sm text-white/80">
            {open + 1} / {photos.length}
          </span>
        </div>
      )}
    </>
  );
}
