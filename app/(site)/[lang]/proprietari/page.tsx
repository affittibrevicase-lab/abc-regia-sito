import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { OwnerCalculator } from "@/components/site/OwnerCalculator";
import { alternates } from "@/lib/seo";

// Re-read apartments from the database at most every 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/proprietari">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: t(lang).owners_page_title, description: t(lang).owners_page_sub, alternates: alternates(lang, "/proprietari") };
}

export default async function Owners({ params }: PageProps<"/[lang]/proprietari">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 md:py-10">
      <h1 className="text-[2rem] leading-tight md:text-4xl">{d.owners_page_title}</h1>
      <p className="mt-3 max-w-3xl md:text-lg">{d.owners_page_sub}</p>
      <div className="mt-8">
        <OwnerCalculator lang={lang} d={d} />
      </div>
    </div>
  );
}
