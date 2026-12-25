"use client";
import { useMemo, useState } from "react";
import { Icon } from "./Icon";
import { addDays, fmtDay, parseDay } from "@/lib/dates";
import type { BusyRange, Lang } from "@/lib/types";

type Props = {
  lang: Lang;
  busy: BusyRange[];
  checkin: string | null;
  checkout: string | null;
  onChange: (checkin: string | null, checkout: string | null) => void;
  today: string;
  busyLabel: string;
  /** Busy days are still on their way: nothing can be chosen yet. */
  loading: boolean;
};

const LOCALE: Record<Lang, string> = { it: "it-IT", en: "en-GB", ru: "ru-RU" };

/** Range picker: one month on phones, two on wide screens. A night D is busy if some range has start <= D < end. */
export function Calendar({ lang, busy, checkin, checkout, onChange, today, busyLabel, loading }: Props) {
  const [offset, setOffset] = useState(() => {
    if (!checkin) return 0;
    const a = parseDay(today), b = parseDay(checkin);
    return Math.max(0, Math.min(16, (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth()));
  });
  const busyNights = useMemo(() => {
    const s = new Set<string>();
    for (const b of busy) for (let d = b.start_date; d < b.end_date; d = addDays(d, 1)) s.add(d);
    return s;
  }, [busy]);

  const arrow = "absolute top-0 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-brand disabled:opacity-30";
  const title = (k: number) => new Intl.DateTimeFormat(LOCALE[lang], { month: "long", year: "numeric", timeZone: "UTC" }).format(firstOfMonth(k));
  const firstOfMonth = (k: number) => {
    const t = parseDay(today);
    return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + k, 1));
  };
  const nightsFree = (from: string, to: string) => {
    for (let d = from; d < to; d = addDays(d, 1)) if (busyNights.has(d)) return false;
    return true;
  };

  function click(day: string) {
    if (!checkin || checkout || day <= checkin) {
      if (busyNights.has(day) || day < today) return;
      onChange(day, null);
    } else {
      if (!nightsFree(checkin, day)) {
        if (!busyNights.has(day)) onChange(day, null);
        return;
      }
      onChange(checkin, day);
    }
  }

  const weekdays = useMemo(() => {
    const f = new Intl.DateTimeFormat(LOCALE[lang], { weekday: "short", timeZone: "UTC" });
    return Array.from({ length: 7 }, (_, i) => f.format(new Date(Date.UTC(2024, 0, 1 + i)))); // Monday first
  }, [lang]);

  const first = firstOfMonth(offset);
  const lead = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(lead).fill(null)];
  for (let i = 0; i < daysInMonth; i++) {
    const d = new Date(first);
    d.setUTCDate(1 + i);
    cells.push(fmtDay(d));
  }

  return (
    <div className="relative" aria-busy={loading}>
      <button type="button" className={`${arrow} left-0`} disabled={offset === 0} onClick={() => setOffset((o) => Math.max(0, o - 1))} aria-label={title(offset - 1)}>
        <Icon name="arrow" className="h-5 w-5 rotate-180" />
      </button>
      <button type="button" className={`${arrow} right-0`} disabled={offset >= 16} onClick={() => setOffset((o) => o + 1)} aria-label={title(offset + 1)}>
        <Icon name="arrow" />
      </button>
      <div className={`transition-opacity ${loading ? "opacity-40" : ""}`}>
        <p className="flex h-11 items-center justify-center text-[17px] font-bold" aria-live="polite"><span className="inline-block first-letter:uppercase">{title(offset)}</span></p>
        <div className="mt-1 grid grid-cols-7 text-center text-sm text-muted">
          {weekdays.map((w, i) => (
            <span key={i} className="py-1">{w}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {cells.map((day, i) => {
            if (!day) return <span key={i} />;
            const past = day < today;
            const isBusy = busyNights.has(day);
            const sel = day === checkin || day === checkout;
            const inRange = checkin && checkout && day > checkin && day < checkout;
            return (
              <button
                type="button"
                key={day}
                disabled={past || loading}
                onClick={() => click(day)}
                title={isBusy ? busyLabel : undefined}
                className={[
                  "h-11 w-full",
                  past ? "text-muted/50" : isBusy && !sel ? "text-muted/70 line-through decoration-red decoration-2" : sel ? "" : "font-semibold hover:bg-tint",
                  sel ? "rounded-xl bg-brand font-bold text-white" : inRange ? "bg-tint" : "rounded-xl",
                ].join(" ")}
              >
                {Number(day.slice(8))}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
