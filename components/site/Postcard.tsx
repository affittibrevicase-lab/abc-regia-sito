"use client";
import { useEffect, useState } from "react";
import { Pic } from "@/components/Pic";
import type { ClubDiscounts, Copy } from "@/lib/copy";

export const FRIEND_CODE = "AMICO";

type Home = { slug: string; name: string; comune: string; url: string | null };

/** A guest fills in a name and a home (or arrives with ?nome=&casa= from Irina's message) and shares the link. */
export function Postcard({ lang, c, club, homes }: { lang: string; c: Copy; club: ClubDiscounts; homes: Home[] }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState(homes[0]?.slug ?? "");
  const [note, setNote] = useState<string | null>(null);
  const home = homes.find((h) => h.slug === slug) ?? homes[0];

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const casa = q.get("casa");
    /* eslint-disable react-hooks/set-state-in-effect */
    setName((q.get("nome") ?? "").slice(0, 40));
    if (casa && homes.some((h) => h.slug === casa)) setSlug(casa);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [homes]);

  if (!home) return null;
  const who = name.trim();
  const link = () => `${window.location.origin}/${lang}/appartamenti/${home.slug}?${new URLSearchParams({ codice: FRIEND_CODE, da: who })}`;

  function send() {
    if (!who) return setNote(c.c_need_name);
    setNote(null);
    window.open(`https://wa.me/?text=${encodeURIComponent(`${c.c_msg.replace("{h}", home.name)} ${link()}`)}`, "_blank", "noopener");
  }
  async function copyLink() {
    if (!who) return setNote(c.c_need_name);
    try {
      await navigator.clipboard.writeText(link());
      setNote(c.c_copied);
    } catch {
      setNote(link()); // clipboard refused: show the link so it can be copied by hand
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
      <div>
        <h1 className="text-[2rem] leading-tight md:text-5xl">{c.c_title}</h1>
        <p className="mt-3 max-w-md md:text-lg">{c.c_sub}</p>
        <div className="mt-6 grid max-w-md gap-3">
          <label>
            <span className="label">{c.c_name}</span>
            <input className="input" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
          </label>
          <label>
            <span className="label">{c.c_home}</span>
            <select className="input" value={home.slug} onChange={(e) => setSlug(e.target.value)}>
              {homes.map((h) => (
                <option key={h.slug} value={h.slug}>{h.name}</option>
              ))}
            </select>
          </label>
          <button type="button" onClick={send} className="btn-red">{c.c_send}</button>
          <button type="button" onClick={copyLink} className="btn-ghost">{c.c_copy}</button>
          <p aria-live="polite" className="min-h-6 font-semibold break-words">{note}</p>
        </div>
      </div>
      <div>
        <figure className="card overflow-hidden shadow-lg">
          {home.url && (
            <div className="relative aspect-[3/2]"><Pic src={home.url} alt="" sizes="(min-width: 1024px) 550px, 100vw" /></div>
          )}
          <figcaption className="block p-5">
            <span className="block text-2xl font-bold">{c.c_quote}</span>
            {home.name}, {home.comune}
            {who && <span className="block break-words">{c.c_from.replace("{n}", who)}</span>}
          </figcaption>
        </figure>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <p className="rounded-2xl bg-tint p-4"><span className="block text-4xl font-bold text-brand">{club.friend}%</span>{c.c_friend}</p>
          <p className="rounded-2xl bg-tint p-4"><span className="block text-4xl font-bold text-red">{club.back}%</span>{c.c_you}</p>
        </div>
        <p className="mt-4 text-[15px]">{c.c_note}</p>
      </div>
    </div>
  );
}
