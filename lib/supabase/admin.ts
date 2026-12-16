import "server-only";
import { createClient as create } from "@supabase/supabase-js";
import { SUPABASE_SERVICE_KEY, SUPABASE_URL } from "./env";

/** service_role client. Server only: guest requests, promo check, iCal feeds and sync. */
export function serviceClient() {
  if (!SUPABASE_SERVICE_KEY) throw new Error("SUPABASE_SERVICE_ROLE_KEY missing");
  return create(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
}
