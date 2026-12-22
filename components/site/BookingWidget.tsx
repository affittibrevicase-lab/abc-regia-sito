"use client";
import { useEffect, useMemo, useState } from "react";
import { Calendar } from "./Calendar";
import { computeQuote, eur } from "@/lib/pricing";
import type { Dict } from "@/lib/i18n";
import type { BusyRange, Lang, Listing, Promo, SiteSettings } from "@/lib/types";

type Props = {
  lang: Lang;
  d: Dict;
  listing: Listing;
  settings: SiteSettings;
  busy: BusyRange[];
  today: string;
  initial: { checkin?: string; checkout?: string; guests?: number; promo?: string; invitedBy?: string };
};

export function BookingWidget({ lang, d, listing, settings, busy, today, initial }: Props) {
  const [checkin, setCheckin] = useState<string | null>(initial.checkin ?? null);
  const [checkout, setCheckout] = useState<string | null>(initial.checkout ?? null);
  const [adults, setAdults] = useState(Math.min(initial.guests || 2, listing.max_guests));
  const [children, setChildren] = useState(0);
  const [promoInput, setPromoInput] = useState(initial.promo ?? "");
  const [promo, setPromo] = useState<Promo | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const result = useMemo(() => {
    if (!checkin || !checkout) return null;
    return computeQuote(listing, settings, busy, { checkin, checkout, adults, children }, promo);
  }, [checkin, checkout, adults, children, promo, listing, settings, busy]);

  const errText = (r: NonNullable<typeof result>) =>
    r.ok ? null : r.error === "min_nights" ? d.err_min.replace("{n}", String(r.min_nights)) : r.error === "busy" ? d.err_busy : r.error === "guests" ? d.err_guests : d.err_dates;

  async function applyPromo(code = promoInput) {
    setPromoMsg(null);
    const res = await fetch("/api/promo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
    const j = await res?.json().catch(() => null);
    if (j?.ok) {
      setPromo(j.promo);
      setPromoMsg(d.promo_ok);
    } else {
      setPromo(null);
      setPromoMsg(d.promo_bad);
    }
  }

  // A code that came with the link is applied without a click.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initial.promo) void applyPromo(initial.promo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!result || !result.ok) {
      setError(result ? errText(result) : d.err_dates);
      return;
    }
    const f = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/richiesta", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: "breve",
        listing_slug: listing.slug,
        checkin,
        checkout,
        adults,
        children,
        promo_code: promo?.code ?? null,
        full_name: f.get("full_name"),
        email: f.get("email"),
        phone: f.get("phone"),
        message: f.get("message") || null,
        source: f.get("source") || null,
        invited_by: f.get("invited_by") || null,
        language: lang,
        utm: typeof window !== "undefined" ? window.location.search.slice(0, 300) : null,
        website: f.get("website"),
      }),
    });
    const j = await res.json().catch(() => null);
    if (j?.ok) setState("sent");
    else {
      setState("error");
      setError(j?.error === "busy" ? d.err_busy : d.err_generic);
    }
  }

  if (state === "sent") {
    return (
      <div className="card p-6 text-center">
        <p className="text-4xl">🎉</p>
        <h3 className="mt-2 text-xl font-semibold">{d.sent_title}</h3>
        <p className="mt-2 text-muted">{d.sent_text}</p>
      </div>
    );
  }

  const q = result?.ok ? result.quote : null;

  return (
    <form onSubmit={submit} className="card scroll-mt-32 p-5" id="prenota">
      <h2 className="text-xl font-semibold">{d.book_title}</h2>
      <p className="mt-1 text-sm text-muted">{d.book_note}</p>

      <div className="mt-4">
        <Calendar
          lang={lang}
          busy={busy}
          checkin={checkin}
          checkout={checkout}
          today={today}
          busyLabel={d.legend_busy}
          onChange={(a, b) => {
            setCheckin(a);
            setCheckout(b);
          }}
        />
        <div className="mt-2 flex items-center justify-between text-sm text-muted">
          <span>
            {checkin ? checkin.split("-").reverse().join("/") : "—"} → {checkout ? checkout.split("-").reverse().join("/") : "—"}
          </span>
          {(checkin || checkout) && (
            <button type="button" className="text-brand" onClick={() => (setCheckin(null), setCheckout(null))}>
              {d.clear}
            </button>
          )}
        </div>
        {!checkout && <p className="mt-1 text-xs text-muted">{d.pick_dates}</p>}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label>
          <span className="label">{d.adults}</span>
          <select className="input" value={adults} onChange={(e) => setAdults(Number(e.target.value))}>
            {Array.from({ length: listing.max_guests }, (_, i) => i + 1).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">{d.children}</span>
          <select className="input" value={children} onChange={(e) => setChildren(Number(e.target.value))}>
            {Array.from({ length: Math.max(0, listing.max_guests - adults) + 1 }, (_, i) => i).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 flex gap-2">
        <input className="input" placeholder={d.promo} value={promoInput} onChange={(e) => setPromoInput(e.target.value.toUpperCase())} />
        <button type="button" className="btn-ghost shrink-0" onClick={() => applyPromo()} disabled={!promoInput}>
          {d.promo_apply}
        </button>
      </div>
      {promoMsg && <p className={`mt-1 text-sm ${promo ? "text-g-green" : "text-g-red"}`}>{promoMsg}</p>}

      {result && !result.ok && <p className="mt-3 rounded-xl bg-g-red/10 p-3 text-sm text-g-red">{errText(result)}</p>}

      {q && (
        <div className="mt-4 space-y-1.5 rounded-2xl bg-soft p-4 text-sm">
          <Row a={`${eur(Math.round(q.stay_cents / q.nights), lang)} × ${q.nights} ${d.nights}`} b={eur(q.stay_cents, lang)} />
          {q.discount_cents > 0 && <Row a={`${d.discount} ${q.promo_code}`} b={`−${eur(q.discount_cents, lang)}`} green />}
          <Row a={d.cleaning} b={eur(q.cleaning_cents, lang)} />
          <Row a={d.tourist_tax} b={q.tourist_tax_known ? eur(q.tourist_tax_cents, lang) : d.tourist_tax_local} small={!q.tourist_tax_known} />
          <div className="border-t border-line pt-2">
            <Row a={<b>{d.total}</b>} b={<b className="text-lg">{eur(q.total_cents, lang)}</b>} />
          </div>
          {q.booking_compare_cents > 0 && (
            <p className="text-xs text-muted">
              {d.on_booking} <s>{eur(q.booking_compare_cents, lang)}</s> ·{" "}
              <span className="font-medium text-g-green">
                {d.you_save} {eur(q.booking_compare_cents - (q.stay_cents - q.discount_cents + q.cleaning_cents), lang)}
              </span>
            </p>
          )}
        </div>
      )}

      <div className="mt-4 grid gap-3">
        <input name="full_name" required minLength={2} maxLength={120} className="input" placeholder={d.name} autoComplete="name" />
        <input name="email" type="email" required className="input" placeholder={d.email} autoComplete="email" />
        <input name="phone" type="tel" required minLength={6} maxLength={30} className="input" placeholder={d.phone} autoComplete="tel" />
        <select name="source" className="input" defaultValue="">
          <option value="" disabled>
            {d.how_found}
          </option>
          {d.how_found_opts.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <input name="invited_by" defaultValue={initial.invitedBy} maxLength={120} className="input" placeholder={d.invited_by} />
        <textarea name="message" maxLength={2000} rows={3} className="input" placeholder={d.message} />
        {/* honeypot against bots */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" required className="mt-1" />
          <span>
            <a href={`/${lang}/privacy`} target="_blank" className="underline">
              {d.privacy_ok}
            </a>
          </span>
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-g-red">{error}</p>}
      <button className="btn-primary mt-4 w-full" disabled={state === "sending"}>
        {state === "sending" ? d.sending : d.send}
      </button>
    </form>
  );
}

function Row({ a, b, green, small }: { a: React.ReactNode; b: React.ReactNode; green?: boolean; small?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 ${green ? "text-g-green" : ""}`}>
      <span>{a}</span>
      <span className={small ? "text-right text-xs text-muted" : ""}>{b}</span>
    </div>
  );
}
