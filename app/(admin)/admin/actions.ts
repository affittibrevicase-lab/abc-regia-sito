"use server";
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import type { SaveResult } from "@/components/admin/SaveForm";
import { requireAdmin } from "@/lib/admin-auth";
import { isValidDay, todayRome } from "@/lib/dates";
import { parseImportUrls } from "@/lib/portals";
import { syncAllIcal } from "@/lib/ical-sync";
import { removePost, writePost } from "@/lib/blog";
import { hasLang, slugify, SLUG, type Post } from "@/lib/blog-text";
import { updateSiteConfig } from "@/lib/admin-config";
import { LANGS, PLACES } from "@/lib/i18n";
import { joinConfig, splitConfig } from "@/lib/site-config";

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
};
/** Shown to the manager as it is. */
class FormError extends Error {}

const num = (f: FormData, k: string) => {
  const v = str(f, k);
  if (v === null) return null;
  const n = Number(v.replace(/[€%\s]/g, "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0) throw new FormError(`«${v}» non è un numero valido.`);
  return n;
};
const int = (f: FormData, k: string) => {
  const n = num(f, k);
  return n === null ? null : Math.round(n);
};
const cents = (f: FormData, k: string) => {
  const n = num(f, k);
  return n === null ? null : Math.round(n * 100);
};
const i18n = (f: FormData, k: string, id?: string) => {
  const get = (lang: string) => str(f, id ? `${k}_${lang}_${id}` : `${k}_${lang}`) ?? "";
  return { it: get("it"), en: get("en"), ru: get("ru") };
};

function done(paths: string[]) {
  paths.forEach((p) => revalidatePath(p));
  revalidatePath("/", "layout");
}

async function db() {
  const c = await requireAdmin();
  if (!c) throw new Error("Demo: collega Supabase per salvare le modifiche.");
  return c;
}

/** Runs a save and turns failures into a message, so the form can show it and keep what was typed. */
async function attempt(job: () => Promise<void>): Promise<SaveResult> {
  try {
    await job();
    return { ok: true };
  } catch (e) {
    unstable_rethrow(e);
    if (!(e instanceof FormError)) console.error("admin save", e);
    return { ok: false, error: e instanceof FormError ? e.message : explain(e) };
  }
}

function explain(e: unknown): string {
  const m = e instanceof Error ? e.message : String((e as { message?: unknown })?.message ?? "");
  if (m.startsWith("Demo:")) return m;
  if (/duplicate key.*slug/.test(m)) return "Questo indirizzo web (slug) è già usato da un'altra casa.";
  if (/already exists/i.test(m)) return "Esiste già un articolo con questo titolo: cambia il titolo.";
  if (/slug_check/.test(m)) return "Indirizzo web: solo lettere minuscole, numeri e trattini.";
  if (/cin_check/.test(m)) return "Il CIN non è nel formato giusto (esempio: IT009004C2F766TFNX).";
  if (/whatsapp_check/.test(m)) return "WhatsApp: scrivi il numero con il prefisso, per esempio +39 333 1234567.";
  if (/(video|booking|ical_import)_url_check/.test(m)) return "I link devono iniziare con https://";
  if (/code_check/.test(m)) return "Il codice può avere da 3 a 30 lettere, numeri, - o _.";
  if (/discount_bps_check/.test(m)) return "Lo sconto deve essere tra 0,01% e 50%.";
  return `Non salvato: ${m || "errore sconosciuto"}`;
}

export async function saveListing(id: string | null, f: FormData): Promise<SaveResult> {
  return attempt(() => writeListing(id, f));
}

async function writeListing(id: string | null, f: FormData) {
  const c = await db();
  // By law (DL 145/2023, art. 13-ter) every ad must carry the CIN.
  if (f.get("published") === "on" && !str(f, "cin")) throw new FormError("Senza CIN la casa non si può pubblicare: inserisci il CIN o togli «Pubblicata sul sito».");
  const row = {
    name: str(f, "name"),
    slug: str(f, "slug"),
    comune: str(f, "comune"),
    published: f.get("published") === "on",
    address: str(f, "address"),
    lat: str(f, "lat") ? Number(str(f, "lat")) : null,
    lng: str(f, "lng") ? Number(str(f, "lng")) : null,
    sqm: int(f, "sqm"),
    bedrooms: int(f, "bedrooms"),
    bathrooms: int(f, "bathrooms"),
    max_guests: int(f, "max_guests") ?? 4,
    sea_distance_m: int(f, "sea_distance_m"),
    cin: str(f, "cin")?.toUpperCase() ?? null,
    citra: str(f, "citra"),
    title: i18n(f, "title"),
    summary: i18n(f, "summary"),
    description: i18n(f, "description"),
    house_rules: i18n(f, "house_rules"),
    amenities: f.getAll("amenities").map(String),
    base_price_cents: cents(f, "base_price") ?? 10000,
    cleaning_fee_cents: cents(f, "cleaning_fee") ?? 0,
    min_nights: int(f, "min_nights") ?? 1,
    checkin_time: str(f, "checkin_time") ?? "15:00",
    checkout_time: str(f, "checkout_time") ?? "10:00",
    video_url: str(f, "video_url"),
    booking_url: str(f, "booking_url"),
    ical_import_url: parseImportUrls(str(f, "ical_import_url")).join("\n") || null,
    sort_order: int(f, "sort_order") ?? 0,
  };
  if (id) {
    const { error } = await c.from("sito_listings").update(row).eq("id", id);
    if (error) throw new Error(error.message);
    done(["/admin/case", `/admin/case/${id}`]);
  } else {
    const { data, error } = await c.from("sito_listings").insert(row).select("id").single();
    if (error) throw new Error(error.message);
    done(["/admin/case"]);
    redirect(`/admin/case/${data.id}`);
  }
}

export async function addPhotoUrls(listingId: string, urls: string[]) {
  const c = await db();
  const { count } = await c.from("sito_photos").select("id", { count: "exact", head: true }).eq("listing_id", listingId);
  const rows = urls.filter((u) => /^https:\/\//.test(u)).map((url, i) => ({ listing_id: listingId, url, sort_order: (count ?? 0) + i }));
  if (rows.length) {
    const { error } = await c.from("sito_photos").insert(rows);
    if (error) throw new Error(error.message);
  }
  done([`/admin/case/${listingId}`]);
}

export async function addPhotoUrlsForm(listingId: string, f: FormData) {
  const urls = (str(f, "urls") ?? "").split(/\s+/).filter(Boolean);
  await addPhotoUrls(listingId, urls);
}

export async function deletePhoto(listingId: string, photoId: string) {
  const c = await db();
  const { data } = await c.from("sito_photos").select("storage_path").eq("id", photoId).single();
  if (data?.storage_path) await c.storage.from("sito-foto").remove([data.storage_path]);
  await c.from("sito_photos").delete().eq("id", photoId);
  done([`/admin/case/${listingId}`]);
}

export async function movePhoto(listingId: string, photoId: string, dir: -1 | 1) {
  const c = await db();
  const { data } = await c.from("sito_photos").select("id,sort_order").eq("listing_id", listingId).order("sort_order");
  const list = data ?? [];
  const i = list.findIndex((p) => p.id === photoId);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await Promise.all(list.map((p, k) => c.from("sito_photos").update({ sort_order: k }).eq("id", p.id)));
  done([`/admin/case/${listingId}`]);
}

export async function addSeasonPrice(listingId: string, f: FormData): Promise<SaveResult> {
  return attempt(() => writeSeasonPrice(listingId, f));
}

async function writeSeasonPrice(listingId: string, f: FormData) {
  const c = await db();
  const start = str(f, "start_date");
  const end = str(f, "end_date");
  if (!isValidDay(start) || !isValidDay(end) || end < start) throw new FormError("Controlla le date: la fine non può essere prima dell'inizio.");
  const { error } = await c.from("sito_season_prices").insert({
    listing_id: listingId,
    label: str(f, "label"),
    start_date: start,
    end_date: end,
    price_cents: cents(f, "price") ?? 0,
    min_nights: int(f, "min_nights"),
  });
  if (error) throw new Error(error.message);
  done([`/admin/case/${listingId}`]);
}

export async function deleteSeasonPrice(listingId: string, id: string) {
  const c = await db();
  await c.from("sito_season_prices").delete().eq("id", id);
  done([`/admin/case/${listingId}`]);
}

export async function addBlock(listingId: string, f: FormData) {
  const c = await db();
  const start = str(f, "start_date");
  const end = str(f, "end_date");
  if (!isValidDay(start) || !isValidDay(end) || end <= start) throw new Error("Date non valide (la partenza deve essere dopo l'arrivo)");
  const { error } = await c.from("sito_blocks").insert({
    listing_id: listingId,
    start_date: start,
    end_date: end,
    source: str(f, "source") === "manuale" ? "manuale" : "diretta",
    guest_name: str(f, "guest_name"),
    note: str(f, "note"),
  });
  if (error) throw new Error(error.message);
  done([`/admin/calendario`]);
}

export async function deleteBlock(id: string) {
  const c = await db();
  await c.from("sito_blocks").delete().eq("id", id).in("source", ["manuale", "diretta"]);
  done([`/admin/calendario`]);
}

export async function setRequestStatus(id: string, f: FormData): Promise<SaveResult> {
  return attempt(() => writeRequestStatus(id, f));
}

async function writeRequestStatus(id: string, f: FormData) {
  const c = await db();
  const status = str(f, "status");
  const { data: r, error } = await c
    .from("sito_requests")
    .update({ status, admin_notes: str(f, "admin_notes") })
    .eq("id", id)
    .select("id,listing_id,checkin,checkout,full_name,kind")
    .single();
  if (error) throw new Error(error.message);
  // Confirmed short stay → block the dates (they also go to Booking through the iCal feed).
  if (status === "confermata" && r.kind === "breve" && r.listing_id && r.checkin && r.checkout) {
    const { data: existing } = await c.from("sito_blocks").select("id").eq("request_id", id).maybeSingle();
    if (!existing) {
      const { error: e2 } = await c.from("sito_blocks").insert({
        listing_id: r.listing_id, start_date: r.checkin, end_date: r.checkout, source: "diretta", guest_name: r.full_name, request_id: id,
      });
      if (e2) throw new Error(e2.message);
    }
  }
  if (status === "annullata" || status === "rifiutata") await c.from("sito_blocks").delete().eq("request_id", id);
  done(["/admin", "/admin/calendario"]);
}

export async function savePromo(f: FormData): Promise<SaveResult> {
  return attempt(() => writePromo(f));
}

async function writePromo(f: FormData) {
  const c = await db();
  const code = (str(f, "code") ?? "").toUpperCase();
  const pct = num(f, "percent") ?? 0;
  const { error } = await c.from("sito_promo_codes").upsert({
    code,
    description: str(f, "description"),
    discount_bps: Math.round(pct * 100),
    valid_from: str(f, "valid_from"),
    valid_to: str(f, "valid_to"),
    active: f.get("active") === "on",
  });
  if (error) throw new Error(error.message);
  done(["/admin/promo"]);
}

export async function deletePromo(code: string) {
  const c = await db();
  await c.from("sito_promo_codes").delete().eq("code", code);
  done(["/admin/promo"]);
}

export async function saveSettings(f: FormData): Promise<SaveResult> {
  return attempt(() => writeSettings(f));
}

async function writeSettings(f: FormData) {
  const c = await db();
  const tax: Record<string, unknown> = {};
  for (const comune of ["Savona", "Albisola Superiore", "Albissola Marina"]) {
    const k = comune.replace(/\s/g, "_");
    const cpn = cents(f, `tax_${k}`);
    if (cpn) tax[comune] = { cents_per_person_night: cpn, max_nights: int(f, `taxmax_${k}`) ?? 0, exempt_under_age: int(f, `taxage_${k}`) ?? 0 };
  }
  const { data: current, error: e0 } = await c.from("sito_settings").select("tourist_tax").eq("id", 1).single();
  if (e0) throw e0;
  const { error } = await c
    .from("sito_settings")
    .update({
      company_name: str(f, "company_name") ?? "ABC Regia",
      company_vat: str(f, "company_vat"),
      contact_email: str(f, "contact_email"),
      notify_email: str(f, "notify_email"),
      whatsapp: phoneNumber(str(f, "whatsapp")),
      phone: str(f, "phone"),
      tourist_tax: joinConfig(tax, { ...splitConfig(current.tourist_tax).site, legal_name: str(f, "legal_name"), legal_address: str(f, "legal_address") }),
    })
    .eq("id", 1);
  if (error) throw new Error(error.message);
  done(["/admin/impostazioni"]);
}

/** "333 123 4567", "0039 333…" and "+39 (333)…" all become +39333…: an Italian mobile number may come without its prefix. */
function phoneNumber(v: string | null): string | null {
  if (!v) return null;
  const n = v.replace(/[^\d+]/g, "").replace(/^00/, "+");
  return /^3\d{8,9}$/.test(n) ? `+39${n}` : n;
}

export async function saveShowcase(f: FormData): Promise<SaveResult> {
  return attempt(async () => {
    const c = await db();
    const ids = f.getAll("id").map(String);
    const rows = ids.map((id, i) => ({ id, sort_order: i + 1, sea_distance_m: int(f, `sea_${id}`), max_guests: int(f, `guests_${id}`) ?? 1 }));
    for (const { id, ...row } of rows) {
      const { error } = await c.from("sito_listings").update(row).eq("id", id);
      if (error) throw new Error(error.message);
    }
    const covers = Object.fromEntries(ids.map((id) => [id, str(f, `cover_${id}`)]));
    await updateSiteConfig(c, (s) => ({
      ...s,
      hero: str(f, "hero"),
      homes: { ...s.homes, ...Object.fromEntries(ids.map((id) => [id, { ...s.homes[id], cover: covers[id] }])) },
    }));
    done(["/admin/vetrina", "/admin/case"]);
  });
}

export async function saveWinter(f: FormData): Promise<SaveResult> {
  return attempt(async () => {
    const c = await db();
    const day = (k: string) => {
      const md = `${str(f, `${k}_m`)}-${(str(f, `${k}_d`) ?? "").padStart(2, "0")}`;
      if (!isValidDay(`2026-${md}`)) throw new FormError("Questo giorno non esiste nel mese scelto.");
      return md;
    };
    const dates = { winter_from: day("from"), winter_to: day("to") };
    const homes = f.getAll("id").map(String).map((id) => [id, { winter: f.get(`winter_${id}`) === "on", month_price_cents: cents(f, `price_${id}`), energy: str(f, `energy_${id}`) }] as const);
    await updateSiteConfig(c, (s) => ({ ...s, ...dates, homes: { ...s.homes, ...Object.fromEntries(homes.map(([id, h]) => [id, { ...s.homes[id], ...h }])) } }));
    done(["/admin/inverno"]);
  });
}

/** `slug` is null for a new article: its web address is made from the title and then stays, so that links keep working. */
export async function savePost(slug: string | null, f: FormData): Promise<SaveResult> {
  return attempt(async () => {
    await db();
    const post: Post = {
      slug: slug ?? "",
      published: f.get("published") === "on",
      published_on: str(f, "published_on") ?? todayRome(),
      updated_at: new Date().toISOString(),
      comune: Object.values(PLACES).find((p) => p.comune === str(f, "comune"))?.comune ?? null,
      cover: str(f, "cover"),
      title: i18n(f, "title"),
      summary: i18n(f, "summary"),
      body: i18n(f, "body"),
    };
    const title = post.title.it || post.title.en || post.title.ru;
    if (!title) throw new FormError("Scrivi il titolo.");
    if (!isValidDay(post.published_on)) throw new FormError("La data non è valida.");
    if (post.published && !LANGS.some((l) => hasLang(post, l))) throw new FormError("Per pubblicare servono titolo e testo in almeno una lingua.");
    if (!slug) post.slug = slugify(title);
    if (!SLUG.test(post.slug)) throw new FormError("Il titolo deve contenere almeno una lettera o un numero.");
    await writePost(post, !slug);
    done(["/admin/blog"]);
    if (!slug) redirect(`/admin/blog/${post.slug}?nuovo=1`);
  });
}

export async function deletePost(slug: string) {
  await db();
  await removePost(slug);
  done(["/admin/blog"]);
  redirect("/admin/blog");
}

export async function syncNow() {
  await db();
  await syncAllIcal();
  done(["/admin/calendario", "/admin/case"]);
}
