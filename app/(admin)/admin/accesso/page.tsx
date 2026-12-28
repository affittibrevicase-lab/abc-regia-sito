import { SaveForm } from "@/components/admin/SaveForm";
import { requireAdmin } from "@/lib/admin-auth";
import { getSettings } from "@/lib/data";
import { readLock } from "@/lib/site-lock";
import { saveLock } from "./actions";

export default async function Access() {
  await requireAdmin();
  const [lock, settings] = await Promise.all([readLock(), getSettings()]);
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Accesso al sito</h1>
      <SaveForm action={saveLock} className="card space-y-4 p-5">
        <label className="flex min-h-11 items-center gap-3 font-medium">
          <input name="locked" type="checkbox" defaultChecked={lock.locked} className="h-5 w-5" />
          Sito chiuso con password
        </label>
        <label className="flex min-h-11 items-center gap-3 font-medium">
          <input name="owners_open" type="checkbox" defaultChecked={lock.owners_open} className="h-5 w-5" />
          Parte per i proprietari aperta a tutti, senza password
        </label>
        <p className="text-sm text-muted">
          Vale mentre il sito è chiuso: si aprono solo le pagine «Per i proprietari», home staging e consigli, e chi scrive casaalmareliguria.it arriva lì.
        </p>
        {!settings.company_vat && (
          <p className="rounded-xl bg-g-yellow/25 p-3 text-sm">
            Manca la partita IVA. Prima di aprire questa parte e di fare pubblicità inseriscila in Impostazioni, insieme al nome e all&apos;indirizzo.
          </p>
        )}
        <label className="block">
          <span className="label">Password da dare a chi può vedere il sito</span>
          <input name="password" defaultValue={lock.password} autoComplete="off" autoCapitalize="none" spellCheck={false} className="input" />
        </label>
        <p className="text-sm text-muted">
          Per aprire il sito a tutti, togli la spunta e salva. Le modifiche valgono dopo circa 10 secondi. Se cambi la password, chi aveva quella
          vecchia deve inserire la nuova. Non usare la password del pannello. I calendari dei portali funzionano sempre.
        </p>
      </SaveForm>
    </div>
  );
}
