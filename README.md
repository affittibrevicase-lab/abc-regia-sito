# ABC Regia · сайт прямых броней

Публичный сайт (IT / EN / RU) + админка `/admin`. Next.js 16, Supabase (тот же проект, что и портал управления), без онлайн-оплаты: гость отправляет заявку, Ирина перезванивает.

## Что есть
- **Сайт:** главная с поиском по датам, каталог с фильтром и проверкой свободных дат, страница квартиры (галерея, видео, удобства, карта, CIN/CITRA, календарь, расчёт цены, сравнение с Booking, промокод, заявка), страницы «Альбисола» и «Савона», «Долгая аренда (с 15 сентября до мая)», «Клуб гостей» (открытка другу), «Владельцам» (калькулятор дохода + форма → лиды портала), контакты + FAQ, privacy.
- **Для Google и ИИ:** schema.org (VacationRental, LodgingBusiness, FAQPage), sitemap.xml с hreflang, robots.txt, `/llms.txt`.
- **Админка `/admin`** (вход кодом из почты, только роль admin): заявки и их статусы (подтверждённая заявка сама закрывает даты), источники «как нас нашли», календарь всех квартир (Booking / прямые / блоки), квартиры: тексты на 3 языках, цены, уборка, мин. ночи, сезонные цены, фото (загрузка с уменьшением до 2000 px), iCal; витрина (фото и подписи окон, порядок, метры до моря); зима (даты сезона, какие квартиры сдаются помесячно и цена за месяц); промокоды; настройки (логотип, контакты, WhatsApp, % скидки vs Booking, туристический налог по коммунам).
- **Booking ↔ сайт по iCal:** `/api/cron/ical?key=CRON_SECRET` каждые 15 минут читает календарь Booking; `/api/ical/<токен>` отдаёт Booking наши занятые даты.
- Без Supabase сайт работает на демо-данных (`lib/seed.ts`), админка — только просмотр.

## Запуск
```bash
npm install
cp .env.example .env.local   # заполнить
npm run dev                  # http://localhost:3000
```

## База
В Supabase SQL Editor, после `0001_init.sql` портала:
1. `supabase/migrations/0100_sito.sql`
2. `supabase/seed.sql` (квартиры, тексты, CIN, фото с domusrent.ru, промокоды BENTORNATO −12%, AMICO −5%)

## Сервер (Hetzner CX23 + Coolify)
1. Hetzner → новый сервер CX23 (Ubuntu 24.04), установить Coolify (`curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash`).
2. В Coolify: New Resource → GitHub repo → Nixpacks, порт 3000, переменные из `.env.example`, домен `abcregia.it`.
3. Scheduled task в Coolify каждые 15 минут: `curl -s "https://abcregia.it/api/cron/ical?key=$CRON_SECRET"`.
4. Cloudflare: DNS домена → IP сервера.
