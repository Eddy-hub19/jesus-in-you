# Христос в тебе

Личный христианский сайт: свидетельство, блог из Telegram-канала, книги с онлайн-читалкой (PDF и EPUB), вопросы и ответы, викторины и админка.

## Стек

Next.js (App Router), React, TypeScript, Supabase (база и хранилище), Telegram Bot API.

## Запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

Заполните `.env.local` по образцу `.env.example`. SQL-миграции для Supabase лежат в `supabase/`, выполните их по порядку в SQL Editor.

## Скрипты

| Команда | Что делает |
| --- | --- |
| `npm run dev` | dev-сервер |
| `npm run build` | production-сборка |
| `npm start` | запуск собранного сайта |
| `npm run webhook` | регистрация Telegram webhook |
| `npm run compress-book` | сжатие PDF перед загрузкой |

## SEO

Метаданные, Open Graph, canonical, `robots.txt`, `sitemap.xml` и JSON-LD генерируются из `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts`. Адрес сайта задаётся в `lib/site.ts`.

## Деплой

Рассчитан на Vercel: подключите репозиторий и задайте переменные окружения из `.env.example`.

## Лицензия

MIT, см. [LICENSE](LICENSE).
