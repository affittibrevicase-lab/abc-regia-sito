import { SaveForm } from "@/components/admin/SaveForm";
import { adminPromos } from "@/lib/admin-data";
import { deletePromo, savePromo } from "../actions";

export default async function Promos() {
  const promos = await adminPromos();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Codici sconto</h1>
      <p className="text-sm text-muted">Idee: BENTORNATO −12% per chi è già stato ospite, AMICO −5% per chi arriva consigliato, FB-ALBISOLA per i gruppi Facebook (così vedi da dove arrivano).</p>
      <p className="text-sm text-muted">AMICO e BENTORNATO servono al «Club degli ospiti»: se cambi la percentuale, il sito si aggiorna da solo. Se ne elimini o disattivi uno, il club sparisce dal sito.</p>
      <div className="card divide-y divide-line">
        {promos.map((p) => (
          <div key={p.code} className="flex flex-wrap items-center gap-3 p-3 text-sm">
            <code className="chip font-bold">{p.code}</code>
            <span className="font-medium">−{p.discount_bps / 100}%</span>
            <span className="text-muted">{p.description}</span>
            <span className="text-muted">{p.valid_from || p.valid_to ? `${p.valid_from ?? "…"} → ${p.valid_to ?? "…"}` : ""}</span>
            <span className="text-muted">usato {p.uses}×</span>
            {!p.active && <span className="chip text-xs">disattivo</span>}
            <form action={deletePromo.bind(null, p.code)} className="ml-auto"><button className="text-g-red">Elimina</button></form>
          </div>
        ))}
      </div>
      <SaveForm action={savePromo} clear buttonClass="sm:col-start-6" className="card grid gap-2 p-4 sm:grid-cols-6">
        <p className="font-medium sm:col-span-6">Nuovo codice (o modifica: stesso codice)</p>
        <input name="code" required pattern="[A-Za-z0-9_-]{3,30}" className="input uppercase" placeholder="CODICE" />
        <input name="percent" required inputMode="decimal" className="input" placeholder="% sconto" />
        <input name="description" className="input sm:col-span-2" placeholder="Descrizione" />
        <input name="valid_from" type="date" className="input" title="Valido dal" />
        <input name="valid_to" type="date" className="input" title="Valido fino al" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked /> attivo</label>
      </SaveForm>
    </div>
  );
}
