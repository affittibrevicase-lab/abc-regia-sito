"use client";
import { useEffect, useState } from "react";
import { savePost } from "@/app/(admin)/admin/actions";
import { Pic } from "@/components/Pic";
import { PostBody } from "@/components/site/PostBody";
import { hasLang, type Post } from "@/lib/blog-text";
import { LANGS } from "@/lib/i18n";
import { resizePhoto } from "@/lib/resize-photo";
import type { Lang } from "@/lib/types";
import { SaveForm } from "./SaveForm";

const LANG_NAME: Record<Lang, string> = { it: "Italiano", en: "English", ru: "Русский" };

/** One article: photo, text in up to three languages with buttons for titles, lists, links and photos, and a preview. */
export function PostForm({ post, photos, today }: { post: Post | null; photos: string[]; today: string }) {
  const [lang, setLang] = useState<Lang>(LANGS.find((l) => post && hasLang(post, l)) ?? "it");
  const [cover, setCover] = useState(post?.cover ?? "");
  const [title, setTitle] = useState({ it: "", en: "", ru: "", ...post?.title });
  const [body, setBody] = useState({ it: "", en: "", ru: "", ...post?.body });
  const [preview, setPreview] = useState(false);
  const [choosing, setChoosing] = useState<"cover" | "text" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [unsaved, setUnsaved] = useState(false);

  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  /** Rewrites the selected text (or the text at the cursor) and leaves `select` highlighted, ready to be typed over. */
  function edit(change: (picked: string) => { text: string; select: string }, ownLines: boolean) {
    const el = document.getElementById(`body_${lang}`) as HTMLTextAreaElement;
    const value = body[lang];
    let [from, to] = [el.selectionStart, el.selectionEnd];
    if (ownLines && from !== to) {
      from = value.lastIndexOf("\n", from - 1) + 1;
      const end = value.indexOf("\n", to);
      to = end < 0 ? value.length : end;
    }
    const { text, select } = change(value.slice(from, to));
    const before = value.slice(0, from).replace(ownLines ? /\s+$/ : /$^/, "");
    const after = value.slice(to).replace(ownLines ? /^\s+/ : /$^/, "");
    const head = before + (ownLines && before ? "\n\n" : "");
    const next = head + text + (ownLines && after ? "\n\n" : "") + after;
    setBody((b) => ({ ...b, [lang]: next }));
    setUnsaved(true);
    const at = head.length + text.indexOf(select);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(at, at + select.length);
    });
  }

  function choose(url: string) {
    if (choosing === "text") edit((picked) => ({ text: `${picked ? `${picked}\n\n` : ""}![Descrizione della foto](${url})`, select: "Descrizione della foto" }), true);
    else setCover(url);
    setUnsaved(true);
    setChoosing(null);
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setProblem(null);
    try {
      const fd = new FormData();
      fd.set("for", "blog");
      fd.set("file", await resizePhoto(file), "foto.jpg");
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd }).then((x) => x.json());
      if (!r?.ok) throw new Error();
      choose(r.url);
    } catch {
      setProblem("Foto non caricata. Prova con un file JPG o PNG.");
    }
    setUploading(false);
  }

  const picker = (
    <div className="space-y-3 rounded-xl border border-line p-3">
      <label className="btn-primary min-h-11 cursor-pointer">
        {uploading ? "Carico…" : "＋ Carica una foto"}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={(e) => void upload(e.target.files?.[0])} />
      </label>
      {problem && <p role="alert" className="text-sm text-g-red">{problem}</p>}
      <p className="text-sm text-muted">Oppure scegli tra le foto delle case:</p>
      <div className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-6">
        {photos.map((url, n) => (
          <button key={url} type="button" aria-label={`Foto ${n + 1}`} onClick={() => choose(url)} className="relative aspect-square overflow-hidden rounded-lg bg-soft hover:opacity-80">
            <Pic src={url} alt="" sizes="160px" />
          </button>
        ))}
      </div>
    </div>
  );

  const tools: [string, () => void][] = [
    ["Titolo", () => edit((s) => ({ text: `## ${s || "Titolo del paragrafo"}`, select: s || "Titolo del paragrafo" }), true)],
    ["Elenco", () => edit((s) => ({ text: (s || "Prima voce").split(/\n+/).map((x) => `- ${x}`).join("\n"), select: s.includes("\n") ? "" : s || "Prima voce" }), true)],
    ["Grassetto", () => edit((s) => ({ text: `**${s || "testo"}**`, select: s || "testo" }), false)],
    ["Link", () => edit((s) => ({ text: `[${s || "testo del link"}](https://)`, select: "https://" }), false)],
    ["Foto", () => setChoosing(choosing === "text" ? null : "text")],
  ];

  return (
    <SaveForm
      action={async (f) => {
        const r = await savePost(post?.slug ?? null, f);
        if (r?.ok) setUnsaved(false);
        return r;
      }}
      button={post ? "Salva" : "Salva l'articolo"}
      className="space-y-4"
      buttonClass="sticky bottom-0 z-10 border-t border-line bg-soft py-3"
    >
      <div className="space-y-4" onChange={() => setUnsaved(true)}>
        <section className="card grid gap-4 p-4 sm:grid-cols-[240px_1fr]">
          <div className="space-y-2">
            <span className="label">Foto dell&apos;articolo</span>
            <input type="hidden" name="cover" value={cover} />
            <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-soft">{cover && <Pic src={cover} alt="" sizes="240px" />}</div>
            <button type="button" className="btn-ghost min-h-11 w-full" onClick={() => setChoosing(choosing === "cover" ? null : "cover")}>
              {choosing === "cover" ? "Chiudi le foto" : cover ? "Cambia foto" : "Scegli foto"}
            </button>
          </div>
          <div className="grid content-start gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="label">Per chi è l&apos;articolo</span>
              <select name="section" defaultValue={post?.section ?? ""} className="input min-h-11">
                <option value="">Per gli ospiti (Blog)</option>
                <option value="proprietari">Per i proprietari (Consigli)</option>
              </select>
            </label>
            <label>
              <span className="label">Città (case alla fine dell&apos;articolo)</span>
              <select name="comune" defaultValue={post?.comune ?? ""} className="input min-h-11">
                <option value="">Tutte</option>
                <option>Albisola Superiore</option>
                <option>Savona</option>
              </select>
            </label>
            <label>
              <span className="label">Data</span>
              <input type="date" name="published_on" required defaultValue={post?.published_on ?? today} className="input min-h-11" />
            </label>
            <label className="flex min-h-11 items-center gap-3 font-medium sm:col-span-2">
              <input type="checkbox" name="published" defaultChecked={post?.published} className="h-6 w-6" />
              Pubblicato: l&apos;articolo si vede sul sito
            </label>
          </div>
          {choosing === "cover" && <div className="sm:col-span-2">{picker}</div>}
        </section>

        <section className="card space-y-4 p-4">
          <div role="tablist" aria-label="Lingua" className="flex flex-wrap gap-2">
            {LANGS.map((l) => (
              <button key={l} type="button" role="tab" aria-selected={lang === l} onClick={() => setLang(l)} className={`btn min-h-11 border ${lang === l ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>
                {LANG_NAME[l]}{title[l].trim() && body[l].trim() ? " ✓" : ""}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted">Basta una lingua. L&apos;articolo compare solo nelle lingue con titolo e testo (✓).</p>
          {LANGS.map((l) => (
            <div key={l} hidden={l !== lang} className="space-y-4">
              <label className="block">
                <span className="label">Titolo: scrivilo come lo cercherebbe chi legge su Google</span>
                <input name={`title_${l}`} value={title[l]} maxLength={120} onChange={(e) => setTitle((t) => ({ ...t, [l]: e.target.value }))} className="input min-h-11 text-lg font-medium" />
              </label>
              <label className="block">
                <span className="label">Riassunto: una o due frasi, si vede anche su Google</span>
                <textarea name={`summary_${l}`} defaultValue={post?.summary[l]} maxLength={300} rows={2} className="input" />
              </label>
              <div>
                <div className="mb-2 flex flex-wrap gap-2">
                  {!preview && tools.map(([label, run]) => <button key={label} type="button" className="btn-ghost min-h-11 px-4" onClick={run}>{label}</button>)}
                  <button type="button" aria-pressed={preview} className="btn min-h-11 bg-tint text-brand sm:ml-auto" onClick={() => setPreview(!preview)}>{preview ? "Torna a scrivere" : "Anteprima"}</button>
                </div>
                {choosing === "text" && l === lang && !preview && <div className="mb-3">{picker}</div>}
                <textarea
                  id={`body_${l}`}
                  name={`body_${l}`}
                  aria-label="Testo"
                  value={body[l]}
                  onChange={(e) => setBody((b) => ({ ...b, [l]: e.target.value }))}
                  rows={18}
                  className={`input text-base leading-relaxed ${preview ? "hidden" : ""}`}
                  placeholder="Scrivi qui. Lascia una riga vuota per iniziare un nuovo paragrafo."
                />
                {preview && l === lang && (
                  <div className="mx-auto max-w-3xl rounded-xl border border-line p-4 md:p-6">
                    <h2 className="mb-4 text-3xl font-bold">{title[l]}</h2>
                    <PostBody body={body[l]} lang={l} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>
      </div>
    </SaveForm>
  );
}
