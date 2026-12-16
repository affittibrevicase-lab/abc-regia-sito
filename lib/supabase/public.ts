import { createClient as create } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/** Anonymous client without cookies: public pages (RLS lets anyone read published listings). */
export function publicClient() {
  return create(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
}
