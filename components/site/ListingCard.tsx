import Link from "next/link";
import { Icon } from "./Icon";
import { Pic } from "@/components/Pic";
import { copy } from "@/lib/copy";
import { coverPhoto } from "@/lib/covers";
import { bedroomsLabel, extraCosts, guestsLabel, seaLabel } from "@/lib/facts";
import { t } from "@/lib/i18n";
import { eur, minPrice } from "@/lib/pricing";
import type { SiteConfig } from "@/lib/site-config";
import type { Lang, Listing } from "@/lib/types";

/** What a card shows; small enough to hand to the browser. */
export type CardData = { id: string; slug: string; name: string; comune: string; maxGuests: number; cover: string | null; sea: string | null; facts: string; price: string; unit: string; /** What the price leaves out. */ note: string | null };

export function cardData(l: Listing, lang: Lang, site: SiteConfig, rent: "night" | "month" = "night"): CardData {
  const d = t(lang);
  const c = copy(lang);
  const month = site.homes[l.id]?.month_price_cents;
  const [price, unit] =
    rent === "night" ? [`${d.from_night} ${eur(minPrice(l), lang)}`, `/ ${d.per_night}`] : month ? [c.per_month.replace("{p}", eur(month, lang)), ""] : [c.month_price, ""];
  return {
    id: l.id,
    slug: l.slug,
    name: l.name,
    comune: l.comune,
    maxGuests: l.max_guests,
    cover: coverPhoto(l, site),
    sea: seaLabel(l, lang),
    facts: [guestsLabel(l, lang), bedroomsLabel(l, lang)].filter(Boolean).join(", "),
    price,
    unit,
    note: rent === "night" ? extraCosts(l, lang) : null,
  };
}

/** The whole card is one link to the apartment. */
export function ListingCard({ card, lang, query = "", available, first }: { card: CardData; lang: Lang; query?: string; available?: boolean; first?: boolean }) {
  const d = t(lang);
  return (
    <Link href={`/${lang}/appartamenti/${card.slug}${query}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg active:bg-soft">
      <div className="relative aspect-[3/2] overflow-hidden bg-tint">
        {card.cover && <Pic src={card.cover} alt="" first={first} sizes="(min-width: 1152px) 360px, (min-width: 640px) 50vw, 50vw" className={`object-cover ${available === false ? "opacity-60 grayscale" : ""}`} />}
        {available !== undefined && (
          <span className={`absolute top-3 left-3 rounded-lg px-3 py-1.5 text-sm font-semibold text-white ${available ? "bg-[#137333]" : "bg-ink"}`}>
            {available ? d.available : d.not_available}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-xl group-hover:text-brand">{card.name}</h3>
        <div className="mt-2 grid gap-1 text-[15px] text-muted">
          <p className="flex items-center gap-2"><Icon name="pin" className="h-5 w-5 text-red" />{card.comune}</p>
          {card.sea && <p className="flex items-center gap-2"><Icon name="waves" className="h-5 w-5 text-brand" />{card.sea}</p>}
          <p className="flex items-center gap-2"><Icon name="users" className="h-5 w-5 text-brand" />{card.facts}</p>
        </div>
        <p className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
          <span><strong className="text-lg">{card.price}</strong> {card.unit}</span>
          <span className="flex min-h-11 items-center gap-2 rounded-xl bg-tint px-4 font-semibold text-brand group-hover:bg-brand group-hover:text-white">{d.details}<Icon name="arrow" /></span>
        </p>
        {card.note && <p className="mt-2 text-sm text-muted">{card.note}</p>}
      </div>
    </Link>
  );
}
