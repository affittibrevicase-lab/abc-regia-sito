"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function SearchBar({ lang, d, initial }: { lang: Lang; d: Dict; initial?: { checkin?: string; checkout?: string; guests?: string; comune?: string } }) {
  const router = useRouter();
  const [checkin, setCheckin] = useState(initial?.checkin ?? "");
  const [checkout, setCheckout] = useState(initial?.checkout ?? "");
  const [guests, setGuests] = useState(initial?.guests ?? "2");
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form
      className="grid gap-3 rounded-3xl bg-white p-3 shadow-xl sm:grid-cols-[1fr_1fr_120px_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new URLSearchParams();
        if (checkin) q.set("checkin", checkin);
        if (checkout) q.set("checkout", checkout);
        if (guests) q.set("guests", guests);
        if (initial?.comune) q.set("comune", initial.comune);
        router.push(`/${lang}/appartamenti?${q}`);
      }}
    >
      <label className="block">
        <span className="label px-1">{d.search_checkin}</span>
        <input type="date" className="input" min={today} value={checkin} onChange={(e) => setCheckin(e.target.value)} />
      </label>
      <label className="block">
        <span className="label px-1">{d.search_checkout}</span>
        <input type="date" className="input" min={checkin || today} value={checkout} onChange={(e) => setCheckout(e.target.value)} />
      </label>
      <label className="block">
        <span className="label px-1">{d.search_guests}</span>
        <input type="number" min={1} max={12} className="input" value={guests} onChange={(e) => setGuests(e.target.value)} />
      </label>
      <button className="btn-primary h-[46px]">{d.search_btn}</button>
    </form>
  );
}
