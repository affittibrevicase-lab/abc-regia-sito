"use client";
import { useState } from "react";
import type { I18nText } from "@/lib/types";
import { SaveForm, type SaveResult } from "./SaveForm";

type Home = { id: string; name: string; photos: string[]; photo: string | null; label: I18nText; x: number; sea: number | null; guests: number };

const LANGS = [["it", "Italiano"], ["en", "Inglese"], ["ru", "Russo"]] as const;

export function WindowsEditor({ homes: initial, action }: { homes: Home[]; action: (f: FormData) => Promise<SaveResult> }) {
  const [homes, setHomes] = useState(initial);
  const [choosing, setChoosing] = useState<string | null>(null);
  const set = (id: string, patch: Partial<Home>) => setHomes((all) => all.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  const move = (i: number, dir: -1 | 1) =>
    setHomes((all) => {
      const next = [...all];
      [next[i], next[i + dir]] = [next[i + dir], next[i]];
      return next;
    });

  return (
    <SaveForm action={action} button="Salva la vetrina" className="space-y-4" buttonClass="sticky bottom-0 border-t border-line bg-soft py-3">
      {homes.map((h, i) => (
        <section key={h.id} className="card grid gap-4 p-4 sm:grid-cols-[150px_1fr]">
          <input type="hidden" name="id" value={h.id} />
          <input type="hidden" name={`photo_${h.id}`} value={h.photo ?? ""} />
          <div>
            <div className="aspect-[54/92] w-32 overflow-hidden border-8 border-cream bg-soft shadow-md sm:w-full">
              {h.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={h.photo} alt="" className="h-full w-full object-cover" style={{ objectPosition: `${h.x}% 50%` }} />
              )}
            </div>
            <label className="mt-2 block text-xs text-muted">
              Sposta la foto
              <input type="range" name={`x_${h.id}`} min={0} max={100} value={h.x} onChange={(e) => set(h.id, { x: Number(e.target.value) })} className="w-full accent-brand" />
            </label>
          </div>
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-auto text-lg font-semibold">{i + 1}. {h.name}</h2>
              {i >= 6 && <span className="chip text-xs">non in vetrina: le finestre sono 6</span>}
              <button type="button" className="btn-ghost min-h-11 min-w-11 px-3" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Sposta ${h.name} prima`}>▲</button>
              <button type="button" className="btn-ghost min-h-11 min-w-11 px-3" disabled={i === homes.length - 1} onClick={() => move(i, 1)} aria-label={`Sposta ${h.name} dopo`}>▼</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {LANGS.map(([k, name]) => (
                <label key={k}>
                  <span className="label">Scritta, {name.toLowerCase()}</span>
                  <input name={`label_${k}_${h.id}`} maxLength={40} className="input" value={h.label[k] ?? ""} onChange={(e) => set(h.id, { label: { ...h.label, [k]: e.target.value } })} />
                </label>
              ))}
              <label>
                <span className="label">Metri dal mare</span>
                <input name={`sea_${h.id}`} type="number" min={0} className="input" value={h.sea ?? ""} onChange={(e) => set(h.id, { sea: e.target.value === "" ? null : Number(e.target.value) })} />
              </label>
              <label>
                <span className="label">Ospiti massimo</span>
                <input name={`guests_${h.id}`} type="number" min={1} max={30} required className="input" value={h.guests || ""} onChange={(e) => set(h.id, { guests: Number(e.target.value) })} />
              </label>
            </div>
            <button type="button" className="btn-ghost min-h-11" onClick={() => setChoosing(choosing === h.id ? null : h.id)}>
              {choosing === h.id ? "Chiudi le foto" : "Cambia foto"}
            </button>
            {choosing === h.id && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {h.photos.length === 0 && <p className="col-span-full text-sm text-muted">Nessuna foto: caricale in «Case e prezzi».</p>}
                {h.photos.map((url, n) => (
                  <button key={url} type="button" aria-label={`Foto ${n + 1}`} aria-pressed={h.photo === url} onClick={() => set(h.id, { photo: url })} className="border-4 border-transparent aria-pressed:border-brand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}
    </SaveForm>
  );
}
