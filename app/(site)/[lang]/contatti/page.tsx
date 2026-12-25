import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings } from "@/lib/data";
import { ContactButtons } from "@/components/site/ContactButtons";
import { copy } from "@/lib/copy";
import { FaqList } from "@/components/site/FaqList";
import { isLang, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/contatti">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: t(lang).contact_title, alternates: alternates(lang, "/contatti") };
}

export default async function Contact({ params }: PageProps<"/[lang]/contatti">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const c = copy(lang);
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-7 md:py-10">
      <h1 className="text-[2rem] leading-tight md:text-4xl">{d.contact_title}</h1>
      <p className="mt-3 text-lg">{d.contact_text}</p>
      <ContactButtons contacts={s} text={c.wa_hi} labels={{ write: c.write, call: c.call }} className="mt-6 sm:grid-cols-2" />
      <p className="mt-4">
        Email: <a href={`mailto:${s.contact_email}`} className="inline-flex min-h-11 items-center font-semibold break-all text-brand underline underline-offset-4">{s.contact_email}</a>
      </p>
      <h2 className="mt-12 text-2xl">{d.faq_title}</h2>
      <FaqList lang={lang} />
    </div>
  );
}
