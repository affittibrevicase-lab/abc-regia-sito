"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Calendar } from "./Calendar";
import { ContactButtons, type Contacts } from "./ContactButtons";
import { Icon } from "./Icon";
import { Spinner } from "./SearchBar";
import { isValidDay, todayRome } from "@/lib/dates";
import { computeQuote, eur, type Bookable, type PriceSettings } from "@/lib/pricing";
import type { Copy } from "@/lib/copy";
import type { Dict } from "@/lib/i18n";
import type { BusyRange, Lang, Promo } from "@/lib/types";

type Props = {
  lang: Lang;
  d: Dict;
  c: Copy;
  contacts: Contacts;
  /** "{n} recommends this home…", for links from a guest's postcard; null when the guest club is off. */
  welcome: string | null;
  listing: Bookable;
  settings: PriceSettings;
};

/** Must be inside <Suspense>: it reads dates, guests and the friend code from the page address, in the browser. */
export function BookingWidget({ lang, d, c, contacts, welcome, listing, settings }: Props) {
  const sp = useSearchParams();
  const today = todayRome();
  const [initial] = useState(() => {
    const ci = sp.get("checkin");
    const co = sp.get("checkout");
    const ok = isValidDay(ci) && isValidDay(co) && ci >= today && co > ci;
    return {
      checkin: ok ? ci : undefined,
      checkout: ok ? co : undefined,
      guests: Number(sp.get("guests")) || undefined,
      promo: sp.get("codice")?.slice(0, 30).toUpperCase(),
      invitedBy: sp.get("da")?.trim().slice(0, 40) || undefined,
    };
  });
  // null = still loading; the calendar opens at once and the busy days appear a moment later.
  const [busyNow, setBusy] = useState<BusyRange[] | null>(null);
  const busy = useMemo(() => busyNow ?? [], [busyNow]);
  useEffect(() => {
    fetch("/api/busy")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setBusy(j?.[listing.id] ?? []))
      .catch(() => setBusy([])); // the server checks the dates again when the request is sent
  }, [listing.id]);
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
    }).catch(() => null);
    const j = await res?.json().catch(() => null);
    if (j?.ok) setState("sent");
    else {
      setState("error");
      setError(j?.error === "busy" ? d.err_busy : d.err_generic);
    }
  }

  if (state === "sent") {
    return (
      <div className="card p-6 text-center" role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#137333] text-white"><Icon name="check" className="h-8 w-8" /></span>
        <h2 className="mt-3 text-2xl">{d.sent_title}</h2>
        <p className="mt-2 text-muted">{d.sent_text}</p>
      </div>
    );
  }

  const q = result?.ok ? result.quote : null;
  const reachable = !!(contacts.whatsapp || contacts.phone);
  // What the guest has chosen, ready to send on WhatsApp.
  const text = [
    c.wa_home.replace("{h}", listing.name),
    checkin && checkout && c.wa_dates.replace("{a}", day(checkin)).replace("{b}", day(checkout)),
    c.wa_guests.replace("{n}", children ? `${adults} + ${children} (${d.children.toLowerCase()})` : String(adults)),
    q && c.wa_total.replace("{t}", eur(q.total_cents, lang)),
    promo && c.wa_code.replace("{c}", promo.code),
    promo && initial.invitedBy && c.wa_from.replace("{n}", initial.invitedBy),
  ].filter(Boolean).join("\n");

  return (
    <form onSubmit={submit} className="card p-4 sm:p-5">
      <h2 className="text-2xl">{reachable ? c.book_bar : d.book_title}</h2>
      <p className="mt-1 text-[15px] text-muted">{reachable ? c.book_contact : d.book_note}</p>
      {welcome && initial.promo && initial.invitedBy && <p className="mt-3 rounded-xl bg-tint p-3 font-semibold break-words">{welcome.replace("{n}", initial.invitedBy)}</p>}

      <div className="mt-4">
        <Calendar
          lang={lang}
          busy={busy}
          checkin={checkin}
          checkout={checkout}
          today={today}
          busyLabel={d.legend_busy}
          loading={busyNow === null}
          onChange={(a, b) => {
            setCheckin(a);
            setCheckout(b);
          }}
        />
        <div className="mt-2 flex min-h-11 items-center justify-between gap-3" aria-live="polite">
          {checkin ? (
            <>
              <span>
                {d.search_checkin} <b>{day(checkin)}</b>
                {checkout && <>, {d.search_checkout.toLowerCase()} <b>{day(checkout)}</b></>}
              </span>
              <button type="button" className="min-h-11 px-2 font-semibold text-brand" onClick={() => (setCheckin(null), setCheckout(null))}>{d.clear}</button>
            </>
          ) : (
            <span className="text-muted">{d.pick_dates}</span>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label>
          <span className="label">{d.adults}</span>
          <select className="input" value={adults} onChange={(e) => {
              const n = Number(e.target.value);
              setAdults(n);
              setChildren((c) => Math.min(c, listing.max_guests - n));
            }}>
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

      {result && !result.ok && <p className="mt-3 rounded-xl bg-red/10 p-3 font-medium text-red-dark">{errText(result)}</p>}

      {q && (
        <div className="mt-4 space-y-1.5 rounded-xl bg-soft p-4 text-[15px]">
          <Row a={`${eur(Math.round(q.stay_cents / q.nights), lang)} × ${q.nights} ${d.nights}`} b={eur(q.stay_cents, lang)} />
          {q.discount_cents > 0 && <Row a={`${d.discount} ${q.promo_code}`} b={`−${eur(q.discount_cents, lang)}`} green />}
          <Row a={d.cleaning} b={eur(q.cleaning_cents, lang)} />
          <Row a={d.tourist_tax} b={q.tourist_tax_known ? eur(q.tourist_tax_cents, lang) : d.tourist_tax_local} small={!q.tourist_tax_known} />
          <div className="border-t border-line pt-2">
            <Row a={<b>{d.total}</b>} b={<b className="text-lg">{eur(q.total_cents, lang)}</b>} />
          </div>
          {q.booking_compare_cents > 0 && (
            <p className="text-sm text-muted">
              {d.on_booking} <s>{eur(q.booking_compare_cents, lang)}</s> ·{" "}
              <span className="font-medium text-[#137333]">
                {d.you_save} {eur(q.booking_compare_cents - (q.stay_cents - q.discount_cents + q.cleaning_cents), lang)}
              </span>
            </p>
          )}
        </div>
      )}

      <div className="mt-3">
        <details className="group" open={!!initial.promo}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-semibold text-brand [&::-webkit-details-marker]:hidden">
            {c.extra}
            <Icon name="down" className="h-5 w-5 group-open:rotate-180" />
          </summary>
          <div className="grid gap-3 pt-2">
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1"><Field label={d.promo}><input className="input" value={promoInput} onChange={(e) => setPromoInput(e.target.value.toUpperCase())} onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                if (promoInput) void applyPromo();
              }} /></Field></div>
              <button type="button" className="btn-ghost shrink-0" onClick={() => applyPromo()} disabled={!promoInput}>{d.promo_apply}</button>
            </div>
            {promoMsg && <p role="status" className={`font-medium ${promo ? "text-[#137333]" : "text-red"}`}>{promoMsg}</p>}
            <Field label={d.invited_by}><input name="invited_by" defaultValue={initial.invitedBy} maxLength={120} className="input" /></Field>
          </div>
        </details>
      </div>

      <ContactButtons contacts={contacts} text={text} labels={{ write: c.write, call: c.call }} className="mt-4" />

      {/* With a number set, writing or calling comes first and the request form waits behind one line. */}
      <details open={!reachable} className="group/form">
        <summary className={reachable ? "mt-2 flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 text-center font-semibold text-brand [&::-webkit-details-marker]:hidden" : "hidden"}>
          {c.or_form}
          <Icon name="down" className="h-5 w-5 group-open/form:rotate-180" />
        </summary>
        <div className="mt-5 grid gap-3">
          <Field label={d.name}><input name="full_name" required minLength={2} maxLength={120} className="input" autoComplete="name" /></Field>
          <Field label={d.phone}><input name="phone" type="tel" required minLength={6} maxLength={30} className="input" autoComplete="tel" /></Field>
          <Field label={d.email}><input name="email" type="email" required className="input" autoComplete="email" /></Field>
          <Field label={d.how_found}>
            <select name="source" className="input" defaultValue="">
              <option value="">…</option>
              {d.how_found_opts.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field label={d.message}><textarea name="message" maxLength={2000} rows={2} className="input" /></Field>
          {/* honeypot against bots */}
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" required className="h-6 w-6 shrink-0 accent-brand" />
            <span>
              <a href={`/${lang}/privacy`} target="_blank" className="inline-flex min-h-11 items-center underline">
                {d.privacy_ok}
              </a>
            </span>
          </label>
        </div>
        {error && <p role="alert" className="mt-3 font-medium text-red">{error}</p>}
        <button className="btn-red mt-4 w-full text-[17px]" disabled={state === "sending"}>
          {state === "sending" && <Spinner />}
          {state === "sending" ? d.sending : d.send}
        </button>
      </details>
    </form>
  );
}

const day = (s: string) => s.split("-").reverse().join(".");

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function Row({ a, b, green, small }: { a: React.ReactNode; b: React.ReactNode; green?: boolean; small?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 ${green ? "text-[#137333]" : ""}`}>
      <span>{a}</span>
      <span className={small ? "text-right text-sm text-muted" : ""}>{b}</span>
    </div>
  );
}
