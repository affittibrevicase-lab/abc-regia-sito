import Link from "next/link";
import { adminListings } from "@/lib/admin-data";
import { eur } from "@/lib/pricing";

export default async function Houses() {
  const listings = await adminListings();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Case e prezzi</h1>
        <Link href="/admin/case/nuova" className="btn-primary">＋ Nuova casa</Link>
      </div>
      <div className="card divide-y divide-line">
        {listings.map((l) => (
          <Link key={l.id} href={`/admin/case/${l.id}`} className="flex flex-wrap items-center gap-3 p-4 hover:bg-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {l.photos[0] ? <img src={l.photos[0].url} alt="" className="h-14 w-20 rounded-lg object-cover" /> : <span className="h-14 w-20 rounded-lg bg-soft" />}
            <div className="min-w-48 flex-1">
              <p className="font-medium">{l.name}</p>
              <p className="text-sm text-muted">{l.comune} · {l.max_guests} ospiti · {l.photos.length} foto {l.cin ? "" : "· ⚠ manca CIN"}</p>
            </div>
            <span className="text-sm">{eur(l.base_price_cents)}/notte · pulizia {eur(l.cleaning_fee_cents)}</span>
            <span className={`chip text-xs ${l.published ? "bg-g-green text-white" : ""}`}>{l.published ? "online" : "bozza"}</span>
            {l.ical_last_error && <span className="chip bg-g-red text-xs text-white">iCal errore</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
