# Wisplink — контекст для Claude Code

**Начни с `git pull` и прочитай README перед работой.**

## Стек
Next.js 14.2 (App Router), TypeScript, Tailwind CSS v3, Framer Motion, Embla Carousel, next-mdx-remote + gray-matter,
`@vercel/analytics` и `@vercel/speed-insights`. Менеджер пакетов — npm.

## Структура
- `app/` — страницы: главная, `about`, `contact`, `work/[slug]`, `blog`, `links`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`.
- `components/` — UI: Hero, ProjectGallery (masonry), ProjectCarousel, Nav, ThemeToggle, LanguageSwitcher, StarField и др.
- `content/` — контент: `projects/*.mdx`, `posts/*.mdx`, `home.json`. Редактируется прямо в файлах.
- `lib/` — чтение контента (`projects.ts`, `posts.ts`, `home.ts`), i18n RU/EN, `site.ts` (siteUrl), OG и JSON-LD.
- `public/images/uploads` — ранее загруженные медиа, не удалять.
- `data/social.ts` — ссылки на соцсети.

## Что сделано (по git log)
С 27.07.2026: портфолио с кейсами и галереями, блог, страница ссылок, Decap CMS с GitHub OAuth, RU/EN, тёмная
тема «star», masonry-галереи, видео в кейсах, OG-картинки и JSON-LD, CV на двух языках. 27.09 удалён workflow
для GitHub Pages: деплой только через Vercel.

## В планах
TODO: уточнить у Никиты. README отмечает, что часть рендеров пока стоит заглушками.

## Договорённости
- Сообщения коммитов на английском, в повелительном наклонении («Add …», «Fix …»).
- Проверки: `npm run lint`, `npm run build` (сборка включает проверку типов).
- Нельзя ломать: формат frontmatter в `content/`, уникальность `slug`.
- Админка (Decap CMS и GitHub OAuth) убрана 27.11.2026 по решению Никиты.
- Деплой: Vercel, автоматически при push в `main`.
- Значения из `.env*` не читать и не выводить.
