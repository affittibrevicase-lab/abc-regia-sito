"use client";
import { useEffect, useState } from "react";
import { ContactButtons, type Contacts } from "./ContactButtons";
import { Icon } from "./Icon";
import type { Copy } from "@/lib/copy";
import type { Dict } from "@/lib/i18n";
import { monthLabel } from "@/lib/season";
import type { Lang } from "@/lib/types";

const REASONS_IT = ["Lavoro", "Studio", "Lavori in casa", "Cure", "Altro"]; // the request is read by the manager, in Italian

type Props = { lang: Lang; d: Dict; c: Copy; months: string[]; homes: { slug: string; name: string }[]; contacts: Contacts };

export function LongStayForm({ lang, d, c, months, homes, contacts }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [range, setRange] = useState<[number, number]>([0, Math.min(2, months.length - 1)]);
  const [reason, setReason] = useState(0);
  const [home, setHome] = useState("");
  const [a, b] = range;

  // Apartment pages link here with ?casa=<slug>, the home page search with ?da=<month>&a=<month>; read it in the browser so the page itself stays static.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const slug = q.get("casa");
    const from = months.indexOf(q.get("da") ?? "");
    const to = months.indexOf(q.get("a") ?? "");
    /* eslint-disable react-hooks/set-state-in-effect */
    if (slug && homes.some((h) => h.slug === slug)) setHome(slug);
    if (from >= 0 && to >= from) setRange([from, to]);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [homes, months]);

  const label = (i: number, l: Lang) => `${monthLabel(months[i], l)} ${months[i].slice(0, 4)}`;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const name = homes.find((h) => h.slug === home)?.name ?? "da consigliare";
    const message = [
      `Periodo: ${a === b ? `solo ${label(a, "it")}` : `da ${label(a, "it")} a ${label(b, "it")}`} (${b - a + 1} mesi)`,
      `Motivo: ${REASONS_IT[reason]}`,
      `Casa: ${name}`,
      f.get("message") ?? "",
    ].join("\n");
    const res = await fetch("/api/richiesta", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: "lungo",
        listing_slug: home || undefined,
        adults: Number(f.get("adults") || 1),
        children: 0,
        full_name: f.get("full_name"),
        email: f.get("email"),
        phone: f.get("phone"),
        message,
        source: f.get("source") || null,
        language: lang,
        website: f.get("website"),
      }),
    }).catch(() => null);
    setState((await res?.json().catch(() => null))?.ok ? "sent" : "error");
  }

  if (state === "sent") {
    return (
      <div className="card p-6" role="status">
        <h2 className="text-2xl">{d.sent_title}</h2>
        <p className="mt-2">{d.sent_text}</p>
      </div>
    );
  }

  const reachable = !!(contacts.whatsapp || contacts.phone);
  const period = a === b ? label(a, lang) : `${label(a, lang)} – ${label(b, lang)}`;
  const text = [
    c.wa_month,
    c.wa_period.replace("{p}", period),
    c.wa_place.replace("{h}", homes.find((h) => h.slug === home)?.name ?? c.l_any),
    c.wa_reason.replace("{r}", c.l_reasons[reason]),
  ].join("\n");

  return (
    <form onSubmit={submit} className="card p-4 sm:p-5">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {months.map((m, i) => {
          const on = i >= a && i <= b;
          return (
            <button
              key={m}
              type="button"
              aria-pressed={on}
              aria-label={label(i, lang)}
              // First tap picks a month, a later second tap closes the period, a third starts again.
              onClick={() => setRange(a === b && i > a ? [a, i] : [i, i])}
              className={`min-h-14 rounded-xl border font-semibold capitalize ${on ? "border-brand bg-brand text-white" : "border-line bg-white hover:bg-soft"}`}
            >
              {m.endsWith("-09") && <span className="block text-[13px] font-normal normal-case">{c.l_mid}</span>}
              {monthLabel(m, lang, "short")}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4">
        <p className="text-xl font-bold" aria-live="polite">
          {a === b ? `${c.l_only} ${label(a, lang)}` : `${c.l_from} ${label(a, lang)} ${c.l_to} ${label(b, lang)}`}
        </p>
        <fieldset>
          <legend className="label">{c.l_reason}</legend>
          <div className="flex flex-wrap gap-2">
            {c.l_reasons.map((r, i) => (
              <button
                key={r}
                type="button"
                aria-pressed={reason === i}
                onClick={() => setReason(i)}
                className={`min-h-11 rounded-xl border px-4 font-medium ${reason === i ? "border-brand bg-tint text-brand" : "border-line hover:bg-soft"}`}
              >
                {r}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
          <label>
            <span className="label">{c.l_home}</span>
            <select className="input" value={home} onChange={(e) => setHome(e.target.value)}>
              <option value="">{c.l_any}</option>
              {homes.map((h) => (
                <option key={h.slug} value={h.slug}>{h.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">{c.l_people}</span>
            <input name="adults" type="number" min={1} max={8} defaultValue={1} className="input" />
          </label>
        </div>
        <ContactButtons contacts={contacts} text={text} labels={{ write: c.write, call: c.call }} />
        <details open={!reachable} className="group/form">
          <summary className={reachable ? "flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 text-center font-semibold text-brand [&::-webkit-details-marker]:hidden" : "hidden"}>
            {c.or_form}
            <Icon name="down" className="h-5 w-5 group-open/form:rotate-180" />
          </summary>
          <div className="grid gap-4">
            <label><span className="label">{d.name}</span><input name="full_name" required minLength={2} maxLength={120} className="input" autoComplete="name" /></label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label><span className="label">{d.phone}</span><input name="phone" type="tel" required minLength={6} maxLength={30} className="input" autoComplete="tel" /></label>
              <label><span className="label">{d.email}</span><input name="email" type="email" required className="input" autoComplete="email" /></label>
            </div>
            <label>
              <span className="label">{d.how_found}</span>
              <select name="source" className="input" defaultValue="">
                <option value="">…</option>
                {d.how_found_opts.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <label><span className="label">{d.message}</span><textarea name="message" rows={2} maxLength={1500} className="input" /></label>
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" required className="h-6 w-6 shrink-0 accent-brand" />
              <a href={`/${lang}/privacy`} target="_blank" className="inline-flex min-h-11 items-center underline">{d.privacy_ok}</a>
            </label>
            {state === "error" && <p className="font-medium text-red">{d.err_generic}</p>}
            <button className="btn-red text-[17px]" disabled={state === "sending"}>{state === "sending" ? d.sending : c.l_send}</button>
          </div>
        </details>
      </div>
    </form>
  );
}
