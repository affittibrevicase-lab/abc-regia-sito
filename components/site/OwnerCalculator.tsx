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
    });
    setState((await res.json().catch(() => null))?.ok ? "sent" : "error");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-6">
        <h2 className="text-xl font-semibold">{d.calc_title}</h2>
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
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={sea} onChange={(e) => setSea(e.target.checked)} className="accent-brand" />
            <span>{d.calc_sea}</span>
          </label>
        </div>
        <div className="mt-6 rounded-2xl bg-g-green/10 p-5">
          <p className="text-sm text-muted">{d.calc_result}</p>
          <p className="mt-1 text-3xl font-bold text-g-green">
            ≈ {eur(Math.round(est * 0.85 / 10000) * 10000, lang)} – {eur(Math.round(est * 1.15 / 10000) * 10000, lang)}
          </p>
          <p className="mt-2 text-xs text-muted">{d.calc_note}</p>
        </div>
      </div>
      <form className="card p-6" onSubmit={submit}>
        <h2 className="text-xl font-semibold">{d.lead_title}</h2>
        {state === "sent" ? (
          <p className="mt-6 text-lg">✅ {d.sent_text}</p>
        ) : (
          <div className="mt-4 grid gap-3">
            <input name="full_name" required minLength={2} className="input" placeholder={d.name} />
            <input name="phone" type="tel" required className="input" placeholder={d.phone} />
            <input name="email" type="email" className="input" placeholder={d.email} />
            <input name="address" className="input" placeholder={d.lead_address} />
            <textarea name="message" rows={3} className="input" placeholder={d.message} />
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label className="flex gap-2 text-sm text-muted">
              <input type="checkbox" required />
              <a href={`/${lang}/privacy`} target="_blank" className="underline">{d.privacy_ok}</a>
            </label>
            {state === "error" && <p className="text-sm text-g-red">{d.err_generic}</p>}
            <button className="btn-primary" disabled={state === "sending"}>{state === "sending" ? d.sending : d.send}</button>
          </div>
        )}
      </form>
    </div>
  );
}
