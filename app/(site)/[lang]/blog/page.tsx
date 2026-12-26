import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/site/ArticleCard";
import { getPostsIn } from "@/lib/blog";
import { copy } from "@/lib/copy";
import { isLang } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = copy(lang);
  return { title: c.blog_title, description: c.blog_sub, alternates: alternates(lang, "/blog") };
}

export default async function Blog({ params }: PageProps<"/[lang]/blog">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = copy(lang);
  const posts = await getPostsIn(lang);
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 md:py-10">
      <h1 className="text-[2rem] leading-tight md:text-5xl">{c.blog_title}</h1>
      <p className="mt-3 max-w-[60ch] md:text-lg">{posts.length ? c.blog_sub : c.blog_empty}</p>
      <ArticleGrid posts={posts} lang={lang} />
    </div>
  );
}
