import { z } from "zod";
import { getBusy, getListing, getSettings } from "@/lib/data";
import { syncIfStale } from "@/lib/ical-sync";
import { hasSupabase } from "@/lib/supabase/env";
import { computeQuote, eur } from "@/lib/pricing";
import { findPromo } from "@/lib/server-data";
import { serviceClient } from "@/lib/supabase/admin";
import { sendEmail, sendTelegram } from "@/lib/notify";
import { isValidDay, todayRome } from "@/lib/dates";
import { SITE_URL } from "@/lib/site";

const day = z.string().refine(isValidDay);
const Body = z.object({
  kind: z.enum(["breve", "lungo"]),
  listing_slug: z.string().max(80).optional(),
  checkin: day.optional(),
  checkout: day.optional(),
  adults: z.number().int().min(1).max(30),
  children: z.number().int().min(0).max(20),
  promo_code: z.string().max(30).nullable().optional(),
  full_name: z.string().trim().min(2).max(120),
  email: z.email().max(200),
  phone: z.string().trim().min(6).max(30),
  message: z.string().max(2000).nullable().optional(),
  source: z.string().max(80).nullable().optional(),
  invited_by: z.string().max(120).nullable().optional(),
  utm: z.string().max(300).nullable().optional(),
  language: z.enum(["it", "en", "ru"]),
  website: z.string().nullable().optional(), // honeypot
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  const b = parsed.data;
  if (b.website) return Response.json({ ok: true }); // bot: pretend success

  let listingId: string | null = null;
  let listingName = "";
  let quote = null;
  if (b.kind === "breve") {
    if (!b.listing_slug || !b.checkin || !b.checkout || b.checkin < todayRome()) {
      return Response.json({ ok: false, error: "dates" }, { status: 400 });
    }
    const listing = await getListing(b.listing_slug);
    if (!listing) return Response.json({ ok: false, error: "listing" }, { status: 404 });
    // Fresh Booking dates before checking availability (max ~20 s, only if older than 10 min).
    if (hasSupabase()) await syncIfStale(10);
    const [settings, busy, promo] = await Promise.all([getSettings(), getBusy(listing.id), findPromo(b.promo_code)]);
    const r = computeQuote(listing, settings, busy, { checkin: b.checkin, checkout: b.checkout, adults: b.adults, children: b.children }, promo);
    if (!r.ok) return Response.json({ ok: false, error: r.error }, { status: 409 });
    listingId = listing.id;
    listingName = listing.name;
    quote = r.quote;
  } else if (b.listing_slug) {
    const listing = await getListing(b.listing_slug);
    listingId = listing?.id ?? null;
    listingName = listing?.name ?? "";
  }

  const row = {
    listing_id: listingId,
    kind: b.kind,
    checkin: b.checkin ?? null,
    checkout: b.checkout ?? null,
    adults: b.adults,
    children: b.children,
    full_name: b.full_name,
    email: b.email,
    phone: b.phone,
    language: b.language,
    message: b.message ?? null,
    source: b.source ?? null,
    invited_by: b.invited_by ?? null,
    utm: b.utm || null,
    promo_code: quote?.promo_code ?? null,
    quote,
    total_cents: quote?.total_cents ?? null,
  };

  if (hasSupabase()) {
    const db = serviceClient();
    const { error } = await db.from("sito_requests").insert(row);
    if (error) {
      console.error("sito_requests insert", error);
      return Response.json({ ok: false, error: "db" }, { status: 500 });
    }
    if (row.promo_code) await db.rpc("sito_promo_used", { p_code: row.promo_code }).then(() => null, () => null);
  } else {
    console.log("[demo] richiesta", row);
  }

  const settings = await getSettings();
  const summary = [
    b.kind === "lungo" ? `AFFITTO LUNGO${listingName ? ` · ${listingName}` : ""}` : `${listingName}: ${b.checkin} → ${b.checkout} (${quote?.nights} notti)`,
    `Ospiti: ${b.adults} adulti, ${b.children} bambini`,
    quote ? `Totale indicativo: ${eur(quote.total_cents)}${quote.promo_code ? ` (codice ${quote.promo_code})` : ""}` : "",
    `Nome: ${b.full_name}`,
    `Tel: ${b.phone}`,
    `Email: ${b.email}`,
    `Lingua: ${b.language}`,
    b.source ? `Come ci ha trovato: ${b.source}` : "",
    b.invited_by ? `Consigliato da: ${b.invited_by}` : "",
    b.message ? `Messaggio: ${b.message}` : "",
    `Pannello: ${SITE_URL}/admin`,
  ]
    .filter(Boolean)
    .join("\n");

  await Promise.all([
    sendEmail(settings.notify_email || process.env.NOTIFY_EMAIL || settings.contact_email, `Nuova richiesta: ${listingName || "affitto lungo"} · ${b.full_name}`, summary, b.email),
    sendTelegram(`🏠 Nuova richiesta\n${summary}`),
    sendEmail(b.email, GUEST_SUBJECT[b.language], GUEST_TEXT[b.language](b.full_name, b.checkin ? listingName : "", b.checkin, b.checkout), settings.contact_email),
  ]);

  return Response.json({ ok: true, demo: !hasSupabase() });
}

const GUEST_SUBJECT = { it: "Abbiamo ricevuto la tua richiesta · ABC Regia", en: "We received your request · ABC Regia", ru: "Мы получили вашу заявку · ABC Regia" };
const GUEST_TEXT = {
  it: (n: string, l: string, a?: string, b?: string) => `Ciao ${n},\n\ngrazie per la richiesta${l ? ` per ${l} dal ${a} al ${b}` : ""}. Ti contattiamo al più presto per confermare disponibilità e condizioni. Nessun pagamento è stato addebitato.\n\nA presto,\nABC Regia`,
  en: (n: string, l: string, a?: string, b?: string) => `Hello ${n},\n\nthank you for your request${l ? ` for ${l} from ${a} to ${b}` : ""}. We will contact you shortly to confirm availability and terms. No payment has been taken.\n\nSee you soon,\nABC Regia`,
  ru: (n: string, l: string, a?: string, b?: string) => `Здравствуйте, ${n}!\n\nСпасибо за заявку${l ? ` на ${l} с ${a} по ${b}` : ""}. Мы скоро свяжемся с вами, чтобы подтвердить даты и условия. Никаких денег не списано.\n\nДо встречи,\nABC Regia`,
};
