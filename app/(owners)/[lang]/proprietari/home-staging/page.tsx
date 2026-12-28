import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ContactSection, Faq, faqJsonLd, H2, IconCards, SECTION, Steps } from "@/components/owners/Blocks";
import { PhotoHero } from "@/components/owners/PhotoHero";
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
      <PhotoHero photo="sala" position="object-[45%_50%]" kicker={c.s_title} title={c.s_h1} text={c.s_sub} points={c.s_points}>
        <a href="#contatti" className="btn-red text-[17px]">{c.s_cta}</a>
      </PhotoHero>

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
