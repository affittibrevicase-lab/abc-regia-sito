import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings } from "@/lib/data";
import { isLang, t } from "@/lib/i18n";
import { PRIVACY_VERSION, privacySections } from "@/lib/privacy";
import { alternates } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).privacy_title, alternates: alternates(lang, "/privacy") } : {};
}

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-3xl space-y-7 px-4 py-7 leading-relaxed md:py-10">
      <h1 className="text-[2rem] leading-tight md:text-4xl">{t(lang).privacy_title}</h1>
      {privacySections(lang, settings).map(({ h, p }) => (
        <section key={h} className="space-y-3">
          <h2 className="text-xl">{h}</h2>
          {p.map((text) => <p key={text}>{text}</p>)}
        </section>
      ))}
      <p className="text-sm text-muted">{PRIVACY_VERSION.split("-").reverse().join(".")}</p>
    </div>
  );
}
