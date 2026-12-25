"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "./Icon";
import { SearchBar, Spinner } from "./SearchBar";
import type { Copy } from "@/lib/copy";
import type { Dict } from "@/lib/i18n";
import { monthLabel, type Season } from "@/lib/season";
import type { Lang } from "@/lib/types";

/** The search card on the home page: nights by the sea, or months in winter. */
export function HomeSearch({ lang, d, c, season, months }: { lang: Lang; d: Dict; c: Copy; season: Season; months: string[] }) {
  const [tab, setTab] = useState(season);
  const tabs = [["breve", c.tab_short, "sun"], ["lungo", c.tab_long, "calendar"]] as const;
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_12px_32px_-12px_rgb(16_32_58/0.25)] md:p-5">
      <div role="group" aria-label={c.tabs_label} className="mb-4 grid grid-cols-2 gap-1 md:flex">
        {tabs.map(([key, label, icon]) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-[15px] font-semibold md:px-5 ${tab === key ? "bg-tint text-brand" : "text-muted hover:bg-soft"}`}
          >
            <Icon name={icon} className={`h-5 w-5 ${tab === key ? "text-red" : ""}`} />
            {label}
          </button>
        ))}
      </div>
      {tab === "breve" ? <SearchBar lang={lang} d={d} /> : <MonthSearch lang={lang} c={c} months={months} />}
    </div>
  );
}

function MonthSearch({ lang, c, months }: { lang: Lang; c: Copy; months: string[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(Math.min(2, months.length - 1));
  const label = (m: string) => `${monthLabel(m, lang)} ${m.slice(0, 4)}`;
  return (
    <form
      className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        start(() => router.push(`/${lang}/affitti-lunghi?da=${months[from]}&a=${months[to]}`));
      }}
    >
      <label className="block min-w-0">
        <span className="label">{c.month_from}</span>
        <select
          className="input"
          value={from}
          onChange={(e) => {
            const i = Number(e.target.value);
            setFrom(i);
            if (to < i) setTo(i);
          }}
        >
          {months.map((m, i) => <option key={m} value={i}>{label(m)}</option>)}
        </select>
      </label>
      <label className="block min-w-0">
        <span className="label">{c.month_to}</span>
        <select className="input" value={to} onChange={(e) => setTo(Number(e.target.value))}>
          {months.map((m, i) => i >= from && <option key={m} value={i}>{label(m)}</option>)}
        </select>
      </label>
      <button className="btn-primary col-span-2 px-6 md:col-span-1" disabled={pending}>
        {pending && <Spinner />}
        {c.month_btn}
      </button>
    </form>
  );
}
