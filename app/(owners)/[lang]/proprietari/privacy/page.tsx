import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings } from "@/lib/data";
import { isLang } from "@/lib/i18n";
import { ownersPrivacy } from "@/lib/owners-privacy";
import { alternates } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/proprietari/privacy">): Promise<Metadata> {
  const { lang } = await params;
  return { title: "Privacy", alternates: alternates(lang, "/proprietari/privacy") };
}

export default async function OwnersPrivacy({ params }: PageProps<"/[lang]/proprietari/privacy">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-7 leading-relaxed md:py-10">
      <h1 className="text-[2rem] leading-tight md:text-4xl">Privacy</h1>
      {ownersPrivacy(lang, await getSettings()).map(([title, text]) => (
        <section key={title} className="mt-6">
          <h2 className="text-xl">{title}</h2>
          <p className="mt-1">{text}</p>
        </section>
      ))}
    </div>
  );
}
