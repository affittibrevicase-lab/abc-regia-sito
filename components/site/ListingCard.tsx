import Link from "next/link";
import { eur } from "@/lib/pricing";
import { bedroomsLabel, guestsLabel, seaLabel } from "@/lib/facts";
import { t, tx } from "@/lib/i18n";
import type { Lang, Listing } from "@/lib/types";

export function ListingCard({ listing, lang, query = "", available }: { listing: Listing; lang: Lang; query?: string; available?: boolean }) {
  const d = t(lang);
  const sea = seaLabel(listing, lang);
  const cover = listing.photos[0]?.url;
  return (
    <Link href={`/${lang}/appartamenti/${listing.slug}${query}`} className="card group overflow-hidden transition hover:shadow-lg">
      <div className="relative aspect-[4/3] bg-soft">
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={listing.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-[1.03]" />
        )}
        <span className="absolute top-3 left-3 chip bg-white/95 text-xs font-medium">{listing.comune}</span>
        {available !== undefined && (
          <span className={`absolute top-3 right-3 chip text-xs font-medium text-white ${available ? "bg-g-green" : "bg-g-red"}`}>
            {available ? d.available : d.not_available}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold">{listing.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{tx(listing.summary, lang)}</p>
        <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-muted">
          {sea && <span className="chip">{sea}</span>}
          <span className="chip">{guestsLabel(listing, lang)}</span>
          {listing.bedrooms != null && <span className="chip">{bedroomsLabel(listing, lang)}</span>}
        </div>
        <p className="mt-3 text-sm">
          {d.from_night} <span className="text-lg font-semibold text-ink">{eur(minPrice(listing), lang)}</span> / {d.per_night}
        </p>
      </div>
    </Link>
  );
}

export function minPrice(l: Listing) {
  return Math.min(l.base_price_cents, ...l.season_prices.map((p) => p.price_cents));
}
