"use client";
import { useEffect, useState } from "react";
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
        <h1 className="text-5xl leading-[0.95] text-balance sm:text-7xl">{c.c_title}</h1>
        <p className="mt-4 max-w-md text-[17px]">{c.c_sub}</p>
        <div className="mt-6 grid max-w-md gap-3">
          <label>
            <span className="mb-1 block font-semibold">{c.c_name}</span>
            <input className="input text-ink" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
          </label>
          <label>
            <span className="mb-1 block font-semibold">{c.c_home}</span>
            <select className="input text-ink" value={home.slug} onChange={(e) => setSlug(e.target.value)}>
              {homes.map((h) => (
                <option key={h.slug} value={h.slug}>{h.name}</option>
              ))}
            </select>
          </label>
          <button type="button" onClick={send} className="btn min-h-13 bg-sun text-ink hover:bg-[#ffd14f]">{c.c_send}</button>
          <button type="button" onClick={copyLink} className="btn min-h-12 bg-cream text-ink">{c.c_copy}</button>
          <p aria-live="polite" className="min-h-6 font-semibold break-words">{note}</p>
        </div>
      </div>
      <div>
        <figure className="-rotate-1 bg-cream text-ink p-3 pb-5 shadow-[0_10px_0_rgb(80_25_12/0.2)]">
          {home.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={home.url} alt="" className="aspect-[4/3] w-full object-cover" />
          )}
          <figcaption className="px-2 pt-4">
            <span className="font-display block text-3xl leading-tight">{c.c_quote}</span>
            {home.name}, {home.comune}
            {who && <span className="block break-words">{c.c_from.replace("{n}", who)}</span>}
          </figcaption>
        </figure>
        <div className="mt-7 grid grid-cols-2 gap-3">
          <p className="bg-sea p-4 text-white"><span className="font-display block text-5xl leading-none">{club.friend}%</span>{c.c_friend}</p>
          <p className="bg-sun p-4 text-ink"><span className="font-display block text-5xl leading-none">{club.back}%</span>{c.c_you}</p>
        </div>
        <p className="mt-4 text-[15px]">{c.c_note}</p>
      </div>
    </div>
  );
}
