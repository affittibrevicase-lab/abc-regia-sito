import { notFound } from "next/navigation";
import { getSettings } from "@/lib/data";
import { isLang, t } from "@/lib/i18n";

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-7 md:py-10 leading-relaxed">
      <h1 className="text-[2rem] leading-tight md:text-4xl">{t(lang).privacy_title}</h1>
      <p>
        Titolare del trattamento: {s.company_name}
        {s.company_vat ? `, P.IVA ${s.company_vat}` : ""}, email {s.contact_email}.
      </p>
      <p>
        Dati trattati: nome, email, telefono, date del soggiorno, numero di ospiti e messaggi che invii con i moduli del sito. Finalità:
        rispondere alla tua richiesta, preparare l&apos;offerta e, se prenoti, gestire il soggiorno e gli obblighi di legge (comunicazione
        alla Questura tramite Alloggiati Web, imposta di soggiorno). Base giuridica: misure precontrattuali e obblighi di legge (art. 6.1
        b, c GDPR).
      </p>
      <p>
        Conservazione: le richieste non concluse sono cancellate dopo 24 mesi; i dati delle prenotazioni sono conservati per i tempi
        previsti dalla legge. I dati sono ospitati nell&apos;Unione Europea (Supabase, Francoforte) e non sono venduti né ceduti a terzi
        per marketing.
      </p>
      <p>
        Puoi chiedere accesso, rettifica, cancellazione, limitazione od opposizione scrivendo a {s.contact_email}, e proporre reclamo al
        Garante per la protezione dei dati personali.
      </p>
      <p>Cookie: il sito usa solo cookie tecnici necessari al funzionamento; la mappa è fornita da Google Maps.</p>
      <p className="text-sm text-muted">Versione v1 · 2026-12 (bozza da verificare).</p>
    </div>
  );
}
