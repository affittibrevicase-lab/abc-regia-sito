"use client";
import { usePathname } from "next/navigation";
import { LANGS, LANG_LABEL } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/** Keeps the guest on the same page (and the same dates) when the language changes. */
export function LangSwitch({ lang }: { lang: Lang }) {
  const rest = usePathname().replace(/^\/[a-z]{2}(?=\/|$)/, "");
  return (
    <div className="ml-auto flex items-center gap-1 text-sm">
      {LANGS.map((l) => (
        // A plain link: the whole document changes language, and the click can carry the current query.
        <a
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          onClick={(e) => {
            e.currentTarget.href = `/${l}${rest}${window.location.search}`;
          }}
          className={`flex min-h-9 items-center px-2.5 ${l === lang ? "bg-brand text-white" : "text-muted hover:bg-soft"}`}
        >
          {LANG_LABEL[l]}
        </a>
      ))}
    </div>
  );
}
