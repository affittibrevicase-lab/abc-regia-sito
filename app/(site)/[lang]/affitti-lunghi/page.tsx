import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LongStayForm } from "@/components/site/LongStayForm";
import { SeaView } from "@/components/site/SeaView";
import { copy } from "@/lib/copy";
import { guestsLabel, seaLabel } from "@/lib/facts";
import { getListings, getSettings } from "@/lib/data";
import { todayRome } from "@/lib/dates";
import { isLang, t } from "@/lib/i18n";
import { longStayMonths } from "@/lib/season";
import { alternates } from "@/lib/seo";
import { isWinterHome } from "@/lib/site-config";
import { eur } from "@/lib/pricing";
import { windowView } from "@/lib/window-views";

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
  const [all, { site }] = await Promise.all([getListings(), getSettings()]);
  const listings = all.filter((l) => isWinterHome(site, l.id));
  const picture = listings.find((l) => l.slug === "villa-cattaneo") ?? listings[0];
  const view = picture && windowView(picture, site);
  return (
    <div className="scene scene-dusk">
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <div className="shore">
            <SeaView />
            <h1 className="text-5xl leading-none text-balance sm:text-6xl">{c.l_title}</h1>
            <p className="mt-4 max-w-lg text-[17px]">{c.l_sub}</p>
          </div>
          <LongStayForm lang={lang} d={d} c={c} months={longStayMonths(todayRome())} homes={listings.map((l) => ({ slug: l.slug, name: l.name }))} />
        </div>
        {view?.url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={view.url} alt="" className="hidden h-full w-full object-cover lg:block" style={{ objectPosition: `${view.x}% 50%` }} />
        )}
      </section>
      <section className="plaster">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3">
          {[[c.l_f1_t, c.l_f1], [c.l_f2_t, c.l_f2], [c.l_f3_t, c.l_f3]].map(([title, text]) => (
            <div key={title}>
              <h2 className="text-3xl leading-tight">{title}</h2>
              <p className="mt-2">{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-4xl">{c.l_homes}</h2>
        <p className="mt-2">{c.l_homes_note}</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => {
            const month = site.homes[l.id]?.month_price_cents;
            return (
            <Link key={l.id} href={`/${lang}/appartamenti/${l.slug}`} className="group">
              {l.photos[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.photos[0].url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              )}
              <h3 className="mt-3 text-xl font-semibold group-hover:underline">{l.name}</h3>
              <p>
                {[l.comune, seaLabel(l, lang), guestsLabel(l, lang)].filter(Boolean).join(", ")}
              </p>
              <p className="font-semibold">{month ? c.per_month.replace("{p}", eur(month, lang)) : c.month_price}</p>
            </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
