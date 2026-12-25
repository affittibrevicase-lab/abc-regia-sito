"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Pic } from "@/components/Pic";
import type { Photo } from "@/lib/types";

type Labels = { all: string; prev: string; next: string; close: string };

/** Phones swipe through the photos in place; wide screens show five of them. A tap opens the full-screen viewer. */
export function Gallery({ photos, name, labels }: { photos: Photo[]; name: string; labels: Labels }) {
  const [open, setOpen] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  if (!photos.length) return null;
  const five = photos.length >= 5;
  return (
    <>
      <div className="relative">
        <div
          className={`no-bar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto bg-tint md:aspect-[2/1] md:gap-2 md:overflow-hidden md:rounded-2xl md:bg-transparent ${five ? "md:grid md:grid-cols-4 md:grid-rows-2" : ""}`}
          onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {photos.map((p, i) => (
            <button
              key={p.url}
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`${name}, ${i + 1}`}
              className={`relative h-full w-full shrink-0 snap-center snap-always overflow-hidden bg-tint ${i === 0 && five ? "md:col-span-2 md:row-span-2" : ""} ${i >= (five ? 5 : 1) ? "md:hidden" : ""}`}
            >
              {/* The next photo is loaded before the swipe reaches it. */}
              {(i < 5 || i <= at + 2) && <Pic src={p.url} alt="" first={i === 0} sizes={i === 0 ? "(min-width: 768px) 560px, 65vw" : "(min-width: 768px) 280px, 65vw"} className="object-cover md:hover:opacity-90" />}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setOpen(at)} className="absolute right-3 bottom-3 flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 text-[15px] font-semibold shadow-md">
          <Icon name="photos" />
          <span className="md:hidden">{at + 1} / {photos.length}</span>
          <span className="hidden md:inline">{labels.all} ({photos.length})</span>
        </button>
      </div>
      {open !== null && <Viewer photos={photos} name={name} labels={labels} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Viewer({ photos, name, labels, start, onClose }: { photos: Photo[]; name: string; labels: Labels; start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(start);
  const go = (i: number) => {
    const el = strip.current;
    if (el) el.scrollTo({ left: Math.max(0, Math.min(photos.length - 1, i)) * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    dialog.current?.showModal();
    const el = strip.current;
    if (el) el.scrollLeft = start * el.clientWidth;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [start]);

  const arrow = "absolute top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink disabled:opacity-30 md:flex";
  return (
    <dialog
      ref={dialog}
      aria-label={name}
      onClose={onClose}
      onKeyDown={(e) => (e.key === "ArrowRight" ? go(at + 1) : e.key === "ArrowLeft" && go(at - 1))}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#0b1220] text-white"
    >
      <div
        ref={strip}
        className="no-bar flex h-full snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {photos.map((p, i) => (
          <div key={p.url} className="relative h-full w-full shrink-0 snap-center snap-always">
            {Math.abs(i - at) <= 2 && <Pic src={p.url} alt={`${name}, ${i + 1}`} first={i === at} sizes="100vw" className="object-contain" />}
          </div>
        ))}
      </div>
      <p className="absolute top-0 left-4 flex h-16 items-center font-semibold">{at + 1} / {photos.length}</p>
      <button type="button" aria-label={labels.close} onClick={() => dialog.current?.close()} className="absolute top-2 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink">
        <svg viewBox="0 0 24 24" className="h-6 w-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      <button type="button" aria-label={labels.prev} disabled={at === 0} onClick={() => go(at - 1)} className={`${arrow} left-4`}><Icon name="arrow" className="h-6 w-6 rotate-180" /></button>
      <button type="button" aria-label={labels.next} disabled={at === photos.length - 1} onClick={() => go(at + 1)} className={`${arrow} right-4`}><Icon name="arrow" className="h-6 w-6" /></button>
    </dialog>
  );
}
