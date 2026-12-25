"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "./Icon";
import { addDays, todayRome } from "@/lib/dates";
import type { Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

type Initial = { checkin?: string; checkout?: string; guests?: string; comune?: string };

export function SearchBar({ lang, d, initial }: { lang: Lang; d: Dict; initial?: Initial }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [checkin, setCheckin] = useState(initial?.checkin ?? "");
  const [checkout, setCheckout] = useState(initial?.checkout ?? "");
  const [guests, setGuests] = useState(initial?.guests ?? "2");
  return (
    <form
      className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_130px_auto] md:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new URLSearchParams();
        if (checkin) q.set("checkin", checkin);
        // Only the arrival chosen: look at one night, so the answer still means something.
        if (checkout || checkin) q.set("checkout", checkout || addDays(checkin, 1));
        q.set("guests", guests);
        if (initial?.comune) q.set("comune", initial.comune);
        start(() => router.push(`/${lang}/appartamenti?${q}`));
      }}
    >
      <label className="block min-w-0">
        <span className="label">{d.search_checkin}</span>
        {/* The first possible day is set when the field is opened: this page is stored ready-made and may be from yesterday. */}
        <input
          type="date"
          className="input"
          value={checkin}
          onFocus={(e) => (e.currentTarget.min = todayRome())}
          onChange={(e) => {
            setCheckin(e.target.value);
            if (checkout && checkout <= e.target.value) setCheckout("");
          }}
        />
      </label>
      <label className="block min-w-0">
        <span className="label">{d.search_checkout}</span>
        <input
          type="date"
          className="input"
          value={checkout}
          onFocus={(e) => (e.currentTarget.min = addDays(checkin || todayRome(), 1))}
          onChange={(e) => setCheckout(e.target.value)}
        />
      </label>
      <label className="block min-w-0">
        <span className="label">{d.search_guests}</span>
        <select className="input" value={guests} onChange={(e) => setGuests(e.target.value)}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <button className="btn-primary self-end px-6" disabled={pending}>
        {pending ? <Spinner /> : <Icon name="arrow" className="hidden h-5 w-5 md:block" />}
        {d.search_btn}
      </button>
    </form>
  );
}

export function Spinner() {
  return <span aria-hidden className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}
