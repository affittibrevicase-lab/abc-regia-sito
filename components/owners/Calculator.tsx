"use client";
import { useState } from "react";
import { estimateSeason, lastEstimate, SEASON_NIGHTS } from "@/lib/owners";
import type { OwnersCopy } from "@/lib/owners-copy";
import { eur } from "@/lib/pricing";
import type { Lang } from "@/lib/types";

/** Starting price per night by number of bedrooms. Only a starting point: the owner moves the slider. */
const START_PRICE = [70, 90, 120, 150];

export function Calculator({ lang, c }: { lang: Lang; c: OwnersCopy }) {
  const [rooms, setRooms] = useState(1);
  const [price, setPrice] = useState(START_PRICE[1]);
  const [nights, setNights] = useState(90);
  const e = estimateSeason(price * 100, nights);
  const money = (cents: number) => eur(Math.round(cents / 1000) * 1000, lang);
  const minus = [
    [c.calc_cleaning, e.cleaning, "bg-[#8fb3ea]"],
    [c.calc_portal, e.portal, "bg-[#5f6f8c]"],
    [c.calc_fee, e.fee, "bg-red"],
  ] as const;
  const range = "mt-1 h-11 w-full cursor-pointer accent-brand";

  return (
    <div className="grid overflow-hidden rounded-2xl border border-line lg:grid-cols-2">
      <div className="grid content-center gap-6 p-5 md:p-8">
        <fieldset>
          <legend className="label">{c.calc_rooms}</legend>
          <div className="grid grid-cols-4 gap-2">
            {[c.calc_studio, "1", "2", "3+"].map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={rooms === i}
                onClick={() => {
                  setRooms(i);
                  setPrice(START_PRICE[i]);
                }}
                className="min-h-12 rounded-xl border border-line px-1 font-semibold hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium text-muted">{c.calc_price}</span>
            <output className="text-xl font-bold">{eur(price * 100, lang)}</output>
          </span>
          <input type="range" min={40} max={300} step={5} value={price} onChange={(x) => setPrice(Number(x.target.value))} className={range} />
        </label>
        <label className="block">
          <span className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium text-muted">{c.calc_nights}</span>
            <output className="shrink-0 text-xl font-bold">{nights}</output>
          </span>
          <input type="range" min={10} max={SEASON_NIGHTS} value={nights} aria-valuetext={c.calc_of.replace("{n}", String(nights))} onChange={(x) => setNights(Number(x.target.value))} className={range} />
          <span className="text-sm text-muted">{c.calc_of.replace("{n}", String(nights))}</span>
        </label>
      </div>

      <div className="flex flex-col bg-soft p-5 md:p-8">
        <div aria-live="polite">
          <p className="font-medium text-muted">{c.calc_net}</p>
          <p className="text-[2.6rem] leading-tight font-bold text-brand md:text-6xl">≈ {money(e.net)}</p>
          <p className="text-muted">{c.calc_before}</p>
        </div>
        <div className="mt-5 flex h-4 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          <span className="bg-brand" style={{ flexGrow: e.net }} />
          {minus.map(([label, cents, color]) => <span key={label} className={color} style={{ flexGrow: cents }} />)}
        </div>
        <dl className="mt-4 divide-y divide-line">
          <div className="flex justify-between gap-4 py-2 font-semibold">
            <dt>{c.calc_gross}</dt>
            <dd className="whitespace-nowrap">{money(e.gross)}</dd>
          </div>
          {minus.map(([label, cents, color]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="flex items-center gap-2"><span className={`h-3 w-3 shrink-0 rounded-full ${color}`} aria-hidden />{label}</dt>
              <dd className="whitespace-nowrap">− {money(cents)}</dd>
            </div>
          ))}
        </dl>
        <a
          href="#contatti"
          onClick={() => {
            lastEstimate.cents = e.net;
            lastEstimate.bedrooms = rooms;
          }}
          className="btn-red mt-5 w-full"
        >
          {c.calc_btn}
        </a>
      </div>
      <p className="border-t border-line p-5 text-sm text-muted md:px-8 lg:col-span-2">{c.calc_note}</p>
    </div>
  );
}
