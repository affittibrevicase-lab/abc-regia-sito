import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/site/ArticleCard";
import { ContactSection } from "@/components/owners/Blocks";
import { getOwnerPostsIn } from "@/lib/blog";
import { getSettings } from "@/lib/data";
import { isLang } from "@/lib/i18n";
import { ownersCopy } from "@/lib/owners-copy";
import { alternates } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/proprietari/consigli">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = ownersCopy(lang);
  return { title: c.tips_title, description: c.tips_sub, alternates: alternates(lang, "/proprietari/consigli") };
}

export default async function Tips({ params }: PageProps<"/[lang]/proprietari/consigli">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = ownersCopy(lang);
  const [settings, posts] = await Promise.all([getSettings(), getOwnerPostsIn(lang)]);
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-7 md:pt-10">
        <h1 className="text-[2rem] leading-tight md:text-5xl">{c.tips_title}</h1>
        <p className="mt-3 max-w-[60ch] md:text-lg">{posts.length ? c.tips_sub : c.tips_empty}</p>
        <ArticleGrid posts={posts} lang={lang} />
      </div>
      <ContactSection lang={lang} settings={settings} service="home-staging" text={c.wa_staging} />
    </>
  );
}
