// Generates supabase/seed.sql from lib/seed.ts:  npx tsx scripts/make-seed.ts
import { writeFileSync } from "node:fs";
import { SEED_LISTINGS } from "../lib/seed";

const q = (v: unknown) => (v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const j = (v: unknown) => `${q(JSON.stringify(v ?? {}))}::jsonb`;
const out = ["-- Dati iniziali del sito (generato da scripts/make-seed.ts). Eseguire dopo 0100_sito.sql.", "BEGIN;"];
for (const l of SEED_LISTINGS) {
  out.push(
    `INSERT INTO public.sito_listings (slug,published,name,comune,address,sqm,bedrooms,bathrooms,max_guests,sea_distance_m,cin,citra,title,summary,description,house_rules,amenities,base_price_cents,cleaning_fee_cents,min_nights,sort_order,house_id)
VALUES (${q(l.slug)},${l.published},${q(l.name)},${q(l.comune)},${q(l.address)},${q(l.sqm)},${q(l.bedrooms)},${q(l.bathrooms)},${l.max_guests},${q(l.sea_distance_m)},${q(l.cin)},${q(l.citra)},${j(l.title)},${j(l.summary)},${j(l.description)},${j(l.house_rules)},ARRAY[${l.amenities.map(q).join(",")}]::text[],${l.base_price_cents},${l.cleaning_fee_cents},${l.min_nights},${l.sort_order},
  (SELECT h.id FROM public.houses h WHERE lower(h.name) = lower(${q(l.name)}) LIMIT 1))
ON CONFLICT (slug) DO NOTHING;`,
  );
  for (const p of l.photos) {
    out.push(`INSERT INTO public.sito_photos (listing_id,url,sort_order) SELECT id, ${q(p.url)}, ${p.sort_order} FROM public.sito_listings WHERE slug=${q(l.slug)} AND NOT EXISTS (SELECT 1 FROM public.sito_photos ph JOIN public.sito_listings s ON s.id=ph.listing_id WHERE s.slug=${q(l.slug)} AND ph.url=${q(p.url)});`);
  }
}
out.push(
  "INSERT INTO public.sito_promo_codes (code,description,discount_bps) VALUES ('BENTORNATO','Ospite che ritorna',1200),('AMICO','Consigliato da un amico',500) ON CONFLICT DO NOTHING;",
  "COMMIT;",
);
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), out.join("\n") + "\n");
console.log("supabase/seed.sql written");
