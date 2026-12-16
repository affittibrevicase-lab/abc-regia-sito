import { addDays, isValidDay } from "./dates";

export type IcalEvent = { uid: string; start_date: string; end_date: string; summary: string };

function unfold(text: string): string[] {
  return text.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "").split(/\r?\n/);
}

function toDay(value: string): string | null {
  // DTSTART;VALUE=DATE:20260701  or DTSTART:20260701T140000Z
  const m = value.match(/(\d{4})(\d{2})(\d{2})/);
  if (!m) return null;
  const s = `${m[1]}-${m[2]}-${m[3]}`;
  return isValidDay(s) ? s : null;
}

/** Parse VEVENTs from an iCal feed (Booking.com, Airbnb, Krossbooking). End date is exclusive (checkout day). */
export function parseIcal(text: string): IcalEvent[] {
  const out: IcalEvent[] = [];
  let cur: Partial<IcalEvent> | null = null;
  for (const line of unfold(text)) {
    if (line.startsWith("BEGIN:VEVENT")) cur = {};
    else if (line.startsWith("END:VEVENT")) {
      if (cur?.start_date) {
        const end = cur.end_date && cur.end_date > cur.start_date ? cur.end_date : addDays(cur.start_date, 1);
        out.push({
          uid: cur.uid || `${cur.start_date}-${end}`,
          start_date: cur.start_date,
          end_date: end,
          summary: cur.summary || "",
        });
      }
      cur = null;
    } else if (cur) {
      const idx = line.indexOf(":");
      if (idx < 0) continue;
      const key = line.slice(0, idx).split(";")[0].toUpperCase();
      const val = line.slice(idx + 1);
      if (key === "DTSTART") cur.start_date = toDay(val) ?? undefined;
      else if (key === "DTEND") cur.end_date = toDay(val) ?? undefined;
      else if (key === "UID") cur.uid = val.trim();
      else if (key === "SUMMARY") cur.summary = val.trim();
    }
  }
  return out;
}

function esc(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

/** Build an iCal feed of busy ranges (what Booking.com imports to close dates). */
export function buildIcal(name: string, events: { uid: string; start_date: string; end_date: string }[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ABC Regia//Sito//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(name)}`,
  ];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${esc(e.uid)}@abcregia`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${e.start_date.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${e.end_date.replace(/-/g, "")}`,
      "SUMMARY:Not available",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
