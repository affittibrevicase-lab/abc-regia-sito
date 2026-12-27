import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { readAllPosts } from "@/lib/blog";
import { hasLang } from "@/lib/blog-text";
import { LANGS, LANG_LABEL } from "@/lib/i18n";

export default async function BlogAdmin() {
  await requireAdmin();
  const posts = await readAllPosts();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Blog</h1>
        <Link href="/admin/blog/nuovo" className="btn-primary min-h-11">＋ Nuovo articolo</Link>
      </div>
      <p className="text-sm text-muted">Gli articoli aiutano a trovare il sito su Google. Quelli per gli ospiti finiscono con le case della stessa città, quelli per i proprietari con i tuoi contatti.</p>
      {posts.length === 0 && <p className="text-muted">Ancora nessun articolo.</p>}
      <div className="card divide-y divide-line">
        {posts.map((p) => (
          <Link key={p.slug} href={`/admin/blog/${p.slug}`} className="flex flex-wrap items-center gap-3 p-4 hover:bg-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.cover ? <img src={p.cover} alt="" className="h-14 w-20 rounded-lg object-cover" /> : <span className="h-14 w-20 rounded-lg bg-soft" />}
            <div className="min-w-48 flex-1">
              <p className="font-medium">{p.title.it || p.title.en || p.title.ru}</p>
              <p className="text-sm text-muted">
                {p.section === "proprietari" ? "Per i proprietari" : "Per gli ospiti"} · {p.published_on.split("-").reverse().join("/")} · {LANGS.filter((l) => hasLang(p, l)).map((l) => LANG_LABEL[l]).join(", ") || "senza testo"}
              </p>
            </div>
            <span className={`chip text-xs ${p.published ? "bg-g-green text-white" : ""}`}>{p.published ? "online" : "bozza"}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
