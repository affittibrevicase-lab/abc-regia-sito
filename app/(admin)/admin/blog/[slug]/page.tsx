import Link from "next/link";
import { notFound } from "next/navigation";
import { DeletePost } from "@/components/admin/DeletePost";
import { PostForm } from "@/components/admin/PostForm";
import { adminListings } from "@/lib/admin-data";
import { readAllPosts } from "@/lib/blog";
import { hasLang, postPath } from "@/lib/blog-text";
import { todayRome } from "@/lib/dates";
import { LANGS } from "@/lib/i18n";
import { deletePost } from "../../actions";

export default async function EditPost({ params, searchParams }: PageProps<"/admin/blog/[slug]">) {
  const [{ slug }, { nuovo }, listings] = await Promise.all([params, searchParams, adminListings()]);
  const post = (await readAllPosts()).find((p) => p.slug === slug);
  if (!post) notFound();
  const lang = LANGS.find((l) => hasLang(post, l));
  return (
    <div className="space-y-4">
      <Link href="/admin/blog" className="inline-flex min-h-11 items-center text-sm text-brand">← Blog</Link>
      {nuovo && <p role="status" className="rounded-xl bg-g-green/15 p-3 font-medium">✓ Salvato{post.published ? ": l'articolo è sul sito." : " come bozza."}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{post.title.it || post.title.en || post.title.ru}</h1>
        {post.published && lang && <Link href={`/${lang}${postPath(post)}`} target="_blank" className="inline-flex min-h-11 items-center text-sm text-brand">Vedi sul sito ↗</Link>}
      </div>
      <PostForm post={post} today={todayRome()} photos={listings.flatMap((l) => l.photos.map((p) => p.url))} />
      <DeletePost action={deletePost.bind(null, slug)} />
    </div>
  );
}
