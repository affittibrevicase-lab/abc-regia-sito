import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasSupabase } from "./supabase/env";
import { serviceClient } from "./supabase/admin";
import { COOKIE, isValidToken } from "./admin-session";

/**
 * Admin panel guard (testing phase: simple user/password cookie, see lib/admin-session.ts).
 * Returns a server-only Supabase client, or null in demo mode (no Supabase configured).
 */
export async function requireAdmin() {
  const store = await cookies();
  if (!isValidToken(store.get(COOKIE)?.value)) redirect("/admin/login");
  if (!hasSupabase()) return null;
  return serviceClient();
}
