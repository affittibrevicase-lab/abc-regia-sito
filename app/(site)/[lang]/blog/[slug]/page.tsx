import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Pic } from "@/components/Pic";
import { CardGrid } from "@/components/site/ApartmentsList";
import { ContactButtons } from "@/components/site/ContactButtons";
import { cardData } from "@/components/site/ListingCard";
import { PostBody } from "@/components/site/PostBody";
import { ArticleGrid } from "@/components/site/ArticleCard";
import { getPosts, getPostsIn } from "@/lib/blog";
import { hasLang } from "@/lib/blog-text";
import { copy } from "@/lib/copy";
import { getListings, getSettings } from "@/lib/data";
import { parseDay } from "@/lib/dates";
import { LANGS, isLang } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

const LOCALE = { it: "it-IT", en: "en-GB", ru: "ru-RU" };

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.flatMap((p) => LANGS.filter((l) => hasLang(p, l)).map((lang) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = (await getPosts()).find((p) => p.slug === slug);
  if (!isLang(lang) || !post || !hasLang(post, lang)) return {};
  const title = post.title[lang];
  const description = post.summary[lang];
  return {
    title,
    description,
    alternates: alternates(lang, `/blog/${slug}`, LANGS.filter((l) => hasLang(post, l))),
    openGraph: { type: "article", title, description, publishedTime: post.published_on, modifiedTime: post.updated_at, images: post.cover ? [post.cover] : [] },
  };
}

export default async function PostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const post = (await getPosts()).find((p) => p.slug === slug);
  if (!post) notFound();
  // Reached with the language switch: this article isn't translated, so show the ones that are.
  if (!hasLang(post, lang)) redirect(`/${lang}/blog`);
  const c = copy(lang);
  const [all, settings, posts] = await Promise.all([getListings(), getSettings(), getPostsIn(lang)]);
  const near = all.filter((l) => l.comune === post.comune);
  const homes = (near.length ? near : all).slice(0, 3);
  const others = posts.filter((p) => p.slug !== slug).slice(0, 3);
  const url = `${SITE_URL}/${lang}/blog/${slug}`;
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
          image: post.cover ? [post.cover] : undefined,
          datePublished: post.published_on,
          dateModified: post.updated_at,
          inLanguage: lang,
          author: org,
          publisher: org,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: c.tab_home, item: `${SITE_URL}/${lang}` },
            { "@type": "ListItem", position: 2, name: c.blog, item: `${SITE_URL}/${lang}/blog` },
            { "@type": "ListItem", position: 3, name: post.title[lang], item: url },
          ],
        }}
      />
      <article className="mx-auto max-w-3xl">
        <Link href={`/${lang}/blog`} className="inline-flex min-h-11 items-center font-medium text-brand hover:underline">← {c.blog_all}</Link>
        <h1 className="mt-1 text-[2rem] leading-tight md:text-5xl">{post.title[lang]}</h1>
        <p className="mt-3 text-[15px] text-muted">
          <time dateTime={post.published_on}>{new Intl.DateTimeFormat(LOCALE[lang], { dateStyle: "long", timeZone: "UTC" }).format(parseDay(post.published_on))}</time>
        </p>
        {post.cover && (
          <div className="relative mt-5 mb-7 aspect-[3/2] overflow-hidden rounded-2xl bg-tint">
            <Pic src={post.cover} alt="" first sizes="(min-width: 768px) 736px, 65vw" />
          </div>
        )}
        <PostBody body={post.body[lang]!} lang={lang} />
      </article>

      <section className="pt-12">
        <h2 className="text-[1.7rem] leading-tight md:text-4xl">{c.blog_homes}</h2>
        <CardGrid lang={lang} cards={homes.map((l) => cardData(l, lang, settings.site))} below />
        <ContactButtons contacts={settings} text={c.wa_hi} labels={c} className="mt-6 sm:max-w-xl sm:grid-cols-2" />
      </section>

      {others.length > 0 && (
        <section className="pt-12">
          <h2 className="text-[1.7rem] leading-tight md:text-4xl">{c.blog_more}</h2>
          <ArticleGrid posts={others} lang={lang} below />
        </section>
      )}
    </div>
  );
}
