import Link from "next/link";
import { Pic } from "@/components/Pic";
import { postPath, type Post } from "@/lib/blog-text";
import type { Lang } from "@/lib/types";

/** The whole card is one link to the article. */
export function ArticleCard({ post, lang, first = false }: { post: Post; lang: Lang; first?: boolean }) {
  return (
    <Link href={`/${lang}${postPath(post)}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg active:bg-soft">
      <div className="relative aspect-[3/2] overflow-hidden bg-tint">
        {post.cover && <Pic direct={post.section === "proprietari"} src={post.cover} alt="" first={first} sizes="(min-width: 1152px) 360px, 50vw" />}
      </div>
      <div className="p-4">
        <h3 className="text-xl leading-snug group-hover:text-brand">{post.title[lang]}</h3>
        {post.summary[lang] && <p className="mt-2 text-[15px] text-muted">{post.summary[lang]}</p>}
      </div>
    </Link>
  );
}

export function ArticleGrid({ posts, lang, below = false }: { posts: Post[]; lang: Lang; /** The cards start below the first screen. */ below?: boolean }) {
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p, i) => <ArticleCard key={p.slug} post={p} lang={lang} first={i === 0 && !below} />)}
    </div>
  );
}
