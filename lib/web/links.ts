import { social, email } from "@/data/social";
import { person } from "./copy";
import { esc } from "./html";
import { mark } from "./home";
import { analytics, headTags } from "./page";

/** Страница-визитка для ссылки в профиле. */
export function linksPage() {
  const links: [string, string, string?][] = [
    ["Моё портфолио", "/"],
    ["Мои работы", "/work"],
    ["Написать мне на почту", `mailto:${email}`],
    ["Скачать CV (RU)", "/cv.pdf", "download"],
    ["Скачать CV (EN)", "/cv-en.pdf", "download"],
    ...social.map((s): [string, string, string] => [s.label, s.href, 'target="_blank" rel="noopener"']),
  ];
  return `<!doctype html>
<html lang="ru">
<head>
${headTags({ path: "/links", title: "Все ссылки — Никита Исаев", description: "Моё портфолио, CV и соцсети." })}
<style>
:root{color-scheme:light}
body{margin:0;background:#F5F5F5;color:#434343;font:400 16px/1.5 "Golos Text",system-ui,sans-serif;-webkit-font-smoothing:antialiased;min-height:100svh;display:grid;place-items:center;padding:48px 16px}
main{width:100%;max-width:380px;display:grid;gap:10px;text-align:center}
.logo{justify-self:center;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 14px;border-radius:12px;background:#1c1c1c;color:#fff;text-decoration:none;font-size:14px}
.logo svg{width:16px;height:16px}.cat-eyes{fill:#1c1c1c}
img{justify-self:center;width:112px;height:112px;border-radius:50%;object-fit:cover;margin-top:24px}
h1{margin:8px 0 0;font-weight:400;font-size:1.9rem;letter-spacing:-.03em;color:#000}
p{margin:0 0 20px;color:#5E5E5E;font-size:14px}
main>a.row{padding:14px 18px;border-radius:12px;background:#fff;color:#000;text-decoration:none;transition:background .3s}
main>a.row:hover,main>a.row:focus-visible{background:#B8E23A}
</style>
${analytics()}
</head>
<body>
<main>
<a class="logo" href="/">${mark}${person.name}</a>
<img src="/images/portrait.webp" alt="${esc(person.name)}" width="112" height="112">
<h1>${esc(person.name)}</h1>
<p>${esc(person.role)}</p>
${links.map(([label, href, attrs]) => `<a class="row" href="${esc(href)}"${attrs ? ` ${attrs}` : ""}>${label}</a>`).join("\n")}
</main>
</body>
</html>
`;
}
