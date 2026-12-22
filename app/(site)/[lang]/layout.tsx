import type { Metadata } from "next";
import { Forum, Golos_Text, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "../../globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { LANGS, isLang, t } from "@/lib/i18n";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const revalidate = 600;

const golos = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-golos" });
const forum = Forum({ weight: "400", subsets: ["latin", "cyrillic"], variable: "--font-forum" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" }); // the logo only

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
  const settings = await getSettings();
  return (
    <html lang={lang} className={`${golos.variable} ${forum.variable} ${inter.variable}`}>
      <body className="site flex min-h-screen flex-col font-sans antialiased">
        <Header lang={lang} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang} settings={settings} />
        <WhatsAppButton number={settings.whatsapp} text="Ciao! Vorrei informazioni su un appartamento." />
      </body>
    </html>
  );
}
