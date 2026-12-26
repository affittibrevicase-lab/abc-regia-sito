"use client";
import { useState } from "react";
import { Icon } from "./Icon";

type Props = { query: string; title: string; button: string; note: string };

/** Google sets its own cookies as soon as its map loads, so the map waits for the guest's tap. */
export function MapEmbed({ query, title, button, note }: Props) {
  const [open, setOpen] = useState(false);
  const box = "mt-3 h-72 w-full rounded-2xl border border-line bg-soft lg:h-96";
  if (open) return <iframe title={title} className={box} src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`} />;
  return (
    <div className={`${box} flex flex-col items-center justify-center gap-3 p-5 text-center`}>
      <button type="button" className="btn-primary" onClick={() => setOpen(true)}><Icon name="pin" className="h-5 w-5" />{button}</button>
      <p className="max-w-[44ch] text-sm text-muted">{note}</p>
    </div>
  );
}
