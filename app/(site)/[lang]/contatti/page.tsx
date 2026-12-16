import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings } from "@/lib/data";
import { FAQ, isLang, t, tx } from "@/lib/i18n";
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
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">{d.contact_title}</h1>
      <p className="mt-3 text-lg text-muted">{d.contact_text}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <a href={`mailto:${s.contact_email}`} className="card p-5 hover:shadow-lg"><p className="text-sm text-muted">Email</p><p className="font-medium text-brand">{s.contact_email}</p></a>
        {s.whatsapp && <a href={`https://wa.me/${s.whatsapp.replace("+", "")}`} className="card p-5 hover:shadow-lg"><p className="text-sm text-muted">WhatsApp</p><p className="font-medium text-g-green">{s.whatsapp}</p></a>}
        {s.phone && <a href={`tel:${s.phone}`} className="card p-5 hover:shadow-lg"><p className="text-sm text-muted">Tel</p><p className="font-medium">{s.phone}</p></a>}
      </div>
      <h2 className="mt-12 text-2xl font-semibold">{d.faq_title}</h2>
      <div className="mt-4 divide-y divide-line">
        {FAQ.map((f) => (
          <div key={tx(f.q, "it")} className="py-4"><p className="font-medium">{tx(f.q, lang)}</p><p className="mt-1 text-muted">{tx(f.a, lang)}</p></div>
        ))}
      </div>
    </div>
  );
}
