"use client";
import { useEffect, useState } from "react";
import type { Copy } from "@/lib/copy";
import type { Dict } from "@/lib/i18n";
import { monthLabel } from "@/lib/season";
import type { Lang } from "@/lib/types";

const REASONS_IT = ["Lavoro", "Studio", "Lavori in casa", "Cure", "Altro"]; // the request is read by the manager, in Italian

type Props = { lang: Lang; d: Dict; c: Copy; months: string[]; homes: { slug: string; name: string }[] };

export function LongStayForm({ lang, d, c, months, homes }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [range, setRange] = useState<[number, number]>([0, Math.min(2, months.length - 1)]);
  const [reason, setReason] = useState(0);
  const [home, setHome] = useState("");
  const [a, b] = range;

  // The home page links here with ?casa=<slug>; read it in the browser so the page itself stays static.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("casa");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (slug && homes.some((h) => h.slug === slug)) setHome(slug);
  }, [homes]);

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
      <div className="bg-cream p-6 text-ink">
        <h2 className="text-3xl">{d.sent_title}</h2>
        <p className="mt-2">{d.sent_text}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <div className="grid grid-cols-3 gap-1 sm:grid-cols-[repeat(auto-fit,minmax(64px,1fr))]">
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
              className={`min-h-16 font-semibold capitalize ${on ? "bg-sun text-ink" : "bg-white/20 text-cream hover:bg-white/30"}`}
            >
              {m.endsWith("-09") && <span className="block text-[13px] font-normal normal-case">{c.l_mid}</span>}
              {monthLabel(m, lang, "short")}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 bg-cream p-5 text-ink">
        <p className="font-display text-3xl leading-tight" aria-live="polite">
          {a === b ? `${c.l_only} ${label(a, lang)}` : `${c.l_from} ${label(a, lang)} ${c.l_to} ${label(b, lang)}`}
        </p>
        <fieldset>
          <legend className="mb-2 font-semibold">{c.l_reason}</legend>
          <div className="flex flex-wrap gap-2">
            {c.l_reasons.map((r, i) => (
              <button
                key={r}
                type="button"
                aria-pressed={reason === i}
                onClick={() => setReason(i)}
                className={`min-h-11 border-2 border-sea px-4 ${reason === i ? "bg-sea text-white" : "text-ink"}`}
              >
                {r}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-[1fr_150px]">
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
        <input name="full_name" required minLength={2} maxLength={120} className="input" placeholder={d.name} aria-label={d.name} autoComplete="name" />
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="phone" type="tel" required minLength={6} maxLength={30} className="input" placeholder={d.phone} aria-label={d.phone} autoComplete="tel" />
          <input name="email" type="email" required className="input" placeholder={d.email} aria-label={d.email} autoComplete="email" />
        </div>
        <select name="source" className="input" defaultValue="" aria-label={d.how_found}>
          <option value="" disabled>{d.how_found}</option>
          {d.how_found_opts.map((o) => <option key={o}>{o}</option>)}
        </select>
        <textarea name="message" rows={2} maxLength={1500} className="input" placeholder={d.message} aria-label={d.message} />
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <label className="flex gap-2 text-sm">
          <input type="checkbox" required />
          <a href={`/${lang}/privacy`} target="_blank" className="underline">{d.privacy_ok}</a>
        </label>
        {state === "error" && <p className="text-sm text-g-red">{d.err_generic}</p>}
        <button className="btn min-h-13 bg-sun text-ink hover:bg-[#ffd14f]" disabled={state === "sending"}>{state === "sending" ? d.sending : c.ask_price}</button>
      </div>
    </form>
  );
}
