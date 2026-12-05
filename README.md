# Wisplink — Personal Portfolio

Портфолио Никиты Исаева: 3D, UX/UI и AI-дизайн. Next.js (App Router) и TypeScript; интерфейс написан
на обычных CSS и JavaScript. Дизайн и структура перенесены из макета `tetsab`.

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # включает проверку типов
```

## Как устроен сайт

Публичные страницы — это одна HTML-страница, которая собирается статически во время `next build`.
Внутренние страницы и кейсы открываются «листом» поверх главной, без перезагрузки, но у каждой
есть свой адрес: `/work`, `/work/<slug>`, `/assets`, `/about`, `/contact`. Отдельно стоит `/links`.

```
site/
  style.css      стили макета
  wisplink.css   дополнения Wisplink
  app.js         меню, листы, демо, фильтры, форма, лента работ
  faq.js         вопросы
  hero3d.js      стеклянные объекты на первом экране (three.js)
lib/web/
  copy.ts        все тексты о Никите: услуги, процесс, опыт, вопросы
  home.ts        главная
  sheets.ts      «Работы», «Обо мне», «Контакты», «Ассеты»
  case.ts        страница кейса
  media.ts       обложки и медиаблоки
  links.ts       /links
  page.ts        <head>, сборка страницы, аналитика Vercel
app/             route handlers, /admin, api/auth, api/callback, sitemap, robots, OG-картинки
public/          fonts, vendor (three.js), hero (3D-модели), reel (ролики ленты), images, CV
```

Шрифт — Golos Text, лежит в `public/fonts`. Тема одна, светлая; акцент `#B8E23A` задан в `:root`
в `site/style.css`. Буквы крупной надписи «NIKITA ISAEV» встроены в `style.css` отдельным маленьким
шрифтом: если менять надпись, нужно пересобрать этот набор букв и подогнать ширину
(`font-size` в `cqw` у `.mark b`).

Главное имя на сайте — Nikita Isaev (латиницей), тексты остаются на русском; wisplink остаётся ником и адресом.

Карта Красноярска в прелоадере лежит в `site/krasnoyarsk.svg`. Её собирает команда
`node scripts/krasnoyarsk-map.mjs` из данных OpenStreetMap (© участники OpenStreetMap, ODbL);
подпись об источнике убирать нельзя: из прелоадера она перенесена в подвал сайта (ссылка на openstreetmap.org/copyright), лицензия ODbL требует её где-то показывать. Анимацию сборки карты с метками и связями рисует `site/pmap.js`. Выход из прелоадера (сетка из треугольников) рисует `site/pmesh.js`. Без этого файла прелоадер показывает прежние круги.

3D-сцена отключается сама на слабой видеокарте, без неё и без WebGL: остаётся обычная надпись.

Форма заявки не имеет сервера: она открывает готовое письмо в почтовой программе посетителя.

Английская версия и журнал убраны из интерфейса. Файлы в `content/posts` сохранены, но
не публикуются. Тексты обеих версий есть в истории git.

## Тексты и проекты

- О себе, услуги, процесс, вопросы — `lib/web/copy.ts` и `lib/web/home.ts`.
- Соцсети и почта — `data/social.ts`.
- Фото на «Обо мне» — раздел «Обо мне: фото» в `/admin` (`content/home.json`).
- Проекты — `content/projects/<slug>.mdx`, редактируются в `/admin`. Адрес берётся из имени файла.

Страница кейса сверху вниз: номер кейса, название и `summary`, строка с нишей, задачей, городом
и статусом, обложка, два текстовых раздела (`## Задача`, `## Решение`; `chips` под вторым),
блоки `blocks`, галереи `renders` / `process`, «Было → стало» (`was` / `now`), «Что это даёт»
(`gives`), кнопка и следующий кейс. Все эти поля необязательные.

- `coverType`: `image`, `video`, `film`, `browser`, `objects`, `mock`.
- `blocks[].layout`: `rows`, `rows-light`, `sequence`, `sequence-wide`, `wide`, `catalog`,
  `objects`, `film`, `screens`, `phones`, `reviews`, `mock`.
- `stage`: `done`, `demo`, `concept`, `soon`. Проекты `soon` видны только в «В разработке» на `/work`.
- `services` задают фильтры в списках работ.

Медиа кейсов лежат в `public/images/cases/<slug>/`.

## Decap CMS (`/admin`)

A git-based editor that talks **only to GitHub and this site itself** —
no third-party CMS cloud service in the loop, so nothing to be blocked
or need a VPN for. The schema lives in a real, standard
**`public/admin/config.yml`** — the canonical Decap setup, nothing
generated or dynamic about it. `app/admin/page.tsx` points Decap at it
by appending a `<link rel="cms-config-url" href="/admin/config.yml">`
straight into `document.head` via the DOM (not JSX — a non-standard
`rel` value isn't reliably hoisted into `<head>` by React, so this is
the one approach that's actually guaranteed to land there before
Decap's script runs and looks for it). The two API routes login needs
(`app/api/auth`, `app/api/callback`) are already written too. What's
left is creating your own GitHub OAuth App — this part needs your
GitHub login, can't be done for you:

1. On GitHub: **Settings → Developer settings → OAuth Apps → New OAuth
   App**.
2. Fill in:
   - **Homepage URL**: your site's URL (e.g. `https://wisplink.vercel.app`)
   - **Redirect URI** (GitHub renamed "Authorization callback URL" to
     this): the same URL + `/api/callback`
     (e.g. `https://wisplink.vercel.app/api/callback`)
3. Register the app, then click **Generate a new client secret**.
4. Copy the **Client ID** and the **Client secret** — exactly, no extra
   spaces, and don't mix them up: the Client ID is short; the Client
   secret is a 40-character hex string. Swapping them is the single
   most common cause of a github.com 404 during login.
5. Add both as environment variables in **Vercel** (Project → Settings
   → Environment Variables):
   - `OAUTH_GITHUB_CLIENT_ID`
   - `OAUTH_GITHUB_CLIENT_SECRET`
   **Redeploy after adding them** — Vercel does not apply new env vars
   to a deployment that already exists.
6. For local editing, copy `.env.example` to `.env.local` and fill in
   the same two values (you'll need a second OAuth App with a
   `localhost:3000` callback URL if you want to log in locally too —
   optional, editing via the deployed `/admin` is enough on its own).

**If GitHub itself shows a 404 when you try to log in** (not this
site — an actual github.com 404, after you've already been redirected
there): that specific error means the `client_id` GitHub received
doesn't match any of your OAuth Apps. Visit `<your-site>/api/auth`
directly in the browser and check the `client_id=` value in the
resulting github.com URL against the Client ID on your OAuth App's
settings page — a mismatch here almost always means either the Client
ID/secret got swapped in step 4, or step 5 wasn't saved/redeployed.

`public/admin/config.yml` hardcodes `base_url` to your production
domain (`https://wisplink.vercel.app`) — that's expected and standard
for Decap, not something to make "dynamic". If you move to a custom
domain later, update that one line.

Once deployed, the editor is at **`/admin`** — log in with your GitHub
account (the one with access to this repo), and every save commits an
updated `.mdx` file straight to `main`. No database, nothing else to
host, and the login flow never leaves GitHub + your own Vercel domain.

The site keeps reading content exactly the same way it already does
(`lib/projects.ts`, plain `fs` reads at build time) —
Decap only ever touches the files, nothing about how pages render
changes. New entries need a unique `slug` field (Latin letters, no
spaces) — that becomes the filename, and therefore the URL.

To add or change a field in the editor (e.g. a new frontmatter field on
projects), edit `public/admin/config.yml` directly — it's the single
source of truth for the schema.

## Deploying to Vercel

No static export, no basePath, no manual workflow file — Vercel builds
and deploys Next.js natively.

**One-time setup:**

1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, click
   **Add New → Project**, and import this repo. Vercel auto-detects
   Next.js — no config needed, just click **Deploy**.
3. Once deployed, note the URL Vercel gives you (something like
   `wisplink.vercel.app`, or your custom domain if you add one under
   **Settings → Domains**).
4. Set the environment variable **`NEXT_PUBLIC_SITE_URL`** in
   **Settings → Environment Variables** to that exact URL (e.g.
   `https://wisplink.vercel.app`, no trailing slash) — this feeds
   `sitemap.xml`, `robots.txt` and OpenGraph tags via `lib/site.ts`.
   Redeploy after setting it (Vercel → Deployments → ⋯ → Redeploy).

That's it — every push to `main` auto-deploys from here on, and every
pull request gets its own preview URL automatically.

**Building locally, same as before:**

```bash
npm run dev     # local dev server
npm run build   # production build
npm run start   # serve the production build locally
```

<!-- BEGIN: как вернуться к проекту -->
## Как вернуться к проекту

**Что это:** личное портфолио 3D-генералиста (кейсы, страница ссылок `/links`) с редактором Decap CMS
на `/admin`. Контент хранится в `content/` как MDX/JSON.

**Склонировать:**

```bash
git clone https://github.com/GuardianWisp/Wisplink.git
```

**Запустить:** двойной клик по `start.command` на Mac или `start.bat` на Windows. Лаунчер сделает `git pull`,
при необходимости `npm install`, запустит `npm run dev` и откроет http://localhost:3000.
Вручную:

```bash
npm install
npm run dev
```

**Переменные окружения** (только имена, шаблон — `.env.example`): `NEXT_PUBLIC_SITE_URL`,
`OAUTH_GITHUB_CLIENT_ID`, `OAUTH_GITHUB_CLIENT_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Значения лежат в Vercel → Project → Settings →
Environment Variables. Для локального запуска их можно не задавать: без них не работает только вход в `/admin`.

**Заявки в Telegram.** Форма отправляет данные на `app/api/lead`, а тот передаёт их боту. Нужны две переменные в Vercel
(после добавления сделайте Redeploy): `TELEGRAM_BOT_TOKEN` (выдаёт @BotFather) и `TELEGRAM_CHAT_ID` (номер вашего чата
с ботом: напишите боту любое сообщение и откройте `https://api.telegram.org/bot<токен>/getUpdates`, нужное число лежит в
`message.chat.id`). Пока переменных нет или Telegram не отвечает, форма открывает посетителю готовое письмо. Не больше
5 заявок за 10 минут с одного адреса.

**Блок «Сейчас»** на странице «Обо мне» редактируется в админке: «Обо мне: фото и «Сейчас»». Лежит в `content/home.json`
(поля `now` и `nowDate`); пока он пуст, показывается текст из `nowDefaults` в `lib/web/copy.ts`.

**Деплой:** Vercel, автоматически при каждом `git push` в `main` (https://wisplink.vercel.app;
TODO: уточнить у Никиты, подключён ли свой домен). Каждый pull request получает свой preview-адрес.
Учтите: правки через `/admin` коммитятся прямо в `main`, поэтому перед работой обязательно делайте `git pull`.

**Откатить:** Vercel → Deployments → выберите прошлый рабочий деплой → ⋯ → **Promote to Production**
(мгновенно). Чтобы откат остался и в коде, сделайте `git revert <коммит>` и `git push`.

**Работа между Mac и Windows:**

```bash
git pull                      # перед работой (лаунчер делает сам)
git add -A
git commit -m "что сделано"
git push                      # после работы = деплой
```
<!-- END: как вернуться к проекту -->

- «Мой стол» на «Обо мне»: список `desk` в `content/home.json` (категория, название, заметка, фото), правится в `/admin`. Пусто — блок скрыт.
- Отсылки: подпись `NΛ` в футере, комментарий в HTML, сообщение в консоли, смена заголовка вкладки, набор «wisp» на клавиатуре, строка на 404.
