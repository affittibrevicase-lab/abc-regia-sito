"use client";
import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const L = {
  it: { from: "Dal mese", months: "Per quanti mesi", area: "Zona preferita", any: "Indifferente" },
  en: { from: "From month", months: "For how many months", area: "Preferred area", any: "Any" },
  ru: { from: "С какого месяца", months: "На сколько месяцев", area: "Район", any: "Любой" },
};

export function LongStayForm({ lang, d }: { lang: Lang; d: Dict }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const l = L[lang];
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const msg = `${l.from}: ${f.get("from")} · ${l.months}: ${f.get("months")} · ${l.area}: ${f.get("area")}\n${f.get("message") ?? ""}`;
    const res = await fetch("/api/richiesta", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: "lungo",
        adults: Number(f.get("adults") || 1),
        children: 0,
        full_name: f.get("full_name"),
        email: f.get("email"),
        phone: f.get("phone"),
        message: msg,
        source: f.get("source") || null,
        language: lang,
        website: f.get("website"),
      }),
    });
    setState((await res.json().catch(() => null))?.ok ? "sent" : "error");
  }
  if (state === "sent") return <p className="card p-6 text-lg">✅ {d.sent_text}</p>;
  return (
    <form className="card grid gap-3 p-6 sm:grid-cols-2" onSubmit={submit}>
      <label><span className="label">{l.from}</span><input name="from" type="month" required className="input" /></label>
      <label>
        <span className="label">{l.months}</span>
        <select name="months" className="input">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select>
      </label>
      <label>
        <span className="label">{l.area}</span>
        <select name="area" className="input"><option>{l.any}</option><option>Savona</option><option>Albisola Superiore</option></select>
      </label>
      <label><span className="label">{d.adults}</span><input name="adults" type="number" min={1} max={8} defaultValue={1} className="input" /></label>
      <input name="full_name" required minLength={2} className="input" placeholder={d.name} />
      <input name="phone" type="tel" required className="input" placeholder={d.phone} />
      <input name="email" type="email" required className="input sm:col-span-2" placeholder={d.email} />
      <select name="source" className="input sm:col-span-2" defaultValue=""><option value="" disabled>{d.how_found}</option>{d.how_found_opts.map((o) => <option key={o}>{o}</option>)}</select>
      <textarea name="message" rows={3} className="input sm:col-span-2" placeholder={d.message} />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex gap-2 text-sm text-muted sm:col-span-2"><input type="checkbox" required /><a href={`/${lang}/privacy`} target="_blank" className="underline">{d.privacy_ok}</a></label>
      {state === "error" && <p className="text-sm text-g-red">{d.err_generic}</p>}
      <button className="btn-primary sm:col-span-2" disabled={state === "sending"}>{state === "sending" ? d.sending : d.send}</button>
    </form>
  );
}
