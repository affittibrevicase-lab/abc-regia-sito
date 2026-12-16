import { syncAllIcal } from "@/lib/ical-sync";
import { hasSupabase } from "@/lib/supabase/env";

/** Called every 15 minutes by the server cron: curl "https://<site>/api/cron/ical?key=$CRON_SECRET" */
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key");
  if (!process.env.CRON_SECRET || key !== process.env.CRON_SECRET) return new Response("Forbidden", { status: 403 });
  if (!hasSupabase()) return Response.json({ ok: false, error: "no supabase" });
  return Response.json({ ok: true, report: await syncAllIcal() });
}
