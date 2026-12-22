import "server-only";
import { serviceClient } from "./supabase/admin";
import { parseIcal } from "./ical";
import { addDays, todayRome } from "./dates";
import { blockSource, parseImportUrls, portalOf } from "./portals";

/**
 * Imports the iCal of every portal of every listing (Booking.com, Airbnb, ...): for each portal it replaces
 * that portal's blocks with the feed. A failing feed keeps its previous blocks (dates stay closed).
 */
export async function syncAllIcal() {
  const db = serviceClient();
  const { data: listings, error } = await db.from("sito_listings").select("id,name,ical_import_url").not("ical_import_url", "is", null);
  if (error) throw error;
  const report: { name: string; portal: string; events?: number; error?: string }[] = [];
  const from = addDays(todayRome(), -30);
  for (const l of listings ?? []) {
    const errors: string[] = [];
    for (const url of parseImportUrls(l.ical_import_url)) {
      const p = portalOf(url);
      try {
        const res = await fetch(url, { cache: "no-store", headers: { "User-Agent": "ABC-Regia-calendar-sync" }, signal: AbortSignal.timeout(20000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (!text.includes("BEGIN:VCALENDAR")) throw new Error("non è un calendario iCal");
        const events = parseIcal(text).filter((e) => e.end_date > from);
        const source = blockSource(p.key);
        let del = db.from("sito_blocks").delete().eq("listing_id", l.id).eq("source", source);
        if (source === "ical") del = del.like("external_uid", `${p.key}:%`);
        const { error: delErr } = await del;
        if (delErr) throw delErr;
        if (events.length) {
          const { error: insErr } = await db.from("sito_blocks").insert(
            events.map((e) => ({
              listing_id: l.id,
              start_date: e.start_date,
              end_date: e.end_date,
              source,
              external_uid: source === "ical" ? `${p.key}:${e.uid}` : e.uid,
              note: [p.label, e.summary].filter(Boolean).join(" · ").slice(0, 200) || null,
            })),
          );
          if (insErr) throw insErr;
        }
        report.push({ name: l.name, portal: p.label, events: events.length });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        errors.push(`${p.label}: ${msg}`);
        report.push({ name: l.name, portal: p.label, error: msg });
      }
    }
    await db
      .from("sito_listings")
      .update({ ical_last_sync: new Date().toISOString(), ical_last_error: errors.length ? errors.join("; ").slice(0, 300) : null })
      .eq("id", l.id);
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
