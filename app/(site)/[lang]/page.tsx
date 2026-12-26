import Link from "next/link";
import type { Metadata } from "next";
import { getListings, getSettings } from "@/lib/data";
import { FAQ, PLACES, isLang, t, tx } from "@/lib/i18n";
import { CardGrid } from "@/components/site/ApartmentsList";
import { FaqList } from "@/components/site/FaqList";
import { HeroVideo } from "@/components/site/HeroVideo";
import { HomeSearch } from "@/components/site/HomeSearch";
import { Icon } from "@/components/site/Icon";
import { cardData } from "@/components/site/ListingCard";
import { Pic } from "@/components/Pic";
import { ArticleGrid } from "@/components/site/ArticleCard";
import { getPostsIn } from "@/lib/blog";
import { getClub } from "@/lib/club";
import { clubCopy, copy } from "@/lib/copy";
import { coverPhoto, heroPhoto } from "@/lib/covers";
import { todayRome } from "@/lib/dates";
import { defaultSeason, longStayMonths } from "@/lib/season";
import { isWinterHome } from "@/lib/site-config";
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
  const [listings, settings, club, posts] = await Promise.all([getListings(), getSettings(), getClub(), getPostsIn(lang)]);
  const { site } = settings;
  const c = club ? clubCopy(lang, club) : copy(lang);
  const hero = heroPhoto(listings, site);
  // The winter card shows a view, not the photo already used on an apartment's card.
  const winterHome = listings.find((l) => l.slug === "lemon-paradise" && isWinterHome(site, l.id)) ?? listings.find((l) => isWinterHome(site, l.id));
  const winterPhoto = winterHome && (winterHome.photos.find((p) => p.url.includes("lemon-paradise-03"))?.url ?? coverPhoto(winterHome, site));
  const benefits = [
    ["tag", c.b_price, d.why_1],
    ["card", c.b_pay, d.why_2],
    ["clock", c.b_fast, c.b_fast_x],
    ["chat", c.b_lang, c.b_lang_x],
  ] as const;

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

      <section>
        <div className="relative isolate h-[clamp(340px,56svh,480px)] overflow-hidden bg-[#33475c] text-white md:h-[clamp(430px,60svh,640px)]">
          <div className="absolute inset-0">
            {hero ? (
              <>
                <Pic src={hero} alt="" first sizes="(min-width: 768px) 100vw, 85vw" />
                <div className="hero-shade absolute inset-0" />
              </>
            ) : (
              <HeroVideo pause={c.video_pause} play={c.video_play} />
            )}
          </div>
          <div className="pointer-events-none relative mx-auto flex h-full max-w-6xl flex-col px-4 pt-7 md:justify-center md:pt-0 md:pb-16">
            <h1 className="hero-text pr-10 text-[2.1rem] leading-[1.1] md:text-[3.6rem]">
              {c.h1_a} <span className="block">{c.h1_b}</span>
            </h1>
            <p className="hero-text mt-3 max-w-[40ch] text-[16px] leading-snug font-medium md:mt-4 md:max-w-[38ch] md:text-xl">{d.hero_sub}</p>
          </div>
        </div>
        <div className="relative mx-auto -mt-14 max-w-6xl px-4 md:-mt-20">
          <HomeSearch lang={lang} d={d} c={c} season={defaultSeason(todayRome(), site)} months={longStayMonths(todayRome())} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[1.7rem] leading-tight md:text-4xl">{d.our_apartments}</h2>
          <Link href={`/${lang}/appartamenti`} className="btn-ghost hidden sm:flex">{d.all_apartments}<Icon name="arrow" /></Link>
        </div>
        <CardGrid lang={lang} cards={listings.map((l) => cardData(l, lang, site))} below />
      </section>

      <section className="mx-auto grid max-w-6xl gap-x-8 gap-y-6 px-4 pt-14 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map(([icon, title, text]) => (
          <div key={title} className="flex gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tint text-brand"><Icon name={icon} className="h-6 w-6" /></span>
            <div>
              <h2 className="text-[17px] leading-snug">{title}</h2>
              <p className="mt-1 text-[15px] text-muted">{text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 pt-14 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 className="text-[1.7rem] leading-tight md:text-4xl">{d.places_title}</h2>
          <div className="mt-2 divide-y divide-line">
            {Object.entries(PLACES).map(([slug, p]) => (
              <Link key={slug} href={`/${lang}/luoghi/${slug}`} className="group flex items-start gap-3 py-5">
                <Icon name="pin" className="mt-0.5 h-6 w-6 text-red" />
                <span className="flex-1">
                  <span className="text-lg font-bold group-hover:text-brand">{p.name}</span>
                  <span className="mt-1 block text-[15px] text-muted">{tx(p.text, lang)}</span>
                </span>
                <Icon name="arrow" className="mt-0.5 h-6 w-6 text-brand" />
              </Link>
            ))}
          </div>
        </div>
        <Link href={`/${lang}/affitti-lunghi`} className="flex flex-col overflow-hidden rounded-2xl bg-soft hover:shadow-lg">
          {winterPhoto && (
            <span className="relative block aspect-[2/1]"><Pic src={winterPhoto} alt="" sizes="(min-width: 1024px) 560px, 65vw" /></span>
          )}
          <span className="block flex-1 p-5 md:p-6">
            <span className="block text-2xl leading-tight font-bold">{c.autumn_title}</span>
            <span className="mt-2 block text-muted">{c.autumn_text}</span>
            <span className="btn-primary mt-4">{c.autumn_btn}<Icon name="arrow" /></span>
          </span>
        </Link>
      </section>

      {posts.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-14">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[1.7rem] leading-tight md:text-4xl">{c.blog_title}</h2>
            <Link href={`/${lang}/blog`} className="btn-ghost hidden shrink-0 sm:flex">{c.blog_all}<Icon name="arrow" /></Link>
          </div>
          <ArticleGrid posts={posts.slice(0, 3)} lang={lang} below />
          <Link href={`/${lang}/blog`} className="btn-ghost mt-5 w-full sm:hidden">{c.blog_all}<Icon name="arrow" /></Link>
        </section>
      )}

      <section className="mx-auto max-w-3xl px-4 pt-14">
        <h2 className="text-[1.7rem] leading-tight md:text-4xl">{d.faq_title}</h2>
        <FaqList lang={lang} />
      </section>

      <section className={`mx-auto grid max-w-6xl gap-5 px-4 pt-14 ${club ? "md:grid-cols-2" : ""}`}>
        {[
          ...(club ? [[c.club_title, c.club_text, c.club_btn, "amici"]] : []),
          [d.owners_title, d.owners_text, d.owners_btn, "proprietari"],
        ].map(([title, text, button, href]) => (
          <div key={href} className="flex flex-col items-start rounded-2xl border border-line p-5 md:p-6">
            <h2 className="text-2xl leading-tight">{title}</h2>
            <p className="mt-2 mb-4 text-muted">{text}</p>
            <Link href={`/${lang}/${href}`} className="btn-ghost mt-auto">{button}</Link>
          </div>
        ))}
      </section>
    </>
  );
}
