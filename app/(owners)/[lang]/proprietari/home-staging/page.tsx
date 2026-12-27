import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ContactSection, Faq, faqJsonLd, H2, IconCards, SECTION, Steps } from "@/components/owners/Blocks";
import { OwnerPhoto } from "@/components/owners/OwnerPhoto";
import { ArticleGrid } from "@/components/site/ArticleCard";
import { Icon } from "@/components/site/Icon";
import { getOwnerPostsIn } from "@/lib/blog";
import { getSettings } from "@/lib/data";
import { isLang } from "@/lib/i18n";
import { ownersCopy } from "@/lib/owners-copy";
import { alternates } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/proprietari/home-staging">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = ownersCopy(lang);
  return { title: c.s_title, description: c.s_sub, alternates: alternates(lang, "/proprietari/home-staging") };
}

export default async function Staging({ params }: PageProps<"/[lang]/proprietari/home-staging">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = ownersCopy(lang);
  const [settings, posts] = await Promise.all([getSettings(), getOwnerPostsIn(lang)]);
  return (
    <>
      <JsonLd data={faqJsonLd(c.s_faq)} />
      <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-7 lg:grid-cols-2 lg:gap-12 lg:pt-12">
        <div>
          <p className="font-semibold text-brand">{c.s_title}</p>
          <h1 className="mt-2 text-[2.2rem] leading-[1.08] md:text-5xl">{c.s_h1}</h1>
          <p className="mt-4 text-[17px] text-muted md:text-xl">{c.s_sub}</p>
          <a href="#contatti" className="btn-red mt-6 w-full text-[17px] sm:w-auto">{c.s_cta}</a>
        </div>
        <OwnerPhoto name="letto" first sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[3/2] rounded-2xl" />
      </section>

      <section className={SECTION}>
        <h2 className={H2}>{c.s_what_title}</h2>
        <p className="mt-3 max-w-[70ch] md:text-lg">{c.s_what}</p>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>{c.s_rooms_title}</h2>
        <IconCards items={c.s_rooms} className="lg:grid-cols-4" />
      </section>

      <section className={SECTION}>
        <h2 className={H2}>{c.s_steps_title}</h2>
        <Steps items={c.s_steps} />
      </section>

      <section className={SECTION}>
        <h2 className={H2}>{c.s_pack_title}</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {c.s_packs.map((p, i) => (
            <div key={p.name} className={`rounded-2xl p-5 md:p-7 ${i ? "border-2 border-brand" : "border border-line"}`}>
              <h3 className="text-2xl">{p.name}</h3>
              <p className="mt-1 text-muted">{p.text}</p>
              <ul className="mt-4 space-y-2">
                {p.items.map((x) => <li key={x} className="flex gap-3"><Icon name="check" className="mt-0.5 h-5 w-5 text-brand" />{x}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-5 max-w-[70ch] font-semibold md:text-lg">{c.s_price}</p>
        <p className="mt-2 max-w-[70ch] text-muted">{c.s_works}</p>
        <p className="mt-2 max-w-[70ch] text-sm text-muted">{c.s_law}</p>
      </section>

      {posts.length > 0 && (
        <section className={SECTION}>
          <h2 className={H2}>{c.tips_title}</h2>
          <ArticleGrid posts={posts.slice(0, 3)} lang={lang} below />
        </section>
      )}

      <section className={SECTION}>
        <h2 className={H2}>{c.faq_title}</h2>
        <Faq items={c.s_faq} />
      </section>

      <ContactSection lang={lang} settings={settings} service="home-staging" text={c.wa_staging} />
    </>
  );
}
