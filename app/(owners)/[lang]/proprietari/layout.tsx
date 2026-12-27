import type { Metadata } from "next";
import { Golos_Text } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../../../globals.css";
import { BottomNav } from "@/components/site/BottomNav";
import { telLink, waLink } from "@/components/site/ContactButtons";
import { Icon } from "@/components/site/Icon";
import { LangSwitch } from "@/components/site/LangSwitch";
import { MobileMenu } from "@/components/site/MobileMenu";
import { SiteLogo } from "@/components/site/SiteLogo";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { getSettings } from "@/lib/data";
import { LANGS, isLang } from "@/lib/i18n";
import { ownersUrl } from "@/lib/owners";
import { ownersCopy } from "@/lib/owners-copy";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

const golos = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-golos" });

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]/proprietari">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = ownersCopy(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${c.brand_title} · ABC Regia`, template: "%s · ABC Regia" },
    description: c.sub,
    openGraph: { siteName: "ABC Regia", locale: lang, type: "website", images: ["/owners/og.jpg"] },
  };
}

/** The part of the site for owners. It has its own menu without links to the guest pages, which may still be closed with a password. */
export default async function OwnersLayout({ children, params }: LayoutProps<"/[lang]/proprietari">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = ownersCopy(lang);
  const s = await getSettings();
  const home = ownersUrl(lang);
  const links: [string, string][] = [
    [`${home}#servizi`, c.nav_services],
    [`${home}#calcolo`, c.nav_calc],
    [`${home}#costi`, c.nav_fee],
    [`${home}/home-staging`, c.nav_staging],
    [`${home}/consigli`, c.nav_tips],
    [`${home}#contatti`, c.nav_contact],
  ];
  const foot = "flex min-h-11 items-center hover:underline";
  return (
    <html lang={lang} className={`${golos.variable} motion-safe:scroll-smooth`}>
      <body className="site flex min-h-screen flex-col font-sans antialiased">
        <header className="sticky top-0 z-40 border-b border-line bg-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 lg:h-20">
            <Link href={home} className="mr-auto" aria-label={c.nav_home}>
              <SiteLogo logo={s.site.logo} className="h-13 lg:h-16" />
            </Link>
            <nav className="hidden items-center lg:flex">
              {links.map(([href, label]) => (
                <Link key={href} href={href} className="rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-soft hover:text-brand">{label}</Link>
              ))}
            </nav>
            {s.phone && (
              <a href={telLink(s.phone)} aria-label={`${c.call} ${s.phone}`} className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-brand hover:bg-soft">
                <Icon name="phone" className="h-6 w-6" />
              </a>
            )}
            <LangSwitch lang={lang} />
            <MobileMenu links={links} label={c.menu} />
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="bg-brand pb-16 text-white lg:pb-0">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
            <div>
              <div className="w-fit rounded-xl bg-white px-4 py-2"><SiteLogo logo={s.site.logo} className="h-20" /></div>
              <p className="mt-3">{c.role}</p>
            </div>
            <div>
              <p className="text-lg font-bold">{c.nav_contact}</p>
              <a href={`mailto:${s.contact_email}`} className={foot}>{s.contact_email}</a>
              {s.phone && <a href={telLink(s.phone)} className={foot}>{s.phone}</a>}
              {s.whatsapp && <a href={waLink(s.whatsapp, c.wa_hi)} className={foot}>WhatsApp</a>}
            </div>
            <div>
              <Link href={home} className={foot}>{c.back_home}</Link>
              <Link href={`${home}/home-staging`} className={foot}>{c.nav_staging}</Link>
              <Link href={`${home}/consigli`} className={foot}>{c.nav_tips}</Link>
              <Link href={`${home}/privacy`} className={foot}>{c.privacy}</Link>
            </div>
          </div>
          <p className="mx-auto max-w-6xl px-4 pb-8 text-sm">
            © {new Date().getFullYear()} {s.company_name}
            {s.company_vat ? `, P.IVA ${s.company_vat}` : ""}
          </p>
        </footer>
        <BottomNav
          label={c.menu}
          items={[
            { href: home, text: c.nav_home, icon: "home" },
            { href: `${home}#calcolo`, text: c.nav_calc, icon: "card" },
            { href: `${home}/home-staging`, text: c.nav_staging, icon: "photos" },
            s.whatsapp ? { href: waLink(s.whatsapp, c.wa_hi), text: "WhatsApp", icon: "whatsapp" } : { href: `${home}#contatti`, text: c.nav_contact, icon: "chat" },
          ]}
        />
        <WhatsAppButton number={s.whatsapp} text={c.wa_hi} />
      </body>
    </html>
  );
}
