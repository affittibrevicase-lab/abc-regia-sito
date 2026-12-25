"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ListingCard, type CardData } from "./ListingCard";
import { SearchBar } from "./SearchBar";
import { isValidDay } from "@/lib/dates";
import type { Dict } from "@/lib/i18n";
import { isRangeFree } from "@/lib/pricing";
import type { BusyRange, Lang } from "@/lib/types";

type Props = { lang: Lang; d: Dict; cards: CardData[] };

/** All apartments, filtered in the browser by the address (?checkin&checkout&guests&comune), so the page itself opens at once. */
export function ApartmentsList({ lang, d, cards }: Props) {
  const sp = useSearchParams();
  const checkin = sp.get("checkin") ?? undefined;
  const checkout = sp.get("checkout") ?? undefined;
  const guests = Number(sp.get("guests")) || 0;
  const comune = sp.get("comune") ?? undefined;
  const hasDates = isValidDay(checkin) && isValidDay(checkout) && checkout! > checkin!;
  const [busy, setBusy] = useState<Record<string, BusyRange[]> | null>(null);

  useEffect(() => {
    if (!hasDates) return;
    let alive = true;
    fetch("/api/busy")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => alive && j && setBusy(j))
      .catch(() => {}); // no labels then: the apartment's own calendar tells
    return () => {
      alive = false;
    };
  }, [hasDates]);

  const avail = (id: string) => (hasDates && busy ? isRangeFree(busy[id] ?? [], checkin!, checkout!) : undefined);
  const shown = cards
    .filter((c) => (!comune || c.comune === comune) && c.maxGuests >= guests)
    .sort((a, b) => Number(avail(b.id) ?? 0) - Number(avail(a.id) ?? 0));

  const q = new URLSearchParams();
  if (hasDates) {
    q.set("checkin", checkin!);
    q.set("checkout", checkout!);
  }
  if (guests) q.set("guests", String(guests));
  const filterLink = (c?: string) => {
    const p = new URLSearchParams(q);
    if (c) p.set("comune", c);
    return `/${lang}/appartamenti${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <div className="mt-5 rounded-2xl border border-line bg-white p-4">
        <SearchBar key={sp.toString()} lang={lang} d={d} initial={{ checkin, checkout, guests: guests ? String(guests) : undefined, comune }} />
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {[undefined, ...new Set(cards.map((c) => c.comune))].map((c) => (
          <Link
            key={c ?? "all"}
            href={filterLink(c)}
            scroll={false}
            aria-current={comune === c ? "true" : undefined}
            className={`flex min-h-11 items-center rounded-xl border px-4 font-medium ${comune === c ? "border-brand bg-brand text-white" : "border-line bg-white hover:bg-soft"}`}
          >
            {c ?? d.filter_all}
          </Link>
        ))}
      </div>
      {shown.length === 0 ? <p className="mt-8 text-lg">{d.no_results}</p> : <CardGrid lang={lang} cards={shown} query={q.size ? `?${q}` : ""} avail={avail} />}
    </>
  );
}

export function CardGrid({ lang, cards, query, avail, below = false }: { lang: Lang; cards: CardData[]; query?: string; avail?: (id: string) => boolean | undefined; /** The cards start below the first screen. */ below?: boolean }) {
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c, i) => (
        <ListingCard key={c.id} card={c} lang={lang} query={query} available={avail?.(c.id)} first={i === 0 && !below} />
      ))}
    </div>
  );
}
