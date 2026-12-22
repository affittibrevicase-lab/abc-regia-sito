import { AMENITY_LABEL, LANGS } from "@/lib/i18n";
import type { AdminListing } from "@/lib/admin-data";
import { saveListing } from "@/app/(admin)/admin/actions";

const F = ({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) => (
  <label className={wide ? "sm:col-span-2 lg:col-span-4" : ""}>
    <span className="label">{label}</span>
    {children}
  </label>
);

export function ListingForm({ l }: { l: AdminListing | null }) {
  const v = (n: number | null | undefined, div = 1) => (n == null ? "" : String(n / div));
  return (
    <form action={saveListing.bind(null, l?.id ?? null)} className="card space-y-6 p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <F label="Nome"><input name="name" required defaultValue={l?.name} className="input" /></F>
        <F label="Indirizzo web (slug)"><input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={l?.slug} className="input" placeholder="casa-balbi" /></F>
        <F label="Comune">
          <select name="comune" defaultValue={l?.comune ?? "Albisola Superiore"} className="input">
            <option>Albisola Superiore</option><option>Albissola Marina</option><option>Savona</option>
          </select>
        </F>
        <label className="flex items-center gap-2 pt-6">
          <input type="checkbox" name="published" defaultChecked={l?.published} className="h-5 w-5 accent-g-green" />
          <span className="font-medium">Pubblicata sul sito</span>
        </label>

        <F label="Prezzo base a notte (€)"><input name="base_price" inputMode="decimal" required defaultValue={v(l?.base_price_cents ?? 10000, 100)} className="input" /></F>
        <F label="Pulizia finale (€)"><input name="cleaning_fee" inputMode="decimal" defaultValue={v(l?.cleaning_fee_cents ?? 8000, 100)} className="input" /></F>
        <F label="Notti minime"><input name="min_nights" type="number" min={1} defaultValue={l?.min_nights ?? 2} className="input" /></F>
        <F label="Ospiti max"><input name="max_guests" type="number" min={1} required defaultValue={l?.max_guests ?? 4} className="input" /></F>

        <F label="CIN"><input name="cin" defaultValue={l?.cin ?? ""} className="input" placeholder="IT009004C2…" /></F>
        <F label="CITRA"><input name="citra" defaultValue={l?.citra ?? ""} className="input" /></F>
        <F label="Camere"><input name="bedrooms" type="number" min={0} defaultValue={l?.bedrooms ?? ""} className="input" /></F>
        <F label="Bagni"><input name="bathrooms" type="number" min={0} defaultValue={l?.bathrooms ?? ""} className="input" /></F>
        <F label="m²"><input name="sqm" type="number" defaultValue={l?.sqm ?? ""} className="input" /></F>
        <F label="Metri dal mare"><input name="sea_distance_m" type="number" defaultValue={l?.sea_distance_m ?? ""} className="input" /></F>
        <F label="Check-in dalle"><input name="checkin_time" defaultValue={l?.checkin_time ?? "15:00"} className="input" /></F>
        <F label="Check-out entro"><input name="checkout_time" defaultValue={l?.checkout_time ?? "10:00"} className="input" /></F>

        <F label="Indirizzo" wide><input name="address" defaultValue={l?.address ?? ""} className="input" /></F>
        <F label="Latitudine (facoltativo)"><input name="lat" defaultValue={l?.lat ?? ""} className="input" /></F>
        <F label="Longitudine (facoltativo)"><input name="lng" defaultValue={l?.lng ?? ""} className="input" /></F>
        <F label="Ordine in lista"><input name="sort_order" type="number" defaultValue={l?.sort_order ?? 0} className="input" /></F>
        <F label="Video verticale (link https .mp4)"><input name="video_url" defaultValue={l?.video_url ?? ""} className="input" /></F>
        <F label="Link annuncio Booking" wide><input name="booking_url" defaultValue={l?.booking_url ?? ""} className="input" /></F>
        <F label="Calendari dei portali (iCal): un link per riga — Booking, Airbnb, ecc." wide>
          <textarea name="ical_import_url" rows={3} defaultValue={(l?.ical_import_url ?? "").split(/\s+/).join("\n")} className="input font-mono text-xs" placeholder={"https://admin.booking.com/hotel/hoteladmin/ical.html?t=…\nhttps://www.airbnb.it/calendar/ical/….ics?s=…"} />
        </F>
      </div>

      <div>
        <p className="label">Servizi</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(AMENITY_LABEL).map(([k, lab]) => (
            <label key={k} className="chip cursor-pointer">
              <input type="checkbox" name="amenities" value={k} defaultChecked={l?.amenities.includes(k)} className="accent-brand" /> {lab.it}
            </label>
          ))}
        </div>
      </div>

      {(["title", "summary", "description", "house_rules"] as const).map((field) => (
        <div key={field}>
          <p className="label">{{ title: "Titolo", summary: "Riassunto (1 frase)", description: "Descrizione", house_rules: "Regole della casa" }[field]}</p>
          <div className="grid gap-3 lg:grid-cols-3">
            {LANGS.map((lang) => (
              <label key={lang}>
                <span className="text-xs text-muted">{lang.toUpperCase()}</span>
                <textarea
                  name={`${field}_${lang}`}
                  rows={field === "description" ? 7 : 2}
                  defaultValue={l?.[field]?.[lang] ?? ""}
                  className="input text-sm"
                />
              </label>
            ))}
          </div>
        </div>
      ))}
      <button className="btn-primary">Salva</button>
    </form>
  );
}
