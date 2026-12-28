import { Pic } from "@/components/Pic";
import { parseBody, parseInline } from "@/lib/blog-text";
import type { Lang } from "@/lib/types";

/** The text of an article. Links that start with "/" lead to this site in the reader's language. */
export function PostBody({ body, lang, direct }: { body: string; lang: Lang; direct?: boolean }) {
  const inline = (text: string) =>
    parseInline(text).map((x, i) =>
      x.href ? (
        <a
          key={i}
          href={x.href.startsWith("/") ? `/${lang}${x.href}` : x.href}
          {...(x.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
          className="font-medium text-brand underline underline-offset-4 hover:text-brand-dark"
        >
          {x.text}
        </a>
      ) : x.bold ? (
        <strong key={i}>{x.text}</strong>
      ) : (
        x.text
      ),
    );
  return (
    <div className="space-y-5 text-[17px] leading-relaxed md:text-lg md:leading-relaxed">
      {parseBody(body).map((b, i) => {
        if (b.type === "h2") return <h2 key={i} className="pt-5 text-[1.5rem] leading-tight font-bold md:text-3xl">{inline(b.text)}</h2>;
        if (b.type === "ul")
          return (
            <ul key={i} className="list-disc space-y-2 pl-6 marker:text-brand">
              {b.items.map((t, k) => <li key={k}>{inline(t)}</li>)}
            </ul>
          );
        if (b.type === "img")
          return (
            <figure key={i}>
              <span className="relative block aspect-[3/2] overflow-hidden rounded-2xl bg-tint">
                <Pic direct={direct} src={b.url} alt={b.caption} sizes="(min-width: 768px) 736px, 65vw" />
              </span>
              {b.caption && <figcaption className="mt-2 text-[15px] text-muted">{b.caption}</figcaption>}
            </figure>
          );
        return <p key={i} className="whitespace-pre-line">{inline(b.text)}</p>;
      })}
    </div>
  );
}
