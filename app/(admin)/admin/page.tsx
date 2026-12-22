import { SaveForm } from "@/components/admin/SaveForm";
import { adminListings, adminRequests } from "@/lib/admin-data";
import { eur } from "@/lib/pricing";
import { nightsBetween } from "@/lib/dates";
import { setRequestStatus } from "./actions";

const STATUS: Record<string, string> = {
  nuova: "bg-g-red text-white",
  contattata: "bg-g-yellow",
  confermata: "bg-g-green text-white",
  rifiutata: "bg-line",
  annullata: "bg-line",
};

export default async function Requests() {
  const [requests, listings] = await Promise.all([adminRequests(), adminListings()]);
  const name = (id: string | null) => listings.find((l) => l.id === id)?.name ?? "Affitto lungo";
  const bySource = requests.reduce<Record<string, number>>((acc, r) => ((acc[r.source || "—"] = (acc[r.source || "—"] ?? 0) + 1), acc), {});
  const fmt = (d: string | null) => (d ? d.split("-").reverse().join("/") : "");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold">Richieste dal sito</h1>
        <p className="text-sm text-muted">
          Nuove: <b className="text-g-red">{requests.filter((r) => r.status === "nuova").length}</b> · Confermate:{" "}
          <b className="text-g-green">{requests.filter((r) => r.status === "confermata").length}</b> · Totale: {requests.length}
        </p>
      </div>
      <div className="card p-4">
        <p className="text-sm font-medium">Da dove arrivano (come ci hanno conosciuto)</p>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          {Object.entries(bySource).sort((a, b) => b[1] - a[1]).map(([s, n]) => (
            <span key={s} className="chip">{s}: <b>{n}</b></span>
          ))}
        </div>
      </div>
      {requests.length === 0 && <p className="text-muted">Ancora nessuna richiesta.</p>}
      {requests.map((r) => (
        <SaveForm key={r.id} action={setRequestStatus.bind(null, r.id)} className="card grid gap-3 p-4 md:grid-cols-[1fr_260px]" buttonClass="md:col-start-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`chip text-xs font-medium ${STATUS[r.status]}`}>{r.status}</span>
              <b>{name(r.listing_id)}</b>
              {r.checkin && (
                <span className="text-sm">
                  {fmt(r.checkin)} → {fmt(r.checkout)} ({nightsBetween(r.checkin, r.checkout!)} notti)
                </span>
              )}
              {r.total_cents != null && <span className="text-sm font-medium">{eur(r.total_cents)}</span>}
              {r.promo_code && <span className="chip text-xs">codice {r.promo_code}</span>}
            </div>
            <p className="mt-2 text-sm">
              <b>{r.full_name}</b> · {r.adults} adulti{r.children ? `, ${r.children} bambini` : ""} · lingua {r.language.toUpperCase()}
            </p>
            <p className="text-sm">
              <a className="text-brand" href={`tel:${r.phone}`}>{r.phone}</a> ·{" "}
              <a className="text-g-green" href={`https://wa.me/${r.phone.replace(/[^0-9]/g, "")}`} target="_blank">WhatsApp</a> ·{" "}
              <a className="text-brand" href={`mailto:${r.email}`}>{r.email}</a>
            </p>
            {(r.source || r.invited_by) && <p className="text-xs text-muted">Fonte: {r.source}{r.invited_by ? ` · consigliato da ${r.invited_by}` : ""}</p>}
            {r.message && <p className="mt-2 rounded-xl bg-soft p-2 text-sm whitespace-pre-line">{r.message}</p>}
            <p className="mt-1 text-xs text-muted">Ricevuta {new Date(r.created_at).toLocaleString("it-IT", { timeZone: "Europe/Rome" })}</p>
          </div>
          <div className="grid content-start gap-2">
            <select name="status" defaultValue={r.status} className="input">
              {Object.keys(STATUS).map((s) => <option key={s}>{s}</option>)}
            </select>
            <textarea name="admin_notes" defaultValue={r.admin_notes ?? ""} rows={2} className="input text-sm" placeholder="Note interne" />
            <p className="text-xs text-muted">«confermata» blocca le date sul calendario e su Booking.</p>
          </div>
        </SaveForm>
      ))}
    </div>
  );
}
