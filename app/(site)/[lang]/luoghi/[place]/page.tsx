import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getListings, getSettings } from "@/lib/data";
import { LANGS, PLACES, isLang, t, tx, type PlaceSlug } from "@/lib/i18n";
import { CardGrid } from "@/components/site/ApartmentsList";
import { cardData } from "@/components/site/ListingCard";
import { SearchBar } from "@/components/site/SearchBar";
import { alternates } from "@/lib/seo";

// Re-read apartments from the database at most every 5 minutes.
export const revalidate = 300;

export function generateStaticParams() {
  return LANGS.flatMap((lang) => Object.keys(PLACES).map((place) => ({ lang, place })));
}

const TITLE = { it: "Case vacanza a", en: "Holiday apartments in", ru: "Квартиры посуточно:" };

export async function generateMetadata({ params }: PageProps<"/[lang]/luoghi/[place]">): Promise<Metadata> {
  const { lang, place } = await params;
  const p = PLACES[place as PlaceSlug];
  if (!isLang(lang) || !p) return {};
  return { title: `${TITLE[lang]} ${p.name}`, description: tx(p.text, lang), alternates: alternates(lang, `/luoghi/${place}`) };
}

export default async function PlacePage({ params }: PageProps<"/[lang]/luoghi/[place]">) {
  const { lang, place } = await params;
  const p = PLACES[place as PlaceSlug];
  if (!isLang(lang) || !p) notFound();
  const d = t(lang);
  const [all, { site }] = await Promise.all([getListings(), getSettings()]);
  const listings = all.filter((l) => l.comune === p.comune);
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 md:py-10">
      <h1 className="text-[2rem] leading-tight md:text-4xl">
        {TITLE[lang]} {p.name}
      </h1>
      <p className="mt-3 max-w-3xl md:text-lg">{tx(p.text, lang)}</p>
      <div className="mt-6 rounded-2xl border border-line p-4">
        <SearchBar lang={lang} d={d} initial={{ comune: p.comune }} />
      </div>
      <CardGrid lang={lang} cards={listings.map((l) => cardData(l, lang, site))} />
    </div>
  );
}
