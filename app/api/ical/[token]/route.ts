import { after } from "next/server";
import { syncIfStale } from "@/lib/ical-sync";
import { hasSupabase } from "@/lib/supabase/env";
import { serviceClient } from "@/lib/supabase/admin";
import { buildIcal } from "@/lib/ical";
import { addDays, todayRome } from "@/lib/dates";
import { portalOfBlock } from "@/lib/portals";

/**
 * Calendar to give to a portal (Booking.com "Sincronizza calendari" → import, Airbnb, ...): every busy period
 * EXCEPT the ones that came from that same portal, so it closes direct bookings, manual blocks and the
 * bookings of the other portals.
 * URL: /api/ical/<ical_export_token>?per=<portal key>  (the token is secret, shown in the admin panel).
 * Without ?per it behaves as ?per=booking (first version of the link).
 */
export async function GET(req: Request, ctx: RouteContext<"/api/ical/[token]">) {
  const per = new URL(req.url).searchParams.get("per")?.toLowerCase() || "booking";
  const { token } = await ctx.params;
  if (!hasSupabase() || !/^[0-9a-f-]{36}$/i.test(token.replace(/\.ics$/, ""))) return new Response("Not found", { status: 404 });
  const db = serviceClient();
  const { data: listing } = await db.from("sito_listings").select("id,name").eq("ical_export_token", token.replace(/\.ics$/, "")).maybeSingle();
  if (!listing) return new Response("Not found", { status: 404 });
  const { data: blocks } = await db
    .from("sito_blocks")
    .select("id,start_date,end_date,source,external_uid")
    .eq("listing_id", listing.id)
    .gt("end_date", addDays(todayRome(), -30));
  // The portals ask for this link all day: their own calendars are read again even when nobody opens the site.
  after(() => syncIfStale());
  const body = buildIcal(listing.name, (blocks ?? []).filter((b) => portalOfBlock(b) !== per).map((b) => ({ uid: b.id, start_date: b.start_date, end_date: b.end_date })));
  return new Response(body, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store" },
  });
}
