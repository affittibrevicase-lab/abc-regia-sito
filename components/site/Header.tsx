import Link from "next/link";
import { Logo } from "../Logo";
import { LANGS, LANG_LABEL, t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function Header({ lang }: { lang: Lang }) {
  const d = t(lang);
  const links = [
    [`/${lang}/appartamenti`, d.nav_apartments],
    [`/${lang}/luoghi/albisola-superiore`, "Albisola"],
    [`/${lang}/luoghi/savona`, "Savona"],
    [`/${lang}/affitti-lunghi`, d.nav_long],
    [`/${lang}/proprietari`, d.nav_owners],
    [`/${lang}/contatti`, d.nav_contact],
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href={`/${lang}`} aria-label="ABC Regia">
          <Logo />
        </Link>
        <nav className="ml-4 hidden gap-1 lg:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-1.5 text-sm text-muted hover:bg-soft hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 text-sm">
          {LANGS.map((l) => (
            <Link
              key={l}
              href={`/${l}`}
              hrefLang={l}
              className={`rounded-full px-2.5 py-1 ${l === lang ? "bg-brand text-white" : "text-muted hover:bg-soft"}`}
            >
              {LANG_LABEL[l]}
            </Link>
          ))}
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="chip shrink-0 text-muted">
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
