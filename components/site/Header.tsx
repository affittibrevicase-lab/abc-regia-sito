import Link from "next/link";
import { telLink } from "./ContactButtons";
import { Icon } from "./Icon";
import { LangSwitch } from "./LangSwitch";
import { MobileMenu } from "./MobileMenu";
import { SiteLogo } from "./SiteLogo";
import { copy } from "@/lib/copy";
import { t } from "@/lib/i18n";
import type { SiteConfig } from "@/lib/site-config";
import type { Lang } from "@/lib/types";

export function Header({ lang, logo, phone, club, blog }: { lang: Lang; logo: SiteConfig["logo"]; phone: string | null; club: boolean; blog: boolean }) {
  const d = t(lang);
  const c = copy(lang);
  const links: [string, string][] = [
    [`/${lang}/appartamenti`, d.nav_apartments],
    [`/${lang}/affitti-lunghi`, d.nav_long],
    ...(club ? ([[`/${lang}/amici`, c.club]] as [string, string][]) : []),
    ...(blog ? ([[`/${lang}/blog`, c.blog]] as [string, string][]) : []),
    [`/${lang}/proprietari`, d.nav_owners],
    [`/${lang}/contatti`, d.nav_contact],
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 lg:h-20">
        <Link href={`/${lang}`} className="mr-auto">
          <SiteLogo logo={logo} className="h-13 lg:h-16" />
        </Link>
        <nav className="hidden items-center lg:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-soft hover:text-brand">
              {label}
            </Link>
          ))}
        </nav>
        {phone && (
          <a href={telLink(phone)} aria-label={`${c.call} ${phone}`} className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg font-semibold text-brand hover:bg-soft lg:px-3">
            <Icon name="phone" className="h-6 w-6" />
            <span className="hidden xl:inline">{phone}</span>
          </a>
        )}
        <LangSwitch lang={lang} />
        <MobileMenu links={links} label={c.menu} />
      </div>
    </header>
  );
}
