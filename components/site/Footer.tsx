import Link from "next/link";
import { SiteLogo } from "./SiteLogo";
import { t } from "@/lib/i18n";
import type { Lang, SiteSettings } from "@/lib/types";

export function Footer({ lang, settings }: { lang: Lang; settings: SiteSettings }) {
  const d = t(lang);
  return (
    <footer className="mt-20 border-t border-line bg-soft">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <SiteLogo logo={settings.site.logo} className="h-28" />
          <p className="mt-2 text-sm text-muted">Savona · Albisola Superiore · Liguria</p>
        </div>
        <div className="text-sm">
          <p className="font-medium">{d.contact_title}</p>
          <p className="mt-1 text-muted">
            <a href={`mailto:${settings.contact_email}`} className="hover:text-brand">{settings.contact_email}</a>
          </p>
          {settings.phone && <p className="text-muted">{settings.phone}</p>}
          {settings.whatsapp && (
            <a className="text-g-green" href={`https://wa.me/${settings.whatsapp.replace("+", "")}`}>WhatsApp</a>
          )}
        </div>
        <div className="flex flex-col gap-1 text-sm text-muted">
          <Link href={`/${lang}/appartamenti`} className="hover:text-brand">{d.nav_apartments}</Link>
          <Link href={`/${lang}/proprietari`} className="hover:text-brand">{d.nav_owners}</Link>
          <Link href={`/${lang}/privacy`} className="hover:text-brand">{d.privacy_title}</Link>
        </div>
      </div>
      <p className="pb-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} {settings.company_name}
        {settings.company_vat ? ` · P.IVA ${settings.company_vat}` : ""} · {d.footer_rights}
      </p>
    </footer>
  );
}
