import Link from "next/link";
import type { Metadata } from "next";
import { getListings, getSettings } from "@/lib/data";
import { FAQ, PLACES, isLang, t, tx } from "@/lib/i18n";
import { ListingCard } from "@/components/site/ListingCard";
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
  const hero = listings.find((l) => l.slug === "villa-cattaneo")?.photos[0]?.url ?? listings[0]?.photos[0]?.url;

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

      <section className="relative">
        <div className="absolute inset-0 overflow-hidden">
          {hero && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={hero} alt="" className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/10" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pt-20 pb-16 sm:pt-28">
          <h1 className="max-w-2xl text-4xl font-bold text-white sm:text-5xl">{d.hero_title}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/90">{d.hero_sub}</p>
          <div className="mt-8 max-w-4xl">
            <SearchBar lang={lang} d={d} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-semibold">{d.why_title}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["bg-g-blue", "€", d.why_1_t, d.why_1],
            ["bg-g-green", "✓", d.why_2_t, d.why_2],
            ["bg-g-red", "♥", d.why_3_t, d.why_3],
          ].map(([color, icon, title, text]) => (
            <div key={title} className="card p-5">
              <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold text-white ${color}`}>{icon}</span>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold">{d.our_apartments}</h2>
          <Link href={`/${lang}/appartamenti`} className="text-sm font-medium text-brand">{d.all_apartments} →</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} lang={lang} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-semibold">{d.places_title}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Object.entries(PLACES).map(([slug, p], i) => (
            <Link key={slug} href={`/${lang}/luoghi/${slug}`} className="card p-6 transition hover:shadow-lg">
              <span className={`text-sm font-semibold ${i ? "text-g-red" : "text-g-blue"}`}>Liguria · SV</span>
              <h3 className="mt-1 text-xl font-semibold">{p.name}</h3>
              <p className="mt-2 text-sm text-muted">{tx(p.text, lang)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-g-yellow/15 p-7">
          <h2 className="text-xl font-semibold">{d.long_title}</h2>
          <p className="mt-2 text-muted">{d.long_text}</p>
          <Link href={`/${lang}/affitti-lunghi`} className="btn-primary mt-5">{d.long_btn}</Link>
        </div>
        <div className="rounded-3xl bg-g-green/10 p-7">
          <h2 className="text-xl font-semibold">{d.owners_title}</h2>
          <p className="mt-2 text-muted">{d.owners_text}</p>
          <Link href={`/${lang}/proprietari`} className="btn-primary mt-5 bg-g-green hover:bg-g-green/90">{d.owners_btn}</Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="text-2xl font-semibold">{d.faq_title}</h2>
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
