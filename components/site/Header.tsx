import Link from "next/link";
import { LangSwitch } from "./LangSwitch";
import { SiteLogo } from "./SiteLogo";
import { copy } from "@/lib/copy";
import { t } from "@/lib/i18n";
import type { SiteConfig } from "@/lib/site-config";
import type { Lang } from "@/lib/types";

export function Header({ lang, logo, club }: { lang: Lang; logo: SiteConfig["logo"]; club: boolean }) {
  const d = t(lang);
  const links = [
    [`/${lang}/appartamenti`, d.nav_apartments],
    [`/${lang}/luoghi/albisola-superiore`, "Albisola"],
    [`/${lang}/luoghi/savona`, "Savona"],
    [`/${lang}/affitti-lunghi`, d.nav_long],
    ...(club ? [[`/${lang}/amici`, copy(lang).club]] : []),
    [`/${lang}/proprietari`, d.nav_owners],
    [`/${lang}/contatti`, d.nav_contact],
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-1.5">
        <Link href={`/${lang}`}>
          <SiteLogo logo={logo} className="h-14 lg:h-17" />
        </Link>
        <nav className="ml-4 hidden gap-1 lg:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-1.5 text-sm text-muted hover:bg-soft hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <LangSwitch lang={lang} />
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
