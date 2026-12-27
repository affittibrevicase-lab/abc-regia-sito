import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ContactSection, Faq, faqJsonLd, H2, IconCards, SECTION, Steps } from "@/components/owners/Blocks";
import { Calculator } from "@/components/owners/Calculator";
import { OwnerPhoto } from "@/components/owners/OwnerPhoto";
import { ArticleGrid } from "@/components/site/ArticleCard";
import { Icon } from "@/components/site/Icon";
import { getOwnerPostsIn } from "@/lib/blog";
import { getSettings } from "@/lib/data";
import { isLang } from "@/lib/i18n";
import { OWNER_TOWNS, ownersUrl } from "@/lib/owners";
import { ownersCopy } from "@/lib/owners-copy";
import { alternates } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/proprietari">): Promise<Metadata> {
  const { lang } = await params;
  return { alternates: alternates(lang, "/proprietari") };
}

export default async function Owners({ params }: PageProps<"/[lang]/proprietari">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = ownersCopy(lang);
  const [settings, posts] = await Promise.all([getSettings(), getOwnerPostsIn(lang)]);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: c.brand_title,
          description: c.sub,
          url: `${SITE_URL}${ownersUrl(lang)}`,
          areaServed: OWNER_TOWNS.map((name) => ({ "@type": "City", name })),
          provider: { "@type": "Organization", name: settings.company_name, email: settings.contact_email, telephone: settings.phone ?? undefined, url: SITE_URL },
        }}
      />
      <JsonLd data={faqJsonLd(c.faq)} />

      <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-7 lg:grid-cols-2 lg:gap-12 lg:pt-12">
        <div>
          <h1 className="text-[2.35rem] leading-[1.08] md:text-6xl">{c.h1}</h1>
          <p className="mt-4 text-[17px] text-muted md:text-xl">{c.sub}</p>
          <div className="mt-6 grid gap-3 sm:flex">
            <a href="#contatti" className="btn-red text-[17px]">{c.cta_form}</a>
            <a href="#calcolo" className="btn-ghost text-[17px]">{c.cta_calc}</a>
          </div>
        </div>
        <OwnerPhoto name="soggiorno" first sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[3/2] rounded-2xl" />
      </section>
      <dl className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-x-6 gap-y-5 px-4 lg:mt-12 lg:grid-cols-4">
        {c.facts.map(([big, small]) => (
          <div key={big} className="border-t-2 border-brand pt-3">
            <dt className="text-xl leading-tight font-bold md:text-2xl">{big}</dt>
            <dd className="mt-1 text-[15px] text-muted">{small}</dd>
          </div>
        ))}
      </dl>

      <section className={SECTION}>
        <h2 className={H2}>{c.who_title}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {c.who.map(([title, text]) => (
            <div key={title} className="rounded-2xl bg-soft p-5 md:p-6">
              <h3 className="text-xl leading-snug">{title}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="calcolo" className={SECTION}>
        <h2 className={H2}>{c.calc_title}</h2>
        <p className="mt-3 mb-6 text-muted md:text-lg">{c.calc_sub}</p>
        <Calculator lang={lang} c={c} />
      </section>

      <section id="servizi" className={SECTION}>
        <h2 className={H2}>{c.serv_title}</h2>
        <IconCards items={c.serv} />
      </section>

      <section className={SECTION}>
        <h2 className={H2}>{c.year_title}</h2>
        <p className="mt-3 text-muted md:text-lg">{c.year_sub}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {c.year.map(([title, text], i) => (
            <div key={title} className={`rounded-2xl p-5 md:p-6 ${i ? "bg-tint" : "bg-[#fff4d6]"}`}>
              <Icon name={i ? "file" : "sun"} className={`h-8 w-8 ${i ? "text-brand" : "text-[#9a6200]"}`} />
              <h3 className="mt-3 text-xl">{title}</h3>
              <p className="mt-2">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="costi" className={SECTION}>
        <h2 className={H2}>{c.fee_title}</h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <p className="text-[2.6rem] leading-none font-bold text-brand md:text-6xl">{c.fee_big}</p>
            <p className="mt-3 md:text-lg">{c.fee_sub}</p>
            <h3 className="mt-6 text-lg">{c.fee_in_t}</h3>
            <ul className="mt-2 space-y-2">
              {c.fee_in.map((x) => <li key={x} className="flex gap-3"><Icon name="check" className="mt-0.5 h-5 w-5 text-brand" />{x}</li>)}
            </ul>
            <h3 className="mt-6 text-lg">{c.fee_out_t}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">{c.fee_out.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="h-fit rounded-2xl border border-line p-5 md:p-6">
            <h3 className="text-xl">{c.fee_ex}</h3>
            <dl className="mt-3 divide-y divide-line">
              {c.fee_rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3"><dt>{k}</dt><dd className="font-semibold whitespace-nowrap">{v}</dd></div>
              ))}
              <div className="flex items-baseline justify-between gap-4 pt-4 text-lg font-bold"><dt>{c.fee_net[0]}</dt><dd className="text-3xl whitespace-nowrap text-brand">{c.fee_net[1]}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>{c.steps_title}</h2>
        <Steps items={c.steps} />
      </section>

      <section className={SECTION}>
        <div className="grid overflow-hidden rounded-2xl bg-soft lg:grid-cols-2">
          <OwnerPhoto name="camera" sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[3/2] h-full" />
          <div className="flex flex-col items-start justify-center p-5 md:p-10">
            <h2 className={H2}>{c.st_teaser_title}</h2>
            <p className="mt-3 text-muted md:text-lg">{c.st_teaser}</p>
            <Link href={ownersUrl(lang, "/home-staging")} className="btn-primary mt-5">{c.st_teaser_btn}<Icon name="arrow" /></Link>
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className={SECTION}>
          <h2 className={H2}>{c.tips_title}</h2>
          <ArticleGrid posts={posts.slice(0, 3)} lang={lang} below />
          <Link href={ownersUrl(lang, "/consigli")} className="btn-ghost mt-5 w-full sm:w-auto">{c.tips_all}<Icon name="arrow" /></Link>
        </section>
      )}

      <section className={SECTION}>
        <h2 className={H2}>{c.zone_title}</h2>
        <p className="mt-3 text-muted md:text-lg">{c.zone_sub}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {OWNER_TOWNS.map((x) => <li key={x} className="flex items-center gap-1.5 rounded-full bg-tint px-4 py-2 font-medium"><Icon name="pin" className="h-4 w-4 text-red" />{x}</li>)}
        </ul>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>{c.faq_title}</h2>
        <Faq items={c.faq} />
      </section>

      <ContactSection lang={lang} settings={settings} service="gestione" text={c.wa_hi} />
    </>
  );
}
