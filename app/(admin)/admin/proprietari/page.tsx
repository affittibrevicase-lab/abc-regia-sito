import { adminOwnerLeads } from "@/lib/admin-data";
import { eur } from "@/lib/pricing";

/** Digits only; an Italian mobile number may come without its prefix. */
const waNumber = (phone: string) => phone.replace(/\D/g, "").replace(/^00/, "").replace(/^(3\d{8,9})$/, "39$1");

export default async function OwnerLeads() {
  const leads = await adminOwnerLeads();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold">Richieste dei proprietari</h1>
        <p className="text-sm text-muted">Totale: {leads.length}</p>
      </div>
      {leads.length === 0 && <p className="text-muted">Ancora nessuna richiesta.</p>}
      {leads.map((l) => (
        <div key={l.id} className="card p-4">
          <p>
            <b>{l.full_name}</b> · {l.comune}
            {l.bedrooms != null && ` · camere: ${l.bedrooms}`}
            {l.estimate_cents != null && ` · calcolo sul sito: ${eur(l.estimate_cents)}`}
          </p>
          <p className="flex flex-wrap gap-x-4 text-brand">
            {l.phone && <a className="inline-flex min-h-11 items-center" href={`tel:${l.phone}`}>{l.phone}</a>}
            {l.phone && <a className="inline-flex min-h-11 items-center" href={`https://wa.me/${waNumber(l.phone)}`} target="_blank">WhatsApp</a>}
            {l.email && <a className="inline-flex min-h-11 items-center" href={`mailto:${l.email}`}>{l.email}</a>}
          </p>
          {l.message && <p className="rounded-xl bg-soft p-2 text-sm whitespace-pre-line">{l.message}</p>}
          <p className="mt-1 text-xs text-muted">Ricevuta {new Date(l.created_at).toLocaleString("it-IT", { timeZone: "Europe/Rome" })}</p>
        </div>
      ))}
    </div>
  );
}
