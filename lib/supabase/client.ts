"use client";
import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser client. URL and key come from the server at request time (props), so a wrong value baked
 * into an old build can never break the login.
 */
export function createClient(url: string, anonKey: string) {
  return createBrowserClient(url, anonKey);
}
