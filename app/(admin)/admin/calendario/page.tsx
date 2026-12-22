import Link from "next/link";
import { adminBlocks, adminListings, type Block } from "@/lib/admin-data";
import { addDays, todayRome } from "@/lib/dates";
import { addBlock, deleteBlock, syncNow } from "../actions";
import { parseImportUrls, portalOf } from "@/lib/portals";
import { CalendarGrid } from "@/components/admin/CalendarGrid";
import { hasSupabase } from "@/lib/supabase/env";
import { syncIfStale } from "@/lib/ical-sync";

const COLORS: Record<string, string> = { booking: "bg-g-blue", diretta: "bg-g-green", manuale: "bg-muted", ical: "bg-g-yellow" };
const LABEL: Record<string, string> = { booking: "Booking", diretta: "Diretta", manuale: "Bloccato", ical: "Altri portali" };

export default async function CalendarPage({ searchParams }: PageProps<"/admin/calendario">) {
  const sp = await searchParams;
  if (hasSupabase()) await syncIfStale(15);
  const listings = await adminListings();
  const start = typeof sp.da === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.da) ? sp.da : todayRome();
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const blocks: Record<string, Block[]> = {};
  await Promise.all(listings.map(async (l) => (blocks[l.id] = await adminBlocks(l.id))));
  const upcoming = listings.flatMap((l) => (blocks[l.id] ?? []).filter((b) => b.end_date >= todayRome()).map((b) => ({ ...b, name: l.name })))
    .sort((a, b) => a.start_date.localeCompare(b.start_date));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">Calendario</h1>
        <Link className="btn-ghost px-3 py-1" href={`/admin/calendario?da=${addDays(start, -28)}`}>◀ 4 sett.</Link>
        <Link className="btn-ghost px-3 py-1" href={`/admin/calendario?da=${addDays(start, 28)}`}>4 sett. ▶</Link>
        <form action={syncNow} className="ml-auto"><button className="btn-primary">↻ Aggiorna dai portali ora</button></form>
      </div>
      <div className="flex gap-3 text-xs">
        {Object.entries(LABEL).map(([k, v]) => <span key={k} className="flex items-center gap-1"><span className={`h-3 w-3 rounded ${COLORS[k]}`} />{v}</span>)}
      </div>
      <CalendarGrid listings={listings.map((l) => ({ id: l.id, name: l.name }))} days={days} blocks={Object.values(blocks).flat()} demo={!hasSupabase()} />

      <div className="card divide-y divide-line text-sm">
        <p className="p-3 font-medium">Collegamento con i portali (iCal)</p>
        {listings.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 p-3">
            <b className="min-w-40">{l.name}</b>
            {!l.ical_import_url ? (
              <span className="text-muted">non collegato · <Link className="text-brand" href={`/admin/case/${l.id}#ical`}>collega</Link></span>
            ) : l.ical_last_error ? (
              <span className="text-g-red">errore: {l.ical_last_error}</span>
            ) : (
              <span className="text-g-green">✓ {parseImportUrls(l.ical_import_url).map((u) => portalOf(u).label).join(", ")} · letto {l.ical_last_sync ? new Date(l.ical_last_sync).toLocaleString("it-IT", { timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short" }) : "—"}</span>
            )}
          </div>
        ))}
        <p className="p-3 text-xs text-muted">Le prenotazioni dei portali si aggiornano da sole ogni 15 minuti circa (quando qualcuno apre il sito o questa pagina) e con il pulsante qui sopra.</p>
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
            {(b.source === "manuale" || b.source === "diretta") && <form action={deleteBlock.bind(null, b.id)} className="ml-auto"><button className="text-g-red">Elimina</button></form>}
          </div>
        ))}
      </div>
    </div>
  );
}
