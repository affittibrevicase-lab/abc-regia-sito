import type { Metadata } from "next";
import { Golos_Text } from "next/font/google";
import { notFound } from "next/navigation";
import "../../globals.css";
import { waLink } from "@/components/site/ContactButtons";
import { Header } from "@/components/site/Header";
import { BottomNav } from "@/components/site/BottomNav";
import { Footer } from "@/components/site/Footer";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { LANGS, isLang, t } from "@/lib/i18n";
import { getPostsIn } from "@/lib/blog";
import { copy } from "@/lib/copy";
import { getClub } from "@/lib/club";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const revalidate = 600;

const golos = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-golos" });

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const d = t(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `ABC Regia · ${d.hero_title}`, template: "%s · ABC Regia" },
    description: d.hero_sub,
    openGraph: { siteName: "ABC Regia", locale: lang, type: "website" },
  };
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const c = copy(lang);
  const [settings, club, posts] = await Promise.all([getSettings(), getClub(), getPostsIn(lang)]);
  return (
    <html lang={lang} className={golos.variable}>
      <body className="site flex min-h-screen flex-col font-sans antialiased">
        <Header lang={lang} phone={settings.phone} logo={settings.site.logo} club={!!club} blog={posts.length > 0} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang} settings={settings} blog={posts.length > 0} />
        <BottomNav
          label={c.menu}
          items={[
            { href: `/${lang}`, text: c.tab_home, icon: "home" },
            { href: `/${lang}/appartamenti`, text: d.nav_apartments, icon: "bed" },
            { href: `/${lang}/affitti-lunghi`, text: c.tab_month, icon: "calendar" },
            settings.whatsapp
              ? { href: waLink(settings.whatsapp, c.wa_hi), text: "WhatsApp", icon: "whatsapp" }
              : { href: `/${lang}/contatti`, text: d.nav_contact, icon: "chat" },
          ]}
        />
        <WhatsAppButton number={settings.whatsapp} text={c.wa_hi} />
      </body>
    </html>
  );
}
