import Link from "next/link";
import type { Metadata } from "next";
import { getListings, getSettings } from "@/lib/data";
import { FAQ, PLACES, isLang, t, tx } from "@/lib/i18n";
import { WindowsHero } from "@/components/site/WindowsHero";
import { ListingCard, minPrice } from "@/components/site/ListingCard";
import { copy } from "@/lib/copy";
import { todayRome } from "@/lib/dates";
import { eur } from "@/lib/pricing";
import { defaultSeason } from "@/lib/season";
import { windowView } from "@/lib/window-views";
import { SearchBar } from "@/components/site/SearchBar";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/site";
import { notFound } from "next/navigation";
import { alternates } from "@/lib/seo";

// Re-read apartments from the database at most every 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return { alternates: alternates(lang, "") };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const [listings, settings] = await Promise.all([getListings(), getSettings()]);
  const c = copy(lang);
  const homes = listings.slice(0, 6).map((l) => {
    const v = windowView(l);
    return {
      slug: l.slug,
      name: l.name,
      comune: l.comune,
      summary: tx(l.summary, lang),
      facts: [
        `${l.max_guests} ${d.guests}`,
        l.bedrooms != null && `${l.bedrooms} ${d.bedrooms}`,
        l.sea_distance_m != null ? `${l.sea_distance_m} m ${d.sea}` : l.sqm != null && `${l.sqm} m²`,
      ].filter((f): f is string => !!f),
      price: `${d.from_night} ${eur(minPrice(l), lang)} / ${d.per_night}`,
      view: tx(v.label, lang),
      url: v.url,
      position: v.position,
    };
  });
  const facade = listings.flatMap((l) => l.photos).find((p) => p.url.includes("casabalbi-13"))?.url;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LodgingBusiness",
          name: "ABC Regia",
          url: `${SITE_URL}/${lang}`,
          email: settings.contact_email,
          telephone: settings.phone ?? undefined,
          areaServed: ["Savona", "Albisola Superiore"],
          address: { "@type": "PostalAddress", addressRegion: "SV", addressCountry: "IT", addressLocality: "Savona" },
          description: d.hero_sub,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: tx(f.q, lang), acceptedAnswer: { "@type": "Answer", text: tx(f.a, lang) } })),
        }}
      />

      <WindowsHero lang={lang} c={c} homes={homes} season={defaultSeason(todayRome())} search={<SearchBar lang={lang} d={d} />} />

      <section className="bg-brand text-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
          {[
            [d.why_1_t, d.why_1],
            [d.why_2_t, d.why_2],
            [d.why_3_t, d.why_3],
          ].map(([title, text]) => (
            <div key={title}>
              <h2 className="text-3xl leading-tight">{title}</h2>
              <p className="mt-2">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="flex items-end justify-between">
          <h2 className="text-4xl">{d.our_apartments}</h2>
          <Link href={`/${lang}/appartamenti`} className="text-sm font-medium text-brand">{d.all_apartments} →</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} lang={lang} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-4xl">{d.places_title}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Object.entries(PLACES).map(([slug, p]) => (
            <Link key={slug} href={`/${lang}/luoghi/${slug}`} className="card p-6 transition hover:shadow-lg">
              <span className="text-sm font-semibold text-muted">Liguria · SV</span>
              <h3 className="mt-1 text-xl font-semibold">{p.name}</h3>
              <p className="mt-2 text-sm text-muted">{tx(p.text, lang)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#37304f] text-cream">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="max-w-2xl text-4xl leading-tight sm:text-5xl">{c.autumn_title}</h2>
          <p className="mt-3 max-w-xl">{c.autumn_text}</p>
          <Link href={`/${lang}/affitti-lunghi`} className="btn mt-6 min-h-12 bg-sun font-semibold text-ink">{c.autumn_btn}</Link>
        </div>
      </section>

      <section className="bg-sun">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:grid-cols-2">
          <div>
            <h2 className="text-4xl leading-tight sm:text-5xl">{c.club_title}</h2>
            <p className="mt-3 max-w-lg">{c.club_text}</p>
            <Link href={`/${lang}/amici`} className="btn-primary mt-6 min-h-12">{c.club_btn}</Link>
          </div>
          {facade && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={facade} alt="" loading="lazy" className="aspect-video w-full object-cover" />
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="text-4xl">{d.owners_title}</h2>
        <p className="mt-2 max-w-xl">{d.owners_text}</p>
        <Link href={`/${lang}/proprietari`} className="btn-ghost mt-5 min-h-12">{d.owners_btn}</Link>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="text-4xl">{d.faq_title}</h2>
        <div className="mt-4 divide-y divide-line">
          {FAQ.map((f) => (
            <details key={tx(f.q, "it")} className="group py-4">
              <summary className="cursor-pointer list-none font-medium">{tx(f.q, lang)}</summary>
              <p className="mt-2 text-muted">{tx(f.a, lang)}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
