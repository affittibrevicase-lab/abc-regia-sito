import Link from "next/link";
import { notFound } from "next/navigation";
import { SaveForm } from "@/components/admin/SaveForm";
import { adminListing } from "@/lib/admin-data";
import { ListingForm } from "@/components/admin/ListingForm";
import { PhotoUploader } from "@/components/admin/PhotoUploader";
import { eur } from "@/lib/pricing";
import { hasSupabase } from "@/lib/supabase/env";
import { parseImportUrls, portalLabel, portalOf } from "@/lib/portals";
import { SITE_URL } from "@/lib/site";
import { addPhotoUrlsForm, addSeasonPrice, deletePhoto, deleteSeasonPrice, movePhoto } from "../../actions";

export default async function EditHouse({ params }: PageProps<"/admin/case/[id]">) {
  const { id } = await params;
  const l = await adminListing(id);
  if (!l) notFound();
  const demo = !hasSupabase();
  const fmt = (d: string) => d.split("-").reverse().join("/");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/admin/case" className="text-sm text-brand">← Case</Link>
        <h1 className="text-2xl font-semibold">{l.name}</h1>
        {l.published && <Link href={`/it/appartamenti/${l.slug}`} target="_blank" className="text-sm text-brand">Vedi sul sito ↗</Link>}
      </div>

      <ListingForm l={l} />

      <section className="card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Foto ({l.photos.length})</h2>
          <PhotoUploader listingId={l.id} slug={l.slug} demo={demo} />
        </div>
        <p className="text-sm text-muted">La foto della scheda si sceglie in «Vetrina». Le foto pronte sono in F:\ABC CASE\_sito_foto\{l.slug}.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {l.photos.map((p, i) => (
            <div key={p.id ?? p.url} className="overflow-hidden rounded-xl border border-line bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt="" className="aspect-[4/3] w-full object-cover" />
              {p.id && (
                <div className="flex justify-between p-1 text-sm">
                  <form action={movePhoto.bind(null, l.id, p.id, -1)}><button disabled={i === 0} className="px-2">◀</button></form>
                  <form action={deletePhoto.bind(null, l.id, p.id)}><button className="px-2 text-g-red">✕</button></form>
                  <form action={movePhoto.bind(null, l.id, p.id, 1)}><button disabled={i === l.photos.length - 1} className="px-2">▶</button></form>
                </div>
              )}
            </div>
          ))}
        </div>
        <form action={addPhotoUrlsForm.bind(null, l.id)} className="flex gap-2">
          <input name="urls" className="input text-sm" placeholder="…oppure incolla link https di foto (separati da spazio)" />
          <button className="btn-ghost shrink-0">Aggiungi</button>
        </form>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-semibold">Prezzi per periodo</h2>
        <p className="text-sm text-muted">Fuori da questi periodi vale il prezzo base ({eur(l.base_price_cents)}/notte, minimo {l.min_nights} notti).</p>
        <table className="w-full text-sm">
          <tbody>
            {l.season_prices.map((s) => (
              <tr key={s.id} className="border-t border-line">
                <td className="py-2">{s.label}</td>
                <td>{fmt(s.start_date)} – {fmt(s.end_date)}</td>
                <td className="font-medium">{eur(s.price_cents)}/notte</td>
                <td>{s.min_nights ? `min ${s.min_nights} notti` : ""}</td>
                <td className="text-right">{s.id && <form action={deleteSeasonPrice.bind(null, l.id, s.id)}><button className="text-g-red">Elimina</button></form>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <SaveForm action={addSeasonPrice.bind(null, l.id)} clear button="Aggiungi" className="grid gap-2 sm:grid-cols-6">
          <input name="label" className="input" placeholder="Es. Agosto" />
          <input name="start_date" type="date" required className="input" />
          <input name="end_date" type="date" required className="input" />
          <input name="price" inputMode="decimal" required className="input" placeholder="€/notte" />
          <input name="min_nights" type="number" min={1} className="input" placeholder="Notti min" />
        </SaveForm>
      </section>

      <section id="ical" className="card space-y-3 p-5 text-sm">
        <h2 className="text-lg font-semibold">Sincronizzazione con i portali</h2>
        <p>
          <b>1. Portale → sito:</b> incolla sopra, nel riquadro «Calendari dei portali», il link iCal esportato da ogni portale (uno per riga). Il sito li legge da solo ogni 15 minuti circa.
          {l.ical_last_sync && <> Ultima lettura: {new Date(l.ical_last_sync).toLocaleString("it-IT", { timeZone: "Europe/Rome" })}.</>}
          {l.ical_last_error && <span className="text-g-red"> Errore: {l.ical_last_error}</span>}
        </p>
        {parseImportUrls(l.ical_import_url).length > 0 && (
          <ul className="list-disc pl-5">
            {parseImportUrls(l.ical_import_url).map((u) => <li key={u}>{portalOf(u).label}</li>)}
          </ul>
        )}
        <p><b>2. Sito → portale:</b> nel portale (Booking: Sincronizza calendari → Importa calendario) incolla il link per quel portale:</p>
        {["booking", "airbnb", "vrbo", "altro"].map((k) => (
          <div key={k}>
            <p className="text-xs text-muted">{portalLabel(k)}</p>
            <code className="block rounded-lg bg-soft p-2 break-all">{l.ical_export_token ? `${SITE_URL}/api/ical/${l.ical_export_token}?per=${k}` : "(disponibile dopo il collegamento a Supabase)"}</code>
          </div>
        ))}
      </section>
    </div>
  );
}
