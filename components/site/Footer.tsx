import Link from "next/link";
import { telLink, waLink } from "./ContactButtons";
import { SiteLogo } from "./SiteLogo";
import { copy } from "@/lib/copy";
import { t } from "@/lib/i18n";
import type { Lang, SiteSettings } from "@/lib/types";

export function Footer({ lang, settings, blog }: { lang: Lang; settings: SiteSettings; blog: boolean }) {
  const d = t(lang);
  const link = "flex min-h-11 items-center hover:underline";
  return (
    <footer className="mt-16 bg-brand pb-16 text-white lg:pb-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <div className="w-fit rounded-xl bg-white px-4 py-2">
            <SiteLogo logo={settings.site.logo} className="h-20" />
          </div>
          <p className="mt-3">Savona, Albisola Superiore, Liguria</p>
        </div>
        <div>
          <p className="text-lg font-bold">{d.contact_title}</p>
          <a href={`mailto:${settings.contact_email}`} className={link}>{settings.contact_email}</a>
          {settings.phone && <a href={telLink(settings.phone)} className={link}>{settings.phone}</a>}
          {settings.whatsapp && <a href={waLink(settings.whatsapp, copy(lang).wa_hi)} className={link}>WhatsApp</a>}
        </div>
        <div>
          <Link href={`/${lang}/appartamenti`} className={link}>{d.nav_apartments}</Link>
          <Link href={`/${lang}/affitti-lunghi`} className={link}>{d.nav_long}</Link>
          {blog && <Link href={`/${lang}/blog`} className={link}>{copy(lang).blog}</Link>}
          <Link href={`/${lang}/proprietari`} className={link}>{d.nav_owners}</Link>
          <Link href={`/${lang}/privacy`} className={link}>{d.privacy_title}</Link>
        </div>
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-8 text-sm">
        © {new Date().getFullYear()} {settings.company_name}
        {settings.company_vat ? `, P.IVA ${settings.company_vat}` : ""}. {d.footer_rights}
      </p>
    </footer>
  );
}
