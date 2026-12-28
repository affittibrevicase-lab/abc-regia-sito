import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { H2 } from "@/components/owners/Blocks";
import { ArticleGrid } from "@/components/site/ArticleCard";
import { ContactButtons } from "@/components/site/ContactButtons";
import { PostBody } from "@/components/site/PostBody";
import { getOwnerPosts, getOwnerPostsIn } from "@/lib/blog";
import { hasLang } from "@/lib/blog-text";
import { getSettings } from "@/lib/data";
import { LANGS, isLang } from "@/lib/i18n";
import { ownersUrl } from "@/lib/owners";
import { ownersCopy } from "@/lib/owners-copy";
import { alternates } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getOwnerPosts()).flatMap((p) => LANGS.filter((l) => hasLang(p, l)).map((lang) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/proprietari/consigli/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = (await getOwnerPosts()).find((p) => p.slug === slug);
  if (!isLang(lang) || !post || !hasLang(post, lang)) return {};
  const title = post.title[lang];
  const description = post.summary[lang];
  return {
    title,
    description,
    alternates: alternates(lang, `/proprietari/consigli/${slug}`, LANGS.filter((l) => hasLang(post, l))),
    openGraph: { type: "article", title, description, publishedTime: post.published_on, modifiedTime: post.updated_at, images: [post.cover ?? "/owners/og.jpg"] },
  };
}

export default async function Tip({ params }: PageProps<"/[lang]/proprietari/consigli/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const post = (await getOwnerPosts()).find((p) => p.slug === slug);
  if (!post) notFound();
  if (!hasLang(post, lang)) redirect(ownersUrl(lang, "/consigli"));
  const c = ownersCopy(lang);
  const [settings, posts] = await Promise.all([getSettings(), getOwnerPostsIn(lang)]);
  const others = posts.filter((p) => p.slug !== slug).slice(0, 3);
  const url = `${SITE_URL}${ownersUrl(lang, `/consigli/${slug}`)}`;
  const org = { "@type": "Organization", name: settings.company_name, url: SITE_URL };
  return (
    <div className="mx-auto max-w-6xl px-4 py-5 md:py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "@id": url,
          mainEntityOfPage: url,
          headline: post.title[lang],
          description: post.summary[lang] || undefined,
          image: post.cover ? [new URL(post.cover, SITE_URL).href] : undefined,
          datePublished: post.published_on,
          dateModified: post.updated_at,
          inLanguage: lang,
          author: org,
          publisher: org,
        }}
      />
      <article className="mx-auto max-w-3xl">
        <Link href={ownersUrl(lang, "/consigli")} className="inline-flex min-h-11 items-center font-medium text-brand hover:underline">← {c.tips_all}</Link>
        <h1 className="mt-1 text-[2rem] leading-tight md:text-5xl">{post.title[lang]}</h1>
        {post.summary[lang] && <p className="mt-3 text-muted md:text-xl">{post.summary[lang]}</p>}
        {post.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover} alt="" width={1280} height={853} fetchPriority="high" className="mt-5 mb-7 aspect-[3/2] w-full rounded-2xl bg-tint object-cover" />
        )}
        <PostBody body={post.body[lang]!} lang={lang} direct />
        <div className="mt-10 rounded-2xl bg-tint p-5 md:p-7">
          <h2 className="text-2xl">{c.tips_end}</h2>
          <p className="mt-2 mb-5">{c.tips_end_text}</p>
          <ContactButtons contacts={settings} text={c.wa_staging} labels={c} className="sm:grid-cols-2" />
        </div>
      </article>
      {others.length > 0 && (
        <section className="py-12">
          <h2 className={H2}>{c.tips_more}</h2>
          <ArticleGrid posts={others} lang={lang} below />
        </section>
      )}
    </div>
  );
}
