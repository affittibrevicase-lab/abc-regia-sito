import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Postcard } from "@/components/site/Postcard";
import { copy } from "@/lib/copy";
import { getListings } from "@/lib/data";
import { isLang } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { windowView } from "@/lib/window-views";

// Re-read apartments from the database at most every 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/amici">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: copy(lang).club, description: copy(lang).club_text, alternates: alternates(lang, "/amici") };
}

export default async function Friends({ params }: PageProps<"/[lang]/amici">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const homes = (await getListings()).map((l) => ({ slug: l.slug, name: l.name, comune: l.comune, url: windowView(l).url }));
  return (
    <div className="plaster">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <Postcard lang={lang} c={copy(lang)} homes={homes} />
      </div>
    </div>
  );
}
