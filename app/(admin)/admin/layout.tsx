import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "../../globals.css";
import { SiteLogo } from "@/components/site/SiteLogo";
import { getSettings } from "@/lib/data";
import { hasSupabase } from "@/lib/supabase/env";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = { title: "Pannello · ABC Regia", robots: { index: false, follow: false } };

const NAV = [
  ["/admin", "Richieste"],
  ["/admin/proprietari", "Proprietari"],
  ["/admin/calendario", "Calendario"],
  ["/admin/case", "Case e prezzi"],
  ["/admin/vetrina", "Vetrina"],
  ["/admin/inverno", "Inverno"],
  ["/admin/blog", "Blog"],
  ["/admin/promo", "Codici sconto"],
  ["/admin/impostazioni", "Impostazioni"],
  ["/admin/accesso", "Accesso"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { site } = await getSettings();
  return (
    <html lang="it" className={inter.variable}>
      <body className="min-h-screen bg-soft font-sans antialiased">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
            <Link href="/admin"><SiteLogo logo={site.logo} className="h-12" /></Link>
            <span className="text-sm text-muted">pannello sito</span>
            <nav className="flex flex-wrap gap-1 text-sm lg:ml-auto">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="rounded-full px-3 py-1.5 hover:bg-soft">{label}</Link>
              ))}
              <Link href="/it" className="rounded-full px-3 py-1.5 text-brand hover:bg-soft" target="_blank">Vedi sito ↗</Link>
              <form method="post" action="/api/admin/logout"><button className="rounded-full px-3 py-1.5 text-muted hover:bg-soft">Esci</button></form>
            </nav>
          </div>
        </header>
        {!hasSupabase() && (
          <div className="bg-g-yellow/25 px-4 py-2 text-center text-sm">
            Modalità demo: dati di esempio, le modifiche non vengono salvate. Collega Supabase (file .env) per usare il pannello.
          </div>
        )}
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
