import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getListings } from "@/lib/data";
import { LANGS, PLACES, isLang, t, tx, type PlaceSlug } from "@/lib/i18n";
import { ListingCard } from "@/components/site/ListingCard";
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
  const listings = (await getListings()).filter((l) => l.comune === p.comune);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-bold">
        {TITLE[lang]} {p.name}
      </h1>
      <p className="mt-3 max-w-3xl text-lg text-muted">{tx(p.text, lang)}</p>
      <div className="mt-6">
        <SearchBar lang={lang} d={d} initial={{ comune: p.comune }} />
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} lang={lang} />
        ))}
      </div>
    </div>
  );
}
