import { after } from "next/server";
import { getBusyMany, getListings } from "@/lib/data";
import { syncIfStale } from "@/lib/ical-sync";
import { hasSupabase } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/** Busy dates of every published apartment, read fresh: the pages themselves are stored ready-made. Only dates, no guest data. */
export async function GET() {
  // Keep Booking dates fresh: re-read the calendars in the background if older than 15 min.
  if (hasSupabase()) after(() => syncIfStale(15));
  const listings = await getListings();
  return Response.json(await getBusyMany(listings.map((l) => l.id)), { headers: { "cache-control": "no-store" } });
}
