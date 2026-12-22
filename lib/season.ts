import type { Lang } from "./types";

/** "breve" = nights at the seaside, "lungo" = month-by-month rentals. */
export type Season = "breve" | "lungo";

// The home page opens on monthly rentals between these dates (MM-DD, inclusive), on nights the rest of the year.
// Guests can always switch by hand. From February on, people are already booking their summer.
const LONG_FROM = "09-15";
const LONG_TO = "01-31";

export function defaultSeason(today: string): Season {
  const md = today.slice(5);
  return md >= LONG_FROM || md <= LONG_TO ? "lungo" : "breve";
}

/** Months ("YYYY-MM") offered for monthly rentals: from now (or mid-September) to the end of May. */
export function longStayMonths(today: string): string[] {
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  // In May the current season is over: offer the next one.
  const inSeason = month >= 9 || month <= 4;
  const startYear = month >= 5 ? year : year - 1;
  const first = inSeason ? { y: year, m: month } : { y: startYear, m: 9 };
  const out: string[] = [];
  for (let y = first.y, m = first.m; y < startYear + 1 || (y === startYear + 1 && m <= 5); m === 12 ? (y++, (m = 1)) : m++) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
  }
  return out;
}

const LOCALE: Record<Lang, string> = { it: "it-IT", en: "en-GB", ru: "ru-RU" };

export function monthLabel(ym: string, lang: Lang, style: "short" | "long" = "long"): string {
  const [y, m] = ym.split("-").map(Number);
  const s = new Intl.DateTimeFormat(LOCALE[lang], { month: style, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
  return s.replace(".", "");
}
