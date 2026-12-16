import { adminSettings } from "@/lib/admin-data";
import { saveSettings } from "../actions";

export default async function Settings() {
  const s = await adminSettings();
  const comuni = ["Savona", "Albisola Superiore", "Albissola Marina"] as const;
  return (
    <form action={saveSettings} className="space-y-6">
      <h1 className="text-2xl font-semibold">Impostazioni del sito</h1>
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <label><span className="label">Nome azienda</span><input name="company_name" defaultValue={s.company_name} className="input" /></label>
        <label><span className="label">P.IVA (quando c&apos;è)</span><input name="company_vat" defaultValue={s.company_vat ?? ""} className="input" /></label>
        <label><span className="label">Email pubblica</span><input name="contact_email" type="email" required defaultValue={s.contact_email} className="input" /></label>
        <label><span className="label">Email dove arrivano le richieste</span><input name="notify_email" type="email" defaultValue={s.notify_email ?? ""} className="input" /></label>
        <label><span className="label">WhatsApp (formato +39…)</span><input name="whatsapp" defaultValue={s.whatsapp ?? ""} className="input" /></label>
        <label><span className="label">Telefono</span><input name="phone" defaultValue={s.phone ?? ""} className="input" /></label>
        <label><span className="label">Quanto costa meno che su Booking (%)</span><input name="direct_discount" inputMode="decimal" defaultValue={s.direct_discount_bps / 100} className="input" /></label>
      </section>
      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Imposta di soggiorno</h2>
        <p className="text-sm text-muted">Se lasci vuoto, sul sito appare «secondo il regolamento comunale, da pagare in loco».</p>
        {comuni.map((c) => {
          const k = c.replace(/\s/g, "_");
          const t = s.tourist_tax[c];
          return (
            <div key={c} className="grid items-end gap-2 sm:grid-cols-4">
              <p className="font-medium">{c}</p>
              <label><span className="label">€ a persona a notte</span><input name={`tax_${k}`} inputMode="decimal" defaultValue={t ? t.cents_per_person_night / 100 : ""} className="input" /></label>
              <label><span className="label">Max notti</span><input name={`taxmax_${k}`} type="number" defaultValue={t?.max_nights ?? ""} className="input" /></label>
              <label><span className="label">Esenti sotto i (anni)</span><input name={`taxage_${k}`} type="number" defaultValue={t?.exempt_under_age ?? ""} className="input" /></label>
            </div>
          );
        })}
      </section>
      <button className="btn-primary">Salva</button>
    </form>
  );
}
