import "server-only";
import { serviceClient } from "./supabase/admin";
import { hasSupabase } from "./supabase/env";
import { todayRome } from "./dates";
import type { Promo } from "./types";

const DEMO_PROMOS: Promo[] = [
  { code: "BENTORNATO", discount_bps: 1200, description: "Ospite che ritorna" },
  { code: "AMICO", discount_bps: 500, description: "Consigliato da un amico" },
];

export async function findPromo(raw: unknown): Promise<Promo | null> {
  const code = String(raw ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return null;
  if (!hasSupabase()) return DEMO_PROMOS.find((p) => p.code === code) ?? null;
  const today = todayRome();
  const { data } = await serviceClient()
    .from("sito_promo_codes")
    .select("code,discount_bps,description,valid_from,valid_to,active")
    .eq("code", code)
    .eq("active", true)
    .maybeSingle();
  if (!data) return null;
  if (data.valid_from && today < data.valid_from) return null;
  if (data.valid_to && today > data.valid_to) return null;
  return { code: data.code, discount_bps: data.discount_bps, description: data.description };
}
