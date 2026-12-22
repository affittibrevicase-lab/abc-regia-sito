import "server-only";
import type { serviceClient } from "./supabase/admin";
import { joinConfig, splitConfig, type SiteConfig } from "./site-config";

type Db = ReturnType<typeof serviceClient>;

/** Changes the site config and leaves the tourist tax, stored in the same column, as it is. */
export async function updateSiteConfig(db: Db, change: (s: SiteConfig) => SiteConfig) {
  const { data, error } = await db.from("sito_settings").select("tourist_tax").eq("id", 1).single();
  if (error) throw error;
  const { tax, site } = splitConfig(data.tourist_tax);
  const { error: e2 } = await db.from("sito_settings").update({ tourist_tax: joinConfig(tax, change(site)) }).eq("id", 1);
  if (e2) throw e2;
}
