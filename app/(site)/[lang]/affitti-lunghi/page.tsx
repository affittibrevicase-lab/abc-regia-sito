import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { LongStayForm } from "@/components/site/LongStayForm";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/affitti-lunghi">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: t(lang).long_title, description: t(lang).long_text, alternates: alternates(lang, "/affitti-lunghi") };
}

export default async function LongStay({ params }: PageProps<"/[lang]/affitti-lunghi">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">{d.long_title}</h1>
      <p className="mt-3 text-lg text-muted">{d.long_text}</p>
      <div className="mt-8"><LongStayForm lang={lang} d={d} /></div>
    </div>
  );
}
