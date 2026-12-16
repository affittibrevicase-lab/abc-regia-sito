import "server-only";
import { serviceClient } from "./supabase/admin";
import { parseIcal } from "./ical";
import { addDays, todayRome } from "./dates";

/** Imports the Booking.com iCal of every listing that has one: replaces the 'booking' blocks with the feed. */
export async function syncAllIcal() {
  const db = serviceClient();
  const { data: listings, error } = await db.from("sito_listings").select("id,name,ical_import_url").not("ical_import_url", "is", null);
  if (error) throw error;
  const report: { name: string; events?: number; error?: string }[] = [];
  for (const l of listings ?? []) {
    try {
      const res = await fetch(l.ical_import_url!, { cache: "no-store", headers: { "User-Agent": "ABC-Regia-calendar-sync" }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (!text.includes("BEGIN:VCALENDAR")) throw new Error("not an iCal feed");
      const from = addDays(todayRome(), -30);
      const events = parseIcal(text).filter((e) => e.end_date > from);
      const { error: delErr } = await db.from("sito_blocks").delete().eq("listing_id", l.id).eq("source", "booking");
      if (delErr) throw delErr;
      if (events.length) {
        const { error: insErr } = await db.from("sito_blocks").insert(
          events.map((e) => ({ listing_id: l.id, start_date: e.start_date, end_date: e.end_date, source: "booking", external_uid: e.uid, note: e.summary || null })),
        );
        if (insErr) throw insErr;
      }
      await db.from("sito_listings").update({ ical_last_sync: new Date().toISOString(), ical_last_error: null }).eq("id", l.id);
      report.push({ name: l.name, events: events.length });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await db.from("sito_listings").update({ ical_last_error: msg.slice(0, 300) }).eq("id", l.id);
      report.push({ name: l.name, error: msg });
    }
  }
  return report;
}

let running: Promise<unknown> | null = null;

/**
 * Automatic sync without a cron: re-reads the Booking calendars when the last read is older than `maxAgeMin`.
 * Called when a guest opens an apartment, sends a request, or the admin opens the calendar.
 * Never throws (a broken feed must not break the page).
 */
export async function syncIfStale(maxAgeMin = 15): Promise<boolean> {
  try {
    const db = serviceClient();
    const { data } = await db.from("sito_listings").select("ical_last_sync").not("ical_import_url", "is", null);
    const limit = Date.now() - maxAgeMin * 60_000;
    const stale = (data ?? []).some((l) => !l.ical_last_sync || new Date(l.ical_last_sync).getTime() < limit);
    if (!stale) return false;
    running ??= syncAllIcal().finally(() => (running = null));
    await running;
    try {
      const { revalidatePath } = await import("next/cache");
      revalidatePath("/", "layout");
    } catch {
      /* outside a request: nothing to refresh */
    }
    return true;
  } catch (e) {
    console.error("ical auto-sync", e);
    return false;
  }
}
