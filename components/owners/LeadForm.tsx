"use client";
import { useState } from "react";
import { lastEstimate, OWNER_SERVICES, OWNER_TOWNS, ownersUrl, type OwnerService } from "@/lib/owners";
import type { OwnersCopy } from "@/lib/owners-copy";
import type { Lang } from "@/lib/types";

export function LeadForm({ lang, c, service }: { lang: Lang; c: OwnersCopy; service: OwnerService }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [before, after] = c.f_privacy.split("{link}");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    const res = await fetch("/api/proprietari", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...f, email: f.email || null, message: f.message || null, language: lang, estimate_cents: lastEstimate.cents, bedrooms: lastEstimate.bedrooms }),
    }).catch(() => null);
    setState((await res?.json().catch(() => null))?.ok ? "sent" : "error");
  }

  if (state === "sent") return <p role="status" className="card p-6 text-lg font-medium text-ink">{c.f_sent}</p>;
  return (
    <form className="card grid gap-4 p-5 text-ink md:p-6" onSubmit={submit}>
      <fieldset>
        <legend className="label">{c.f_service}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {OWNER_SERVICES.map((s) => (
            <label key={s} className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-line px-2 text-center font-semibold hover:border-brand has-checked:border-brand has-checked:bg-tint has-checked:text-brand has-focus-visible:outline-3 has-focus-visible:outline-g-blue">
              <input type="radio" name="service" value={s} defaultChecked={s === service} className="sr-only" />
              {c.f_services[s]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">{c.f_name}</span><input name="full_name" required minLength={2} maxLength={120} className="input" autoComplete="name" /></label>
        <label><span className="label">{c.f_phone}</span><input name="phone" type="tel" required minLength={6} maxLength={30} className="input" autoComplete="tel" /></label>
        <label>
          <span className="label">{c.f_town}</span>
          <select name="comune" required className="input" defaultValue="">
            <option value="" disabled>{c.f_town_pick}</option>
            {OWNER_TOWNS.map((t) => <option key={t}>{t}</option>)}
            <option value="Altro">{c.f_other}</option>
          </select>
        </label>
        <label><span className="label">{c.f_email}</span><input name="email" type="email" maxLength={200} className="input" autoComplete="email" /></label>
      </div>
      <label><span className="label">{c.f_msg}</span><textarea name="message" rows={3} maxLength={1500} placeholder={c.f_msg_ph} className="input" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state === "error" && <p role="alert" className="font-medium text-red">{c.f_error}</p>}
      <button className="btn-red text-[17px]" disabled={state === "sending"}>{state === "sending" ? c.f_sending : c.f_send}</button>
      <p className="text-sm text-muted">
        {before}
        <a href={ownersUrl(lang, "/privacy")} target="_blank" className="underline">{c.f_privacy_link}</a>
        {after}
      </p>
    </form>
  );
}
