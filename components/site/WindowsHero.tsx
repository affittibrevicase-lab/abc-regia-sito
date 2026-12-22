"use client";
import Link from "next/link";
import { useState } from "react";
import type { Copy } from "@/lib/copy";
import type { Season } from "@/lib/season";
import { SeaView } from "./SeaView";

export type HeroHome = {
  slug: string;
  name: string;
  comune: string;
  summary: string;
  sea: string | null;
  guests: string;
  rooms: string | null;
  price: string;
  view: string;
  url: string | null;
  position: string;
};

export function WindowsHero({ lang, c, homes, season: initial, search }: { lang: string; c: Copy; homes: HeroHome[]; season: Season; search: React.ReactNode }) {
  const [season, setSeason] = useState<Season>(initial);
  const [selected, setSelected] = useState(0);
  // The third window starts closed, so it is clear that shutters open.
  const [closed, setClosed] = useState<number[]>(homes.length > 3 ? [2] : []);
  const long = season === "lungo";
  const home = homes[selected];

  return (
    <section className={`scene ${long ? "scene-dusk" : ""}`}>
      <div className="mx-auto max-w-7xl px-4">
        <div className="scene-grid">
          <div className="shore pt-8 lg:pt-12">
            <SeaView />
            <div role="group" aria-label={c.tabs_label} className="flex w-full bg-cream p-1 sm:inline-flex sm:w-auto">
              {(["breve", "lungo"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={season === s}
                  onClick={() => setSeason(s)}
                  className={`min-h-11 flex-auto px-3 text-[15px] leading-tight sm:px-5 ${season === s ? "bg-night font-semibold text-white" : "text-ink"}`}
                >
                  {s === "breve" ? c.tab_short : c.tab_long}
                </button>
              ))}
            </div>
            <h1 className="mt-7 text-5xl leading-none text-balance sm:text-6xl">{long ? c.long_title : c.short_title}</h1>
            <p className="mt-4 max-w-md text-[17px]">{long ? c.long_sub : c.short_sub}</p>
          </div>

          <div className="house">
            <div className="windows">
              {homes.map((h, i) => {
                const open = closed.includes(i) ? "" : "open";
                return (
                  <button
                    key={h.slug}
                    type="button"
                    className="window"
                    aria-pressed={selected === i}
                    aria-label={`${c.open_window}: ${[h.name, h.view, h.sea, h.guests].filter(Boolean).join(", ")}`}
                    onClick={() => {
                      setSelected(i);
                      setClosed((x) => x.filter((k) => k !== i));
                    }}
                  >
                    <span className="frame">
                      <span className="pane">
                        {h.url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={h.url} alt="" style={{ objectPosition: h.position }} />
                        )}
                      </span>
                      <span className={`shutter left ${open}`} />
                      <span className={`shutter right ${open}`} />
                      <span className="flowers" />
                    </span>
                    <span className="caption">
                      <b>{h.view}</b>
                      <span className="facts">
                        {h.sea && <span>{h.sea}</span>}
                        <span>{h.guests}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {home && (
            <div className="scene-card mt-8 bg-cream p-6 text-ink lg:mt-0" aria-live="polite">
              <p className="text-[15px]">{home.comune}</p>
              <h2 className="mt-0.5 text-3xl leading-tight">{home.name}</h2>
              {home.summary && <p className="mt-2">{home.summary}</p>}
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
                {[home.sea, home.guests, home.rooms].map((f) => f && <span key={f}>{f}</span>)}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <strong className="text-lg">{long ? c.month_price : home.price}</strong>
                <Link href={long ? `/${lang}/affitti-lunghi?casa=${home.slug}` : `/${lang}/appartamenti/${home.slug}`} className="btn min-h-12 bg-sun text-ink hover:bg-[#ffd14f]">
                  {long ? c.book_winter : c.check_dates}
                </Link>
              </div>
            </div>
          )}
        </div>
        <div className="pt-8 pb-16">
          {!long && <div className="text-ink">{search}</div>}
          {!long && <Link href={`/${lang}/affitti-lunghi`} className="mt-5 inline-block font-semibold underline underline-offset-4">{c.winter_early}</Link>}
        </div>
      </div>
    </section>
  );
}
