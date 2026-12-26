"use client";
import { useEffect, useRef, useState } from "react";

// Files in /public/hero are cached for a year: a new video needs a new name here.
export const HERO_VIDEO = "/hero/mare-1";
const WIDE = "(min-width: 768px)";

/**
 * Background video of the home page. The page opens with a light still (the video's first frame); the film is
 * fetched only when everything else has loaded, and not at all on slow connections, with data saving or reduced motion.
 */
export function HeroVideo({ pause, play }: { pause: string; play: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [shown, setShown] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (net?.saveData || (net?.effectiveType && net.effectiveType !== "4g") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const start = () => {
      timer = setTimeout(() => setSrc(`${HERO_VIDEO}-${matchMedia(WIDE).matches ? "wide" : "phone"}.mp4`), 300);
    };
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("load", start);
    };
  }, []);

  // Plays only while it is on screen, to spare the phone's battery.
  useEffect(() => {
    const el = video.current;
    if (!src || !el) return;
    if (stopped) return el.pause();
    const seen = new IntersectionObserver(([e]) => {
      // A phone in power saving mode refuses to play: the still stays.
      if (e.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [src, stopped]);

  return (
    <>
      <picture>
        <source media={WIDE} srcSet={`${HERO_VIDEO}-wide.webp`} />
        <img src={`${HERO_VIDEO}-phone.webp`} alt="" fetchPriority="high" className="hero-media" />
      </picture>
      {src && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          tabIndex={-1}
          onPlaying={() => setShown(true)}
          className={`hero-media transition-opacity duration-500 ${shown ? "" : "opacity-0"}`}
        />
      )}
      <div className="hero-shade absolute inset-0" />
      {shown && (
        <button type="button" onClick={() => setStopped(!stopped)} aria-label={stopped ? play : pause} className="absolute top-2 right-2 flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/55">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden><path d={stopped ? "M8 5v14l11-7z" : "M7 5h4v14H7zM13 5h4v14h-4z"} /></svg>
        </button>
      )}
    </>
  );
}
