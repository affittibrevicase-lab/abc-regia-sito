import type { Lang, SiteSettings } from "./types";

/** Privacy notice for the owner part (GDPR art. 13). It must describe what the owner pages really do: update it before adding analytics, emails or advertising tools. */
export function ownersPrivacy(lang: Lang, s: SiteSettings): [string, string][] {
  const who = [s.company_name, s.company_vat && `P.IVA ${s.company_vat}`, s.contact_email, s.phone].filter(Boolean).join(", ");
  if (lang === "ru")
    return [
      ["Кто отвечает за данные", `${who}.`],
      ["Какие данные и зачем", "Имя, телефон, email, если вы его указали, город, описание квартиры, выбранная услуга и результат калькулятора, если вы перешли из него к форме. Они нужны, чтобы ответить вам и подготовить предложение. Основание: действия по вашей просьбе до договора (ст. 6.1.b GDPR). Без имени и телефона мы не сможем ответить, остальное по желанию."],
      ["Технические данные", "Сервер получает ваш IP-адрес и адрес страницы, чтобы показать её и защитить сайт. Основание: законный интерес (ст. 6.1.f GDPR)."],
      ["Кто получает данные", "Наши технические поставщики: Supabase (база данных в Европейском союзе) и Hetzner (сервер сайта, Финляндия). Мы не продаём данные, не передаём их для рекламы и не рассылаем рекламу."],
      ["WhatsApp", "Кнопка открывает WhatsApp, сервис WhatsApp Ireland Ltd (Meta), который обрабатывает данные по своим правилам, в том числе за пределами ЕС. Вместо него можно позвонить, написать на почту или заполнить форму."],
      ["Сколько храним", "Заявки, которые не стали договором, храним не дольше 24 месяцев. Договоры и налоговые документы до 10 лет, как требует закон."],
      ["Ваши права", `Вы можете запросить доступ, исправление, удаление, ограничение или перенос данных и возразить против их использования: ${s.contact_email}. Жалобу можно подать в Garante per la protezione dei dati personali (garanteprivacy.it).`],
      ["Cookie", "На страницах для владельцев нет cookie для статистики и рекламы, поэтому нет и баннера."],
    ];
  if (lang === "en")
    return [
      ["Who is responsible for your data", `${who}.`],
      ["What data and why", "Name, phone, email if you give it, town, description of the home, the service you chose and the calculator's result if you went on from it to the form. We use them to reply and prepare a proposal. Legal basis: steps taken at your request before a contract (art. 6.1.b GDPR). Without a name and phone we can't reply; the rest is optional."],
      ["Technical data", "Our server receives your IP address and the page requested, to deliver the page and keep the site secure. Legal basis: legitimate interest (art. 6.1.f GDPR)."],
      ["Who receives the data", "Our technical suppliers: Supabase (database in the European Union) and Hetzner (website server, Finland). We don't sell data, pass it on for marketing or send advertising."],
      ["WhatsApp", "The button opens WhatsApp, a service of WhatsApp Ireland Ltd (Meta), which processes data under its own policy, also outside the EU. You can call, email or use the form instead."],
      ["How long we keep it", "Requests that don't become a contract: at most 24 months. Contracts and tax documents: up to 10 years, as the law requires."],
      ["Your rights", `You can ask for access, correction, deletion, restriction or portability of your data and object to its use: ${s.contact_email}. You can complain to the Italian authority, Garante per la protezione dei dati personali (garanteprivacy.it).`],
      ["Cookies", "The pages for owners use no statistics or advertising cookies, so there is no banner."],
    ];
  return [
    ["Titolare del trattamento", `${who}.`],
    ["Quali dati e perché", "Nome, telefono, email se la indichi, comune, descrizione della casa, servizio scelto e risultato del calcolo, se da lì passi al modulo. Servono per risponderti e preparare una proposta. Base giuridica: misure precontrattuali su tua richiesta (art. 6.1.b GDPR). Senza nome e telefono non possiamo rispondere; il resto è facoltativo."],
    ["Dati tecnici", "Il server riceve l'indirizzo IP e la pagina richiesta, per mostrarla e proteggere il sito. Base giuridica: legittimo interesse (art. 6.1.f GDPR)."],
    ["A chi li comunichiamo", "Ai fornitori tecnici: Supabase (database nell'Unione Europea) e Hetzner (server del sito, Finlandia). Non vendiamo i dati, non li cediamo per marketing e non inviamo pubblicità."],
    ["WhatsApp", "Il pulsante apre WhatsApp, servizio di WhatsApp Ireland Ltd (Meta), che tratta i dati secondo le proprie regole, anche fuori dall'UE. In alternativa puoi chiamare, scrivere un'email o usare il modulo."],
    ["Per quanto tempo", "Richieste che non diventano un contratto: al massimo 24 mesi. Contratti e documenti fiscali: fino a 10 anni, come richiede la legge."],
    ["I tuoi diritti", `Puoi chiedere accesso, rettifica, cancellazione, limitazione o portabilità dei dati e opporti al loro uso: ${s.contact_email}. Puoi fare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).`],
    ["Cookie", "Le pagine per i proprietari non usano cookie statistici o pubblicitari, quindi non c'è un banner."],
  ];
}
