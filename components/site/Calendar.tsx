"use client";
import { useMemo, useState } from "react";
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
};

const LOCALE: Record<Lang, string> = { it: "it-IT", en: "en-GB", ru: "ru-RU" };

/** Two-month range picker. A night D is busy if some range has start <= D < end. */
export function Calendar({ lang, busy, checkin, checkout, onChange, today, busyLabel }: Props) {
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
    const f = new Intl.DateTimeFormat(LOCALE[lang], { weekday: "narrow", timeZone: "UTC" });
    return Array.from({ length: 7 }, (_, i) => f.format(new Date(Date.UTC(2024, 0, 1 + i)))); // Monday first
  }, [lang]);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className="btn-ghost px-3 py-1" disabled={offset === 0} onClick={() => setOffset((o) => Math.max(0, o - 1))} aria-label="prev">
          ‹
        </button>
        <button type="button" className="btn-ghost px-3 py-1" disabled={offset >= 16} onClick={() => setOffset((o) => o + 1)} aria-label="next">
          ›
        </button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {[0, 1].map((k) => {
          const first = firstOfMonth(offset + k);
          const title = new Intl.DateTimeFormat(LOCALE[lang], { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
          const lead = (first.getUTCDay() + 6) % 7;
          const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
          const cells: (string | null)[] = [...Array(lead).fill(null)];
          for (let i = 0; i < daysInMonth; i++) {
            const d = new Date(first);
            d.setUTCDate(1 + i);
            cells.push(fmtDay(d));
          }
          return (
            <div key={k}>
              <p className="mb-2 text-center font-medium capitalize">{title}</p>
              <div className="grid grid-cols-7 text-center text-xs text-muted">
                {weekdays.map((w, i) => (
                  <span key={i} className="py-1">{w}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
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
                      disabled={past}
                      onClick={() => click(day)}
                      title={isBusy ? busyLabel : undefined}
                      className={[
                        "mx-auto h-9 w-9 rounded-full",
                        past ? "text-line" : isBusy ? "text-muted line-through decoration-g-red" : "hover:bg-brand/10",
                        sel ? "bg-brand text-white no-underline hover:bg-brand" : "",
                        inRange ? "rounded-none bg-brand/15 w-full" : "",
                      ].join(" ")}
                    >
                      {Number(day.slice(8))}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
