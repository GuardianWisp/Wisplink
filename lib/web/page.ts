import fs from "fs";
import path from "path";
import { getAllProjects, getProject, type Project } from "@/lib/projects";
import { siteUrl } from "@/lib/site";
import { personJsonLd, projectJsonLd, websiteJsonLd } from "@/lib/structured-data";
import { assetItems, meta } from "./copy";
import { caseCount, caseSheet } from "./case";
import { esc, exists, two } from "./html";
import { homeFooter, homeMain, homeTop } from "./home";
import { aboutSheet, assetSheet, assetsSheet, contactSheet, worksSheet } from "./sheets";

/*
 * Сайт — одна HTML-страница: макет лежит в /site (стили и скрипты), разметка собирается здесь.
 * Внутренние страницы и кейсы — это та же страница с уже открытым «листом»; дальше скрипт
 * переключает листы без перезагрузки. Всё собирается статически во время `next build`.
 */
const read = (name: string) => fs.readFileSync(path.join(process.cwd(), "site", name), "utf8");

/* пока шрифт не пришёл, первый экран скрыт не дольше трёх секунд: иначе текст перескакивает */
const fontWait = `(()=>{const r=document.documentElement,done=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.remove('fwait')));
if(!document.fonts||document.fonts.check('400 16px "Golos Text"','Nikita Сайт'))return;r.classList.add('fwait');setTimeout(done,3000);
Promise.all(['400','500'].map(w=>document.fonts.load(w+' 16px "Golos Text"','Nikita Сайт'))).then(done,done);})();`;

/* Vercel Analytics и Speed Insights для обычной HTML-страницы; локально этих адресов нет */
export const analytics = () =>
  process.env.VERCEL
    ? `<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments)};</script><script defer src="/_vercel/insights/script.js"></script><script defer src="/_vercel/speed-insights/script.js"></script>`
    : "";

const json = (data: unknown) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
const absolute = (src: string) => new URL(src, siteUrl).toString();

export type HeadOptions = { path: string; title: string; description: string; image?: string; article?: boolean };

export function headTags({ path: pathname, title, description, image = "/opengraph-image", article }: HeadOptions) {
  const url = absolute(pathname);
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#F5F5F5">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="${article ? "article" : "website"}">
<meta property="og:locale" content="ru_RU">
<meta property="og:site_name" content="Nikita Isaev">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(absolute(image))}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/golos-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/golos-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${read("fonts.css")}</style>`;
}

type Sheet = HeadOptions & { cnt: string; back: string; body: string; jsonLd?: unknown };

function sheets(all: Project[]): Sheet[] {
  const home = "← На главную";
  return [
    { path: "/work", title: "Работы — Nikita Isaev", description: "Мои заказы, личные работы и концепты: 3D, визуал и сайты.", cnt: "Все работы", back: home, body: worksSheet(all) },
    { path: "/about", title: "Обо мне — Nikita Isaev", description: meta.description, cnt: "Обо мне", back: home, body: aboutSheet(all) },
    { path: "/contact", title: "Контакты — Nikita Isaev", description: "Мой Telegram, почта и соцсети. Работаю удалённо из России.", cnt: "Контакты", back: home, body: contactSheet() },
    { path: "/assets", title: "Ассеты — Nikita Isaev", description: "Моя будущая библиотека бесплатных 3D-ассетов.", cnt: "Ассеты", back: home, body: assetsSheet() },
    ...assetItems.map((a, i): Sheet => ({
      path: `/assets/${a.slug}`,
      title: `${a.title} — Nikita Isaev`,
      description: a.lead,
      cnt: `Ассет ${two(i + 1)} / ${two(assetItems.length)}`,
      back: "← Все ассеты",
      body: assetSheet(a, i, assetItems.length),
    })),
    ...all.map((p): Sheet => {
      const project = getProject(p.slug)!;
      return {
        path: `/work/${p.slug}`,
        title: `${p.title} — Nikita Isaev`,
        description: p.summary || meta.description,
        image: `/work/${p.slug}/opengraph-image`,
        article: true,
        cnt: caseCount(all, p),
        back: "← Все работы",
        body: caseSheet(project, project.content, all),
        jsonLd: projectJsonLd({ ...p, cover: exists(p.cover) ? p.cover : "" }),
      };
    }),
  ];
}

/** Главная страница; с `open` — с уже открытым листом по этому адресу. Null, если такого адреса нет. */
export function sitePage(open?: string): string | null {
  const all = getAllProjects();
  const list = sheets(all);
  const current = open ? list.find((s) => s.path === open) : undefined;
  if (open && !current) return null;

  const headOptions: HeadOptions = current ?? { path: "/", title: meta.title, description: meta.description };
  let top = homeTop();
  if (current) top = top.replace('<div class="pre" id="pre"', '<div class="pre gone" id="pre"');

  const templates = list
    .map((s) => `<template data-path="${esc(s.path)}" data-title="${esc(s.title)}" data-cnt="${esc(s.cnt)}" data-back="${esc(s.back)}">${s.body}</template>`)
    .join("\n");

  return `<!doctype html>
<!-- NΛ · wisp · если читаешь исходники, привет. Напиши мне. -->
<html lang="ru"${current ? ` class="lock" data-title="${esc(meta.title)}"` : ""}>
<head>
${headTags(headOptions)}
<style>${read("style.css")}${read("wisplink.css")}</style>
${analytics()}
</head>
<body>
${json([personJsonLd(), websiteJsonLd(), ...(current?.jsonLd ? [current.jsonLd] : [])])}
${top}
<script>${fontWait}</script>
${homeMain(all)}
<script>${read("faq.js")}</script>
<div class="dr-scrim" id="drScrim"></div>
<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drT" inert>
  <div class="dr-top"><span>(Письмо мне)</span><button class="dr-x" type="button" id="drX" aria-label="Закрыть">×</button></div>
  <h2 class="dr-t" id="drT">Напишите мне</h2>
  <p class="dr-say">Расскажите, что хотите сделать. Если есть референсы и сроки, присылайте тоже.</p>
  <div id="drSlot"></div>
</aside>
<div class="case${current ? " open" : ""}" id="case" role="dialog" aria-modal="true" aria-labelledby="caseT"${current ? "" : " inert"}>
  <div class="case-bar"><button class="back" type="button" id="caseBack">${current?.back ?? "← Все работы"}</button><span class="cnt" id="caseCnt">${current?.cnt ?? ""}</span></div>
  <div id="caseBody">${current?.body ?? ""}</div>
</div>
${homeFooter()}
${templates}
<script>${read("pmap.js")}</script>
<script>${read("pmesh.js")}</script>
<script>${read("app.js")}</script>
<script type="module">${read("hero3d.js")}</script>
</body>
</html>
`;
}

export function htmlResponse(html: string | null) {
  return html
    ? new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } })
    : new Response("Not found", { status: 404 });
}
