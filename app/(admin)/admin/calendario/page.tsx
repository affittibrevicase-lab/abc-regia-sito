import Link from "next/link";
import { adminBlocks, adminListings, type Block } from "@/lib/admin-data";
import { addDays, todayRome } from "@/lib/dates";
import { addBlock, deleteBlock, syncNow } from "../actions";

const COLORS: Record<string, string> = { booking: "bg-g-blue", diretta: "bg-g-green", manuale: "bg-muted", ical: "bg-g-yellow" };
const LABEL: Record<string, string> = { booking: "Booking", diretta: "Diretta", manuale: "Bloccato", ical: "iCal" };

export default async function CalendarPage({ searchParams }: PageProps<"/admin/calendario">) {
  const sp = await searchParams;
  const listings = await adminListings();
  const start = typeof sp.da === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.da) ? sp.da : todayRome();
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const blocks: Record<string, Block[]> = {};
  await Promise.all(listings.map(async (l) => (blocks[l.id] = await adminBlocks(l.id))));
  const at = (id: string, d: string) => blocks[id]?.find((b) => b.start_date <= d && d < b.end_date);
  const upcoming = listings.flatMap((l) => (blocks[l.id] ?? []).filter((b) => b.end_date >= todayRome()).map((b) => ({ ...b, name: l.name })))
    .sort((a, b) => a.start_date.localeCompare(b.start_date));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">Calendario</h1>
        <Link className="btn-ghost px-3 py-1" href={`/admin/calendario?da=${addDays(start, -28)}`}>◀ 4 sett.</Link>
        <Link className="btn-ghost px-3 py-1" href={`/admin/calendario?da=${addDays(start, 28)}`}>4 sett. ▶</Link>
        <form action={syncNow} className="ml-auto"><button className="btn-primary">↻ Aggiorna da Booking ora</button></form>
      </div>
      <div className="flex gap-3 text-xs">
        {Object.entries(LABEL).map(([k, v]) => <span key={k} className="flex items-center gap-1"><span className={`h-3 w-3 rounded ${COLORS[k]}`} />{v}</span>)}
      </div>
      <div className="card overflow-x-auto p-2">
        <table className="text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 bg-white" />
              {days.map((d) => (
                <th key={d} className={`w-7 min-w-7 font-normal ${[0, 6].includes(new Date(d).getUTCDay()) ? "text-g-red" : "text-muted"}`}>
                  {d.slice(8)}
                  {d.endsWith("-01") || d === start ? <div className="text-[10px]">{d.slice(5, 7)}</div> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l.id}>
                <td className="sticky left-0 bg-white pr-2 font-medium whitespace-nowrap">{l.name}</td>
                {days.map((d) => {
                  const b = at(l.id, d);
                  return <td key={d} title={b ? `${LABEL[b.source]} ${b.guest_name ?? ""}` : ""} className={`h-7 border border-white ${b ? COLORS[b.source] : "bg-soft"}`} />;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form action={async (f: FormData) => { "use server"; await addBlock(String(f.get("listing_id")), f); }} className="card grid gap-2 p-4 sm:grid-cols-7">
        <p className="font-medium sm:col-span-7">Aggiungi prenotazione diretta o blocco</p>
        <select name="listing_id" className="input sm:col-span-2">{listings.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
        <input name="start_date" type="date" required className="input" title="Arrivo" />
        <input name="end_date" type="date" required className="input" title="Partenza" />
        <select name="source" className="input"><option value="diretta">Prenotazione diretta</option><option value="manuale">Blocco (proprietario, lavori)</option></select>
        <input name="guest_name" className="input" placeholder="Ospite / nota" />
        <button className="btn-primary">Aggiungi</button>
      </form>

      <div className="card divide-y divide-line">
        <p className="p-3 font-medium">Prossimi periodi occupati</p>
        {upcoming.length === 0 && <p className="p-3 text-sm text-muted">Nessuno (o dati demo).</p>}
        {upcoming.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
            <span className={`h-3 w-3 rounded ${COLORS[b.source]}`} />
            <b>{b.name}</b>
            <span>{b.start_date.split("-").reverse().join("/")} → {b.end_date.split("-").reverse().join("/")}</span>
            <span className="text-muted">{LABEL[b.source]} {b.guest_name ?? b.note ?? ""}</span>
            {b.source !== "booking" && <form action={deleteBlock.bind(null, b.id)} className="ml-auto"><button className="text-g-red">Elimina</button></form>}
          </div>
        ))}
      </div>
    </div>
  );
}
