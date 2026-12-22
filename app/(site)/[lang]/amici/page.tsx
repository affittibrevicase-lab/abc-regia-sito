import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Postcard } from "@/components/site/Postcard";
import { getClub } from "@/lib/club";
import { clubCopy, copy } from "@/lib/copy";
import { getListings, getSettings } from "@/lib/data";
import { isLang } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { windowView } from "@/lib/window-views";

// Re-read apartments from the database at most every 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/amici">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const club = await getClub();
  return { title: copy(lang).club, description: club ? clubCopy(lang, club).club_text : undefined, alternates: alternates(lang, "/amici") };
}

export default async function Friends({ params }: PageProps<"/[lang]/amici">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const [listings, { site }, club] = await Promise.all([getListings(), getSettings(), getClub()]);
  if (!club) notFound();
  const homes = listings.map((l) => ({ slug: l.slug, name: l.name, comune: l.comune, url: windowView(l, site).url }));
  return (
    <div className="plaster">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <Postcard lang={lang} c={clubCopy(lang, club)} club={club} homes={homes} />
      </div>
    </div>
  );
}
