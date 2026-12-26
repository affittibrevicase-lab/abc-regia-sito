import { SaveForm } from "@/components/admin/SaveForm";
import { requireAdmin } from "@/lib/admin-auth";
import { readLock } from "@/lib/site-lock";
import { saveLock } from "./actions";

export default async function Access() {
  await requireAdmin();
  const lock = await readLock();
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Accesso al sito</h1>
      <SaveForm action={saveLock} className="card space-y-4 p-5">
        <label className="flex min-h-11 items-center gap-3 font-medium">
          <input name="locked" type="checkbox" defaultChecked={lock.locked} className="h-5 w-5" />
          Sito chiuso con password
        </label>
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
