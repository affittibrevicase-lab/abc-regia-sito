import type { Lang, SiteSettings } from "./types";

/**
 * Privacy notice (GDPR art. 13). It must describe what the site really does: when a service that receives guests' data is
 * switched on (Resend for emails, Telegram for notifications, analytics, online payment), add it here first.
 */
export const PRIVACY_VERSION = "2026-12-26";

type Section = { h: string; p: string[] };

/** "Name (ABC Regia), address, P.IVA 123" from what is filled in under /admin/impostazioni. */
export function legalIdentity(s: SiteSettings): string {
  const { legal_name, legal_address } = s.site;
  return [legal_name ? `${legal_name} (${s.company_name})` : s.company_name, legal_address, s.company_vat && `P.IVA ${s.company_vat}`].filter(Boolean).join(", ");
}

export function privacySections(lang: Lang, s: SiteSettings): Section[] {
  const who = legalIdentity(s);
  const mail = s.contact_email;
  const phone = s.phone ? `, ${s.phone}` : "";
  if (lang === "en")
    return [
      { h: "Who is responsible for your data", p: [`Data controller: ${who}. Contact: ${mail}${phone}.`] },
      {
        h: "What data we use and why",
        p: [
          "Requests from guests: name, email, phone, dates, number of guests, message, language, promo code, how you found us and, if you write it, the name of the person who recommended us. We use them to answer you, check availability and prepare the stay. Legal basis: steps taken at your request before a contract, and the contract itself (art. 6.1.b GDPR).",
          "Requests from owners: name, contact details, area or address of the home, estimate shown by the calculator. We use them to answer and prepare a valuation. Same legal basis.",
          "If you stay with us: the identity details of guests, which the law requires to be sent to the police (Alloggiati Web, art. 109 TULPS), and the data for the tourist tax and tax records. Legal basis: legal obligation (art. 6.1.c GDPR).",
          "Technical data: like every website, our server receives your IP address and the page requested, to deliver the page and keep the site secure. Legal basis: legitimate interest (art. 6.1.f GDPR).",
          "Fields marked optional can be left empty. Without the others we cannot answer the request. We make no automated decisions and send no advertising.",
        ],
      },
      {
        h: "Who receives the data",
        p: [
          "The owner of the home you ask about, when needed for the booking and the contract; the public authorities named above; our accountant, for tax duties.",
          "Our technical suppliers, acting on our behalf: Supabase (database, servers in the European Union) and Hetzner (website server, Finland).",
          "We do not sell data or pass it on for marketing.",
        ],
      },
      {
        h: "WhatsApp and phone",
        p: ["If you tap the WhatsApp button you leave this site and write to us through WhatsApp, a service of WhatsApp Ireland Ltd (Meta), which processes data under its own policy, also outside the European Union. You can use the form, email or phone instead."],
      },
      {
        h: "How long we keep it",
        p: ["Requests that do not become a booking: at most 24 months. Booking, contract and tax documents: up to 10 years, as the law requires. Guest identity details are sent to the police and are not kept longer than needed for that."],
      },
      {
        h: "Your rights",
        p: [`You can ask for access, correction, deletion, restriction or portability of your data and object to its use by writing to ${mail}. You can also complain to the Italian data protection authority (Garante per la protezione dei dati personali, garanteprivacy.it).`],
      },
      {
        h: "Cookies",
        p: [
          "This site uses no statistics, advertising or profiling cookies, so there is no cookie banner. The only cookie of ours is a technical one, for the manager's sign-in to the admin area.",
          "The Google map loads only if you press “Show the map”. From that moment Google Ireland Ltd receives your IP address and may set its own cookies, under its own policy (policies.google.com/privacy).",
        ],
      },
    ];
  if (lang === "ru")
    return [
      { h: "Кто отвечает за ваши данные", p: [`Оператор данных: ${who}. Связь: ${mail}${phone}.`] },
      {
        h: "Какие данные и зачем",
        p: [
          "Заявки гостей: имя, email, телефон, даты, число гостей, сообщение, язык, промокод, откуда вы о нас узнали и, если вы его указали, имя того, кто нас посоветовал. Они нужны, чтобы ответить вам, проверить даты и подготовить проживание. Основание: действия по вашей просьбе до договора и сам договор (ст. 6.1.b GDPR).",
          "Заявки владельцев: имя, контакты, район или адрес квартиры, оценка из калькулятора. Они нужны, чтобы ответить и подготовить оценку. Основание то же.",
          "Если вы живёте у нас: данные документов гостей, которые по закону передаются в полицию (Alloggiati Web, ст. 109 TULPS), и данные для туристического налога и налогового учёта. Основание: обязанность по закону (ст. 6.1.c GDPR).",
          "Технические данные: как у любого сайта, наш сервер получает ваш IP-адрес и адрес страницы, чтобы показать её и защитить сайт. Основание: законный интерес (ст. 6.1.f GDPR).",
          "Необязательные поля можно не заполнять. Без остальных мы не сможем ответить на заявку. Автоматических решений мы не принимаем и рекламу не рассылаем.",
        ],
      },
      {
        h: "Кто получает данные",
        p: [
          "Владелец квартиры, о которой вы спрашиваете, если это нужно для брони и договора; названные выше органы власти; наш бухгалтер для налогов.",
          "Наши технические поставщики, которые работают по нашему поручению: Supabase (база данных, серверы в Европейском союзе) и Hetzner (сервер сайта, Финляндия).",
          "Мы не продаём данные и не передаём их для рекламы.",
        ],
      },
      {
        h: "WhatsApp и телефон",
        p: ["Кнопка WhatsApp открывает WhatsApp, сервис компании WhatsApp Ireland Ltd (Meta). Он обрабатывает данные по своим правилам, в том числе за пределами Европейского союза. Вместо него можно выбрать форму, email или телефон."],
      },
      {
        h: "Сколько храним",
        p: ["Заявки, которые не стали бронью: не дольше 24 месяцев. Документы по броням, договорам и налогам: до 10 лет, как требует закон. Данные документов гостей передаются в полицию и не хранятся дольше, чем для этого нужно."],
      },
      {
        h: "Ваши права",
        p: [`Вы можете запросить доступ к своим данным, их исправление, удаление, ограничение или перенос, а также возразить против их использования: напишите на ${mail}. Можно подать жалобу в итальянский орган по защите данных (Garante per la protezione dei dati personali, garanteprivacy.it).`],
      },
      {
        h: "Cookie",
        p: [
          "На сайте нет cookie для статистики, рекламы и профилирования, поэтому нет и баннера. Единственный наш cookie технический: он нужен для входа управляющего в админку.",
          "Карта Google загружается, только если вы нажмёте «Показать карту». С этого момента Google Ireland Ltd получает ваш IP-адрес и может поставить свои cookie по своим правилам (policies.google.com/privacy).",
        ],
      },
    ];
  return [
    { h: "Titolare del trattamento", p: [`${who}. Contatti: ${mail}${phone}.`] },
    {
      h: "Quali dati trattiamo e perché",
      p: [
        "Richieste degli ospiti: nome, email, telefono, date, numero di ospiti, messaggio, lingua, codice sconto, come ci hai conosciuto e, se lo scrivi, il nome di chi ti ha consigliato. Servono per risponderti, verificare la disponibilità e preparare il soggiorno. Base giuridica: misure precontrattuali su tua richiesta ed esecuzione del contratto (art. 6.1.b GDPR).",
        "Richieste dei proprietari: nome, contatti, zona o indirizzo della casa, stima mostrata dal calcolatore. Servono per rispondere e preparare la valutazione. Stessa base giuridica.",
        "Se soggiorni da noi: i dati dei documenti degli ospiti, da comunicare per legge alla Questura (Alloggiati Web, art. 109 TULPS), e i dati per l'imposta di soggiorno e gli obblighi fiscali. Base giuridica: obbligo di legge (art. 6.1.c GDPR).",
        "Dati tecnici: come ogni sito, il nostro server riceve l'indirizzo IP e la pagina richiesta, per mostrarla e proteggere il sito. Base giuridica: legittimo interesse (art. 6.1.f GDPR).",
        "I campi facoltativi si possono lasciare vuoti. Senza gli altri non possiamo rispondere alla richiesta. Non prendiamo decisioni automatizzate e non inviamo pubblicità.",
      ],
    },
    {
      h: "A chi comunichiamo i dati",
      p: [
        "Al proprietario della casa che ti interessa, quando serve per la prenotazione e il contratto; alle autorità indicate sopra; al nostro commercialista, per gli obblighi fiscali.",
        "Ai fornitori tecnici che lavorano per nostro conto: Supabase (database, server nell'Unione Europea) e Hetzner (server del sito, Finlandia).",
        "Non vendiamo i dati e non li cediamo a terzi per marketing.",
      ],
    },
    {
      h: "WhatsApp e telefono",
      p: ["Il pulsante WhatsApp apre WhatsApp, servizio di WhatsApp Ireland Ltd (Meta), che tratta i dati secondo la propria informativa, anche fuori dall'Unione Europea. In alternativa puoi usare il modulo, l'email o il telefono."],
    },
    {
      h: "Per quanto tempo",
      p: ["Richieste che non diventano prenotazioni: al massimo 24 mesi. Documenti di prenotazioni, contratti e tasse: fino a 10 anni, come prevede la legge. I dati dei documenti degli ospiti sono trasmessi alla Questura e non sono conservati oltre il tempo necessario a questo scopo."],
    },
    {
      h: "I tuoi diritti",
      p: [`Puoi chiedere accesso, rettifica, cancellazione, limitazione o portabilità dei dati e opporti al loro uso scrivendo a ${mail}. Puoi anche presentare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).`],
    },
    {
      h: "Cookie",
      p: [
        "Il sito non usa cookie statistici, pubblicitari o di profilazione, perciò non c'è un banner. L'unico nostro cookie è tecnico: serve all'accesso del gestore all'area riservata.",
        "La mappa di Google si carica solo se premi «Mostra la mappa». Da quel momento Google Ireland Ltd riceve il tuo indirizzo IP e può impostare i propri cookie, secondo la propria informativa (policies.google.com/privacy).",
      ],
    },
  ];
}
