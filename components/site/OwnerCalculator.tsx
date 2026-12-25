"use client";
import { useState } from "react";
import { eur } from "@/lib/pricing";
import type { Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

// Indicative season model (May–Sep, ~153 nights). Tune numbers when real data is available.
const NIGHTLY: Record<number, number> = { 0: 70, 1: 90, 2: 120, 3: 150, 4: 180 };
const OCCUPANCY = 0.62;

export function estimate(bedrooms: number, sea: boolean, comune: string) {
  let n = NIGHTLY[Math.min(4, bedrooms)] ?? 90;
  if (sea) n *= 1.2;
  if (comune === "Savona") n *= 0.92;
  return Math.round(n * 153 * OCCUPANCY) * 100;
}

export function OwnerCalculator({ lang, d }: { lang: Lang; d: Dict }) {
  const [comune, setComune] = useState("Albisola Superiore");
  const [bedrooms, setBedrooms] = useState(1);
  const [sea, setSea] = useState(true);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const est = estimate(bedrooms, sea, comune);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/proprietari", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        full_name: f.get("full_name"),
        email: f.get("email") || null,
        phone: f.get("phone") || null,
        address: f.get("address") || null,
        message: f.get("message") || null,
        comune,
        bedrooms,
        sea,
        estimate_cents: est,
        website: f.get("website"),
      }),
    }).catch(() => null);
    setState((await res?.json().catch(() => null))?.ok ? "sent" : "error");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-5 sm:p-6">
        <h2 className="text-2xl">{d.calc_title}</h2>
        <div className="mt-4 grid gap-4">
          <label>
            <span className="label">{d.calc_comune}</span>
            <select className="input" value={comune} onChange={(e) => setComune(e.target.value)}>
              <option>Albisola Superiore</option>
              <option>Albissola Marina</option>
              <option>Savona</option>
            </select>
          </label>
          <label>
            <span className="label">{d.calc_rooms}</span>
            <input type="range" min={0} max={4} value={bedrooms} onChange={(e) => setBedrooms(Number(e.target.value))} className="w-full accent-brand" />
            <span className="text-sm">{bedrooms === 0 ? "Studio" : bedrooms === 4 ? "4+" : bedrooms}</span>
          </label>
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" checked={sea} onChange={(e) => setSea(e.target.checked)} className="h-6 w-6 shrink-0 accent-brand" />
            <span>{d.calc_sea}</span>
          </label>
        </div>
        <div className="mt-6 rounded-2xl bg-tint p-5">
          <p className="text-sm text-muted">{d.calc_result}</p>
          <p className="mt-1 text-3xl font-bold text-brand">
            ≈ {eur(Math.round(est * 0.85 / 10000) * 10000, lang)} – {eur(Math.round(est * 1.15 / 10000) * 10000, lang)}
          </p>
          <p className="mt-2 text-sm text-muted">{d.calc_note}</p>
        </div>
      </div>
      <form className="card p-5 sm:p-6" onSubmit={submit}>
        <h2 className="text-2xl">{d.lead_title}</h2>
        {state === "sent" ? (
          <p className="mt-6 text-lg">{d.sent_text}</p>
        ) : (
          <div className="mt-4 grid gap-3">
            <label><span className="label">{d.name}</span><input name="full_name" required minLength={2} className="input" autoComplete="name" /></label>
            <label><span className="label">{d.phone}</span><input name="phone" type="tel" required className="input" autoComplete="tel" /></label>
            <label><span className="label">{d.email}</span><input name="email" type="email" className="input" autoComplete="email" /></label>
            <label><span className="label">{d.lead_address}</span><input name="address" className="input" /></label>
            <label><span className="label">{d.message}</span><textarea name="message" rows={2} className="input" /></label>
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" required className="h-6 w-6 shrink-0 accent-brand" />
              <a href={`/${lang}/privacy`} target="_blank" className="inline-flex min-h-11 items-center underline">{d.privacy_ok}</a>
            </label>
            {state === "error" && <p className="font-medium text-red">{d.err_generic}</p>}
            <button className="btn-red" disabled={state === "sending"}>{state === "sending" ? d.sending : d.send}</button>
          </div>
        )}
      </form>
    </div>
  );
}
