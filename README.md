# ABC Regia · сайт прямых броней

Публичный сайт (IT / EN / RU) + админка `/admin`. Next.js 16, Supabase (тот же проект, что и портал управления), без онлайн-оплаты: гость отправляет заявку, Ирина перезванивает.

## Что есть
- **Сайт:** главная с поиском по датам, каталог с фильтром и проверкой свободных дат, страница квартиры (галерея, видео, удобства, карта, CIN/CITRA, календарь, расчёт цены, сравнение с Booking, промокод, заявка), страницы «Альбисола» и «Савона», «Долгая аренда (с 15 сентября до мая)», «Клуб гостей» (открытка другу), «Владельцам» (см. ниже), контакты + FAQ, privacy.
- **Блог** `/blog`: статьи на 1–3 языках, пишутся в `/admin/blog`; в конце статьи квартиры того же города. Хранятся файлами JSON в закрытом бакете Supabase Storage `sito-blog` (`posts/<slug>.json`), фото в `sito-foto/blog`.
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
3. `supabase/migrations/0110_blog.sql` (бакет статей; в рабочей базе уже создан 2026-12-26)

## Сервер (Hetzner + Coolify), домен casaalmareliguria.it
1. Сервер Ubuntu 24.04 (Hetzner CX23; если нет в наличии — см. инструкцию для Ирины), установить Coolify:
   `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash`, открыть `http://IP:8000`.
2. Coolify → Projects → New → Resource → Private Repository (GitHub App) → `abc-regia-sito`, ветка `main`,
   Build Pack: **Dockerfile** (в корне), порт **3000**, Domains: `https://casaalmareliguria.it,https://www.casaalmareliguria.it`.
3. Environment Variables (каждую отметить «Build Variable» — страницы со списком квартир собираются при сборке):
   `NEXT_PUBLIC_SITE_URL=https://casaalmareliguria.it`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY` (секретный ключ sb_secret_…), `ADMIN_PASSWORD`, `CRON_SECRET`; по желанию
   `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFY_EMAIL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
4. Cloudflare (бесплатно): добавить домен, у регистратора сменить NS на Cloudflare; DNS: `A @ → IP`, `A www → IP`
   (серое облако «DNS only», сертификат выпускает Coolify). Email Routing: `info@` → почта Ирины.
5. Календари порталов обновляются сами (при открытии сайта/админки, если прошло > 15 мин). Для надёжности —
   Scheduled Task в Coolify каждые 15 минут: `wget -qO- "http://127.0.0.1:3000/api/cron/ical?key=$CRON_SECRET"`.
6. После переезда: в Booking заменить ссылку импорта нашего календаря на новый домен.

## Сайт под паролем
Панель → Accesso (`/admin/accesso`): галочка «Sito chiuso con password» и сам пароль, без нового деплоя. Хранится в закрытом бакете
`sito-blog`, файл `site/accesso.json`; проверка в `proxy.ts`. Без пароля открыты только `/admin` (свой вход) и `/api/ical/` (календари порталов).
Вторая галочка «Parte per i proprietari aperta a tutti» открывает часть для владельцев, пока гостевой сайт закрыт; `/` тогда ведёт на неё.

## Часть для владельцев
`/[lang]/proprietari`, `/home-staging`, `/consigli`, `/privacy` внутри неё: своё меню без ссылок на гостевые страницы (`app/(owners)`), тексты в
`lib/owners-copy.ts`, города и формула калькулятора в `lib/owners.ts`, фото обычными файлами в `public/owners` (не через `/_next/image`, он закрыт паролем).
Заявки: Панель → Proprietari. Советы пишутся в `/admin/blog` с пометкой «Per i proprietari», в JSON это `"section": "proprietari"`, файлы лежат в папке `consigli/` того же бакета.
