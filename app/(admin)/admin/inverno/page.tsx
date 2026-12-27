import { SaveForm } from "@/components/admin/SaveForm";
import { adminListings, adminSettings } from "@/lib/admin-data";
import { monthLabel } from "@/lib/season";
import { isWinterHome } from "@/lib/site-config";
import { saveWinter } from "../actions";

const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

function DayPicker({ name, label, value }: { name: string; label: string; value: string }) {
  const [m, d] = value.split("-");
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex gap-2">
        <input name={`${name}_d`} type="number" min={1} max={31} required defaultValue={Number(d)} className="input w-20" aria-label="Giorno" />
        <select name={`${name}_m`} defaultValue={m} className="input" aria-label="Mese">
          {MONTHS.map((x) => <option key={x} value={x}>{monthLabel(`2026-${x}`, "it")}</option>)}
        </select>
      </div>
    </fieldset>
  );
}

export default async function Winter() {
  const [all, { site }] = await Promise.all([adminListings(), adminSettings()]);
  const listings = all.filter((l) => l.published);
  return (
    <SaveForm action={saveWinter} className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Inverno: affitti a mese</h1>
        <p className="mt-1 text-sm text-muted">Gli ospiti possono chiedere l&apos;inverno tutto l&apos;anno, anche d&apos;estate. La richiesta arriva in «Richieste» e la confermi tu.</p>
      </div>
      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Quando la pagina iniziale si apre sull&apos;inverno</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <DayPicker name="from" label="Dal" value={site.winter_from} />
          <DayPicker name="to" label="Fino al" value={site.winter_to} />
        </div>
        <p className="text-sm text-muted">Nel resto dell&apos;anno si apre sull&apos;estate. L&apos;ospite può sempre cambiare da solo.</p>
      </section>
      <section className="card divide-y divide-line">
        <h2 className="p-5 font-semibold">Case che affitti d&apos;inverno</h2>
        {listings.map((l) => {
          const price = site.homes[l.id]?.month_price_cents;
          return (
            <div key={l.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <input type="hidden" name="id" value={l.id} />
              <label className="flex min-h-11 min-w-48 flex-1 items-center gap-3 font-medium">
                <input type="checkbox" name={`winter_${l.id}`} defaultChecked={isWinterHome(site, l.id)} className="h-6 w-6 accent-g-green" />
                {l.name}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input name={`price_${l.id}`} inputMode="decimal" defaultValue={price ? price / 100 : ""} placeholder="su richiesta" className="input w-36" aria-label={`Prezzo al mese, ${l.name}`} />
                € al mese
              </label>
              <input name={`energy_${l.id}`} maxLength={60} defaultValue={site.homes[l.id]?.energy ?? ""} placeholder="Classe energetica: D, 145 kWh/m² anno" className="input w-full text-sm sm:w-80" aria-label={`Classe energetica, ${l.name}`} />
            </div>
          );
        })}
        <p className="p-5 text-sm text-muted">Se il prezzo è vuoto, sul sito appare «Prezzo mensile su richiesta». La classe energetica e l&apos;indice si copiano dall&apos;APE: negli annunci sono obbligatori se la casa è affittata almeno 4 mesi l&apos;anno.</p>
      </section>
    </SaveForm>
  );
}
