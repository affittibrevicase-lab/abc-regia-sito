import { SaveForm } from "@/components/admin/SaveForm";
import { LogoUploader } from "@/components/admin/LogoUploader";
import { BUILT_IN_LOGO } from "@/components/site/SiteLogo";
import { hasSupabase } from "@/lib/supabase/env";
import { adminSettings } from "@/lib/admin-data";
import { saveSettings } from "../actions";

export default async function Settings() {
  const s = await adminSettings();
  const comuni = ["Savona", "Albisola Superiore", "Albissola Marina"] as const;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Impostazioni del sito</h1>
      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Logo</h2>
        <LogoUploader src={(s.site.logo ?? BUILT_IN_LOGO).url} custom={!!s.site.logo} demo={!hasSupabase()} />
        <p className="text-sm text-muted">Meglio un PNG con lo sfondo trasparente.</p>
      </section>
      <SaveForm action={saveSettings} className="space-y-6">
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <label><span className="label">Nome azienda</span><input name="company_name" defaultValue={s.company_name} className="input" /></label>
        <label><span className="label">Titolare: nome e cognome o ragione sociale</span><input name="legal_name" defaultValue={s.site.legal_name ?? ""} className="input" /></label>
        <label><span className="label">Indirizzo (sede o domicilio)</span><input name="legal_address" defaultValue={s.site.legal_address ?? ""} className="input" /></label>
        <label><span className="label">P.IVA (quando c&apos;è)</span><input name="company_vat" defaultValue={s.company_vat ?? ""} className="input" /></label>
        <label><span className="label">Email pubblica</span><input name="contact_email" type="email" required defaultValue={s.contact_email} className="input" /></label>
        <label><span className="label">Email dove arrivano le richieste</span><input name="notify_email" type="email" defaultValue={s.notify_email ?? ""} className="input" /></label>
        <label><span className="label">WhatsApp per gli ospiti</span><input name="whatsapp" type="tel" placeholder="+39 333 1234567" defaultValue={s.whatsapp ?? ""} className="input" /></label>
        <label><span className="label">Telefono</span><input name="phone" defaultValue={s.phone ?? ""} className="input" /></label>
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
      </SaveForm>
    </div>
  );
}
