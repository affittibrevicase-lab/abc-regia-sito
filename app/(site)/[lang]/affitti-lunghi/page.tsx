import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LongStayForm } from "@/components/site/LongStayForm";
import { CardGrid } from "@/components/site/ApartmentsList";
import { Icon } from "@/components/site/Icon";
import { cardData } from "@/components/site/ListingCard";
import { copy, type Copy } from "@/lib/copy";
import { getListings, getSettings } from "@/lib/data";
import { todayRome } from "@/lib/dates";
import { isLang, t } from "@/lib/i18n";
import { longStayMonths } from "@/lib/season";
import { alternates } from "@/lib/seo";
import { isWinterHome } from "@/lib/site-config";

// Re-read apartments (and the current month) at most every 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/affitti-lunghi">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: t(lang).long_title, description: t(lang).long_text, alternates: alternates(lang, "/affitti-lunghi") };
}

export default async function LongStay({ params }: PageProps<"/[lang]/affitti-lunghi">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const c = copy(lang);
  const [all, { site, whatsapp, phone }] = await Promise.all([getListings(), getSettings()]);
  const listings = all.filter((l) => isWinterHome(site, l.id));
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 md:py-10">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
        <div>
          <h1 className="text-[2rem] leading-tight md:text-5xl">{c.l_title}</h1>
          <p className="mt-3 max-w-[48ch] md:text-lg">{c.l_sub}</p>
          <div className="mt-8 hidden gap-6 lg:grid">{facts(c)}</div>
        </div>
        <LongStayForm contacts={{ whatsapp, phone }} lang={lang} d={d} c={c} months={longStayMonths(todayRome())} homes={listings.map((l) => ({ slug: l.slug, name: l.name }))} />
      </div>
      <div className="mt-10 grid gap-6 lg:hidden">{facts(c)}</div>
      <section className="pt-12">
        <h2 className="text-[1.7rem] leading-tight md:text-4xl">{c.l_homes}</h2>
        <p className="mt-2 text-muted">{c.l_homes_note}</p>
        <CardGrid lang={lang} cards={listings.map((l) => cardData(l, lang, site, "month"))} below />
      </section>
    </div>
  );
}

const facts = (c: Copy) =>
  ([["file", c.l_f1_t, c.l_f1], ["home", c.l_f2_t, c.l_f2], ["train", c.l_f3_t, c.l_f3]] as const).map(([icon, title, text]) => (
    <div key={title} className="flex gap-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tint text-brand"><Icon name={icon} className="h-6 w-6" /></span>
      <div>
        <h2 className="text-lg">{title}</h2>
        <p className="mt-1 text-muted">{text}</p>
      </div>
    </div>
  ));
