"use client";
import { useState, useTransition } from "react";
import { addBlock, deleteBlock } from "@/app/(admin)/admin/actions";
import type { Block } from "@/lib/admin-data";
import { addDays } from "@/lib/dates";

const COLORS: Record<string, string> = { booking: "bg-g-blue", diretta: "bg-g-green", manuale: "bg-muted", ical: "bg-g-yellow" };
const LABEL: Record<string, string> = { booking: "Booking", diretta: "Diretta", manuale: "Bloccato", ical: "Altri portali" };
const it = (d: string) => d.split("-").reverse().join("/");
const nights = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

type Sel = { listingId: string; from: string; to: string };

/** Click a free night to start, click another night of the same apartment to end, then save. */
export function CalendarGrid({ listings, days, blocks, demo }: { listings: { id: string; name: string }[]; days: string[]; blocks: Block[]; demo: boolean }) {
  const [sel, setSel] = useState<Sel | null>(null);
  const [open, setOpen] = useState<Block | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const at = (id: string, d: string) => blocks.find((b) => b.listing_id === id && b.start_date <= d && d < b.end_date);
  const name = (id: string) => listings.find((l) => l.id === id)?.name ?? "";

  function click(listingId: string, d: string) {
    setError(null);
    const b = at(listingId, d);
    if (b) return (setOpen(b), setSel(null));
    setOpen(null);
    if (sel && sel.listingId === listingId && sel.from === sel.to && d > sel.from) {
      // a range must not cross a busy night
      for (let x = sel.from; x <= d; x = addDays(x, 1)) if (at(listingId, x)) return setError("Ci sono giorni occupati in mezzo.");
      return setSel({ ...sel, to: d });
    }
    setSel({ listingId, from: d, to: d });
  }

  function save(f: FormData) {
    if (!sel) return;
    f.set("start_date", sel.from);
    f.set("end_date", addDays(sel.to, 1));
    start(async () => {
      try {
        await addBlock(sel.listingId, f);
        setSel(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Errore");
      }
    });
  }

  function remove(id: string) {
    start(async () => {
      try {
        await deleteBlock(id);
        setOpen(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Errore");
      }
    });
  }

  const inSel = (id: string, d: string) => sel?.listingId === id && sel.from <= d && d <= sel.to;

  return (
    <div className="space-y-3">
      <div className="card overflow-x-auto p-2">
        <table className="text-xs select-none">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-white" />
              {days.map((d) => (
                <th key={d} className={`w-7 min-w-7 font-normal ${[0, 6].includes(new Date(d).getUTCDay()) ? "text-g-red" : "text-muted"}`}>
                  {d.slice(8)}
                  {d.endsWith("-01") || d === days[0] ? <div className="text-[10px]">{d.slice(5, 7)}</div> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l.id}>
                <td className="sticky left-0 z-10 bg-white pr-2 font-medium whitespace-nowrap">{l.name}</td>
                {days.map((d) => {
                  const b = at(l.id, d);
                  const cls = inSel(l.id, d) ? "bg-g-green/40 outline-2 outline-g-green" : b ? COLORS[b.source] : "bg-soft hover:bg-line";
                  return (
                    <td key={d} className="p-0">
                      <button
                        type="button"
                        onClick={() => click(l.id, d)}
                        title={b ? `${LABEL[b.source]} ${b.guest_name ?? b.note ?? ""}` : `${l.name} ${it(d)}`}
                        className={`block h-7 w-7 border border-white ${cls} ${b?.start_date === d ? "rounded-l-md" : ""}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!sel && !open && <p className="text-sm text-muted">Clicca un giorno libero (arrivo) e poi l&apos;ultima notte per bloccare le date. Clicca un periodo colorato per vederlo o eliminarlo.</p>}
      {error && <p className="text-sm text-g-red">{error}</p>}

      {sel && (
        <form action={save} className="card grid gap-2 p-4 sm:grid-cols-6">
          <p className="sm:col-span-6">
            <b>{name(sel.listingId)}</b>: arrivo {it(sel.from)}, partenza {it(addDays(sel.to, 1))} ({nights(sel.from, addDays(sel.to, 1))} notti)
            {sel.from === sel.to && <span className="text-muted"> · clicca l&apos;ultima notte per allungare</span>}
          </p>
          <select name="source" className="input sm:col-span-2" defaultValue="manuale">
            <option value="manuale">Blocco (proprietario, lavori, chiuso)</option>
            <option value="diretta">Prenotazione diretta</option>
          </select>
          <input name="guest_name" className="input sm:col-span-2" placeholder="Ospite / nota" />
          <button className="btn-primary" disabled={pending || demo}>{pending ? "Salvo…" : "Salva"}</button>
          <button type="button" className="btn-ghost" onClick={() => setSel(null)}>Annulla</button>
          {demo && <p className="text-xs text-muted sm:col-span-6">Modalità demo: il salvataggio funziona dopo il collegamento a Supabase.</p>}
        </form>
      )}

      {open && (
        <div className="card flex flex-wrap items-center gap-3 p-4 text-sm">
          <span className={`h-3 w-3 rounded ${COLORS[open.source]}`} />
          <b>{name(open.listing_id)}</b>
          <span>{it(open.start_date)} → {it(open.end_date)} ({nights(open.start_date, open.end_date)} notti)</span>
          <span className="text-muted">{LABEL[open.source]} {open.guest_name ?? open.note ?? ""}</span>
          {open.source === "booking" || open.source === "ical" ? (
            <span className="text-muted">Prenotazione da un portale: si modifica solo sul portale.</span>
          ) : (
            <button className="ml-auto text-g-red" disabled={pending} onClick={() => remove(open.id)}>{pending ? "…" : "Elimina"}</button>
          )}
          <button className="btn-ghost px-3 py-1" onClick={() => setOpen(null)}>Chiudi</button>
        </div>
      )}
    </div>
  );
}
