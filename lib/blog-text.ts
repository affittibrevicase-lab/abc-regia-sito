import type { Comune, I18nText, Lang } from "./types";

/** An article of the blog. One text per language; a language with no title or no text simply doesn't have the article. */
export type Post = {
  slug: string; // also the file name: never changes after the first save
  published: boolean;
  published_on: string; // YYYY-MM-DD
  updated_at: string; // ISO
  /** Town the article is about: its apartments are shown at the end. */
  comune: Comune | null;
  /** Missing = the guests' blog; "proprietari" = tips for owners, under /proprietari/consigli. */
  section?: "proprietari";
  cover: string | null;
  title: I18nText;
  summary: I18nText;
  body: I18nText;
};

/** Address of an article below /[lang]. */
export const postPath = (p: Pick<Post, "slug" | "section">) => (p.section === "proprietari" ? `/proprietari/consigli/${p.slug}` : `/blog/${p.slug}`);

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const hasLang = (p: Pick<Post, "title" | "body">, lang: Lang) => !!(p.title[lang]?.trim() && p.body[lang]?.trim());

const RU: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

/** "Cosa vedere a Savona?" → "cosa-vedere-a-savona" */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFC")
    .replace(/ё/g, "е")
    .replace(/[а-я]/g, (c) => RU[c] ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
}

export type Block =
  | { type: "h2" | "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "img"; url: string; caption: string };

/** The few signs the editor's buttons write: "## title", "- item", "![caption](photo)"; an empty line starts a new paragraph. */
export function parseBody(body: string): Block[] {
  const out: Block[] = [];
  let joined = false; // the previous line belongs to the same paragraph
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    const last = out[out.length - 1];
    const img = /^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/.exec(line);
    if (!line) {
      joined = false;
      continue;
    }
    if (img) out.push({ type: "img", caption: img[1], url: img[2] });
    else if (/^#{1,6}\s/.test(line)) out.push({ type: "h2", text: line.replace(/^#+\s+/, "") });
    else if (/^[-•*]\s/.test(line)) {
      const item = line.slice(1).trim();
      if (last?.type === "ul") last.items.push(item);
      else out.push({ type: "ul", items: [item] });
    } else if (joined && last?.type === "p") last.text += `\n${line}`;
    else out.push({ type: "p", text: line });
    joined = out[out.length - 1].type === "p";
  }
  return out;
}

export type Inline = { text: string; bold?: boolean; href?: string };

/** **bold** and [text](link). Only web, mail, phone and own-site links are kept as links. */
export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let from = 0;
  for (const m of text.matchAll(/\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^\s)]+)\)/g)) {
    if (m.index > from) out.push({ text: text.slice(from, m.index) });
    if (m[1]) out.push({ text: m[1], bold: true });
    else out.push(/^(https?:\/\/|mailto:|tel:|\/(?!\/))/.test(m[3]) ? { text: m[2], href: m[3] } : { text: m[2] });
    from = m.index + m[0].length;
  }
  if (from < text.length) out.push({ text: text.slice(from) });
  return out;
}
