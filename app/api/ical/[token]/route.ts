import { hasSupabase } from "@/lib/supabase/env";
import { serviceClient } from "@/lib/supabase/admin";
import { buildIcal } from "@/lib/ical";
import { addDays, todayRome } from "@/lib/dates";

/**
 * Calendar to give to Booking.com ("Sincronizza calendari" → import): every busy period EXCEPT the ones
 * that came from Booking itself, so Booking closes the dates booked directly or blocked by hand.
 * URL: /api/ical/<ical_export_token>  (the token is secret, shown in the admin panel).
 */
export async function GET(_req: Request, ctx: RouteContext<"/api/ical/[token]">) {
  const { token } = await ctx.params;
  if (!hasSupabase() || !/^[0-9a-f-]{36}$/i.test(token.replace(/\.ics$/, ""))) return new Response("Not found", { status: 404 });
  const db = serviceClient();
  const { data: listing } = await db.from("sito_listings").select("id,name").eq("ical_export_token", token.replace(/\.ics$/, "")).maybeSingle();
  if (!listing) return new Response("Not found", { status: 404 });
  const { data: blocks } = await db
    .from("sito_blocks")
    .select("id,start_date,end_date,source")
    .eq("listing_id", listing.id)
    .neq("source", "booking")
    .gt("end_date", addDays(todayRome(), -30));
  const body = buildIcal(listing.name, (blocks ?? []).map((b) => ({ uid: b.id, start_date: b.start_date, end_date: b.end_date })));
  return new Response(body, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store" },
  });
}
