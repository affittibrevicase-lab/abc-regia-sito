import { ContactButtons } from "@/components/site/ContactButtons";
import { Icon, type IconName } from "@/components/site/Icon";
import { ownersCopy } from "@/lib/owners-copy";
import type { OwnerService } from "@/lib/owners";
import type { Lang, SiteSettings } from "@/lib/types";
import { LeadForm } from "./LeadForm";

export const H2 = "text-[1.7rem] leading-tight md:text-4xl";
/** Every section starts below the sticky header when a menu link jumps to it. */
export const SECTION = "mx-auto max-w-6xl scroll-mt-20 px-4 pt-14 md:pt-20";

export function IconCards({ items, className = "lg:grid-cols-3" }: { items: [string, string, string][]; className?: string }) {
  return (
    <div className={`mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 ${className}`}>
      {items.map(([icon, title, text]) => (
        <div key={title} className="flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tint text-brand"><Icon name={icon as IconName} className="h-6 w-6" /></span>
          <div>
            <h3 className="text-lg leading-snug">{title}</h3>
            <p className="mt-1 text-muted">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Steps({ items }: { items: [string, string][] }) {
  return (
    <ol className={`mt-6 grid gap-6 sm:grid-cols-2 ${items.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
      {items.map(([title, text], i) => (
        <li key={title} className="flex gap-4 lg:block">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">{i + 1}</span>
          <div>
            <h3 className="text-lg leading-snug lg:mt-3">{title}</h3>
            <p className="mt-1 text-muted">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-3 divide-y divide-line">
      {items.map(([q, a]) => (
        <details key={q} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
            {q}
            <Icon name="down" className="h-6 w-6 text-brand group-open:rotate-180" />
          </summary>
          <p className="max-w-[70ch] pb-4 text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}

export const faqJsonLd = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

/** The last section of both pages: call, WhatsApp or the form. */
export function ContactSection({ lang, settings, service, text }: { lang: Lang; settings: SiteSettings; service: OwnerService; text: string }) {
  const c = ownersCopy(lang);
  return (
    <section id="contatti" className="mt-14 scroll-mt-16 bg-tint md:mt-20 lg:scroll-mt-20">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:py-16 lg:grid-cols-[2fr_3fr] lg:gap-12">
        <div>
          <h2 className={H2}>{c.form_title}</h2>
          <p className="mt-3 text-muted md:text-lg">{c.form_sub}</p>
          <ContactButtons contacts={settings} text={text} labels={c} className="mt-6 max-w-md" />
        </div>
        <LeadForm lang={lang} c={c} service={service} />
      </div>
    </section>
  );
}
