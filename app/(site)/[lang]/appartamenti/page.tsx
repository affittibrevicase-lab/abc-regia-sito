import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getListings, getSettings } from "@/lib/data";
import { isLang, t } from "@/lib/i18n";
import { ApartmentsList, CardGrid } from "@/components/site/ApartmentsList";
import { cardData } from "@/components/site/ListingCard";
import { alternates } from "@/lib/seo";

// Stored ready-made and re-read from the database at most every 5 minutes; dates and filters work in the browser.
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/appartamenti">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: t(lang).nav_apartments, alternates: alternates(lang, "/appartamenti") };
}

export default async function Apartments({ params }: PageProps<"/[lang]/appartamenti">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const [listings, { site }] = await Promise.all([getListings(), getSettings()]);
  const cards = listings.map((l) => cardData(l, lang, site));
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 md:py-10">
      <h1 className="text-3xl md:text-4xl">{d.our_apartments}</h1>
      <Suspense fallback={<CardGrid lang={lang} cards={cards} />}>
        <ApartmentsList lang={lang} d={d} cards={cards} />
      </Suspense>
    </div>
  );
}
