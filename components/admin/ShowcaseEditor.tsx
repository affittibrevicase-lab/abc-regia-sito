"use client";
import { useState } from "react";
import { Pic } from "@/components/Pic";
import { HERO_VIDEO } from "@/components/site/HeroVideo";
import { SaveForm, type SaveResult } from "./SaveForm";

type Home = { id: string; name: string; photos: string[]; cover: string | null; sea: number | null; guests: number };

/** Home page: the video or photo at the top, then order, card photo, distance from the sea and guests of each apartment. */
export function ShowcaseEditor({ homes: initial, hero: initialHero, action }: { homes: Home[]; hero: string | null; action: (f: FormData) => Promise<SaveResult> }) {
  const [homes, setHomes] = useState(initial);
  const [hero, setHero] = useState(initialHero);
  const [choosing, setChoosing] = useState<string | null>(null);
  const set = (id: string, patch: Partial<Home>) => setHomes((all) => all.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  const move = (i: number, dir: -1 | 1) =>
    setHomes((all) => {
      const next = [...all];
      [next[i], next[i + dir]] = [next[i + dir], next[i]];
      return next;
    });
  const toggle = (id: string) => setChoosing(choosing === id ? null : id);
  const pick = (photos: string[], current: string | null, choose: (url: string) => void) => (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
      {photos.length === 0 && <p className="col-span-full text-sm text-muted">Nessuna foto: caricale in «Case e prezzi».</p>}
      {photos.map((url, n) => (
        <button key={url} type="button" aria-label={`Foto ${n + 1}`} aria-pressed={current === url} onClick={() => choose(url)} className="rounded-lg border-4 border-transparent aria-pressed:border-brand">
          <span className="relative block aspect-square overflow-hidden rounded bg-soft"><Pic src={url} alt="" sizes="160px" /></span>
        </button>
      ))}
    </div>
  );

  return (
    <SaveForm action={action} button="Salva la vetrina" className="space-y-4" buttonClass="sticky bottom-0 z-10 border-t border-line bg-soft py-3">
      <section className="card space-y-3 p-4">
        <h2 className="text-lg font-semibold">Video o foto in alto</h2>
        <input type="hidden" name="hero" value={hero ?? ""} />
        <div className="relative aspect-[2/1] max-w-xl overflow-hidden rounded-xl bg-soft">{hero ? <Pic src={hero} alt="" sizes="576px" /> : <video src={`${HERO_VIDEO}-wide.mp4`} poster={`${HERO_VIDEO}-wide.webp`} muted loop autoPlay playsInline className="h-full w-full object-cover" />}</div>
        <p className="text-sm text-muted">Ora in alto c’è {hero ? "una foto" : "il video del mare"}. Se scegli una foto, meglio orizzontale, con il cielo o il mare: il titolo del sito ci sta sopra.</p>
        <button type="button" className="btn-ghost min-h-11" onClick={() => toggle("hero")}>{choosing === "hero" ? "Chiudi le foto" : "Usa una foto"}</button>
        {hero && <button type="button" className="btn-ghost ml-2 min-h-11" onClick={() => setHero(null)}>Torna al video</button>}
        {choosing === "hero" && pick(homes.flatMap((h) => h.photos), hero, setHero)}
      </section>
      {homes.map((h, i) => (
        <section key={h.id} className="card grid gap-4 p-4 sm:grid-cols-[210px_1fr]">
          <input type="hidden" name="id" value={h.id} />
          <input type="hidden" name={`cover_${h.id}`} value={h.cover ?? ""} />
          <div className="relative aspect-[3/2] w-full self-start overflow-hidden rounded-xl bg-soft">
            {h.cover && <Pic src={h.cover} alt="" sizes="(min-width: 640px) 210px, 100vw" />}
          </div>
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-auto text-lg font-semibold">{i + 1}. {h.name}</h2>
              <button type="button" className="btn-ghost min-h-11 min-w-11 px-3" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Sposta ${h.name} prima`}>▲</button>
              <button type="button" className="btn-ghost min-h-11 min-w-11 px-3" disabled={i === homes.length - 1} onClick={() => move(i, 1)} aria-label={`Sposta ${h.name} dopo`}>▼</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="label">Metri dal mare</span>
                <input name={`sea_${h.id}`} type="number" min={0} className="input" value={h.sea ?? ""} onChange={(e) => set(h.id, { sea: e.target.value === "" ? null : Number(e.target.value) })} />
              </label>
              <label>
                <span className="label">Ospiti massimo</span>
                <input name={`guests_${h.id}`} type="number" min={1} max={30} required className="input" value={h.guests || ""} onChange={(e) => set(h.id, { guests: Number(e.target.value) })} />
              </label>
            </div>
            <button type="button" className="btn-ghost min-h-11" onClick={() => toggle(h.id)}>{choosing === h.id ? "Chiudi le foto" : "Cambia foto"}</button>
          </div>
          {choosing === h.id && <div className="sm:col-span-2">{pick(h.photos, h.cover, (url) => set(h.id, { cover: url }))}</div>}
        </section>
      ))}
    </SaveForm>
  );
}
