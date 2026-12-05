import { social, email } from "@/data/social";
import type { Project } from "@/lib/projects";
import { getHomeSettings } from "@/lib/home";
import { assetItems, assets, nowDefaults, type Asset, bio, experience, services, skills, software, terms, person } from "./copy";
import { filterLabels, isSoon, kind, statusOf, tags } from "./case";
import { esc, exists, two } from "./html";
import { thumb } from "./media";

const handle = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");
export const telegram = social.find((s) => s.label === "Telegram")?.href ?? "https://t.me/wispsoul";
const telegramName = `@${telegram.split("/").pop()}`;

const hero = (label: string, title: string, lead: string, quiet = "") =>
  `<header class="cs-hero"><span class="lab lab-b">(${label})</span><h2 id="caseT">${title}</h2><p class="big-say cs-sub">${lead}${quiet ? ` <span>${quiet}</span>` : ""}</p></header>`;
const cta = (question: string, extra = "") =>
  `<section class="cs-cta"><p class="big-say">${question}</p><div class="cta"><a class="pill" href="#contact">Написать мне</a>${extra}</div></section>`;
const nextLink = (label: string, href: string, name: string) =>
  `<a class="cs-next" href="${href}"><span class="lab">(${label})</span><span class="nm">${name} →</span></a>`;

export function worksSheet(all: Project[]) {
  const ready = all.filter((p) => !isSoon(p));
  const soon = all.filter(isSoon);
  const filters = filterLabels.filter(([t]) => t === "all" || ready.some((p) => tags(p).includes(t)));
  return (
    hero(`Работы · ${ready.length}`, "Работы", "Здесь мои заказы, личные работы и концепты.", "Любую можно открыть.") +
    `<div class="wk-wrap"><div class="filters wk-f" role="group" aria-label="Фильтр работ">${filters
      .map(([t, l], i) => `<button type="button" aria-pressed="${i === 0}" data-t="${t}">${l}</button>`)
      .join("")}</div><div class="wk-grid">${ready
      .map(
        (p) =>
          `<a class="wk" href="/work/${esc(p.slug)}" data-t="${tags(p).join(" ")}"><span class="wk-m" style="background:${esc(p.coverColor || "#e4e4e4")}">${thumb(p)}</span><span class="wk-n">${esc(p.title)}<i aria-hidden="true">→</i></span><span class="wk-d">${esc(kind(p))}</span></a>`
      )
      .join("")}</div>` +
    (soon.length
      ? `<div class="wk-soon"><span class="lab lab-b">(В разработке)</span><div class="works">${soon
          .map((p) => `<a class="wrow demo-w" href="/work/${esc(p.slug)}"><span class="nm">${esc(p.title)}</span><span class="ct"><span>${esc(kind(p))}</span><span>(${esc(statusOf(p))})</span></span></a>`)
          .join("")}</div></div>`
      : "") +
    `</div>` +
    cta("Нужно что-то похожее?") +
    nextLink("Дальше", "/about", "Обо мне")
  );
}

/** «Мой стол»: показывается только если в CMS заполнен хотя бы один предмет. */
function deskSection(settings: ReturnType<typeof getHomeSettings>): string {
  const items = (settings.desk ?? []).filter((d) => d.name?.trim());
  if (!items.length) return "";
  const tile = (d: (typeof items)[number]) => {
    const img = d.image && exists(d.image) ? `<img src="${esc(d.image)}" alt="" loading="lazy" decoding="async">` : "";
    return `<div class="dk-item${img ? " has-img" : ""}">${img}<small>${d.label?.trim() ? `(${esc(d.label)})` : ""}</small><b>${esc(d.name!)}</b>${d.note?.trim() ? `<span>${esc(d.note)}</span>` : ""}</div>`;
  };
  return `<section class="st-sec"><span class="lab">(Мой стол)</span><div class="dk-grid">${items.map(tile).join("")}</div></section>`;
}

export function aboutSheet(all: Project[]) {
  const settings = getHomeSettings();
  /* фото из CMS заменяет стандартный портрет */
  const photo =
    settings.image && exists(settings.image)
      ? { src: settings.image, alt: settings.alt || person.name }
      : { src: "/images/portrait.webp", alt: person.name };
  const items = (settings.now ?? []).filter((n) => n.label?.trim() && n.text?.trim());
  const now = items.length ? items.map((n) => ({ label: n.label!, text: n.text! })) : nowDefaults;
  const date = settings.nowDate && /^\d{4}-\d{2}-\d{2}/.test(settings.nowDate) ? new Date(settings.nowDate.slice(0, 10) + "T12:00:00") : null;
  const when = date && !Number.isNaN(date.getTime()) ? ` · ${date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}` : "";
  return (
    hero("Обо мне", esc(person.name), bio[0]!) +
    `<div class="ab-photo"><img src="${esc(photo.src)}" alt="${esc(photo.alt)}" loading="lazy" decoding="async"></div>` +
    `<section class="st-sec"><span class="lab"><i class="now-dot" aria-hidden="true"></i>(Сейчас${when})</span><div class="cn-list">${now.map((n) => `<div class="cn-row"><small>(${esc(n.label)})</small><span>${esc(n.text)}</span></div>`).join("")}</div></section>` +
    deskSection(settings) +
    `<section class="st-sec"><span class="lab">(В цифрах)</span><div class="st-nums"><div><b>${person.since}</b><small>с этого года занимаюсь дизайном и 3D</small></div><div><b>${all.filter((p) => !isSoon(p)).length}</b><small>работ в портфолио, все можно открыть</small></div><div><b>${services.length}</b><small>направления: 3D, UX/UI, AI-дизайн и концепты</small></div></div></section>` +
    `<section class="st-sec"><span class="lab">(Мой путь)</span><div class="ab-text">${bio.slice(1).map((t) => `<p class="cs-txt">${t}</p>`).join("")}</div></section>` +
    `<section class="st-sec"><span class="lab">(Что я делаю)</span><div class="st-do">${services.map((s) => `<a href="/work"><span class="nm">${s.title}</span><span class="ar" aria-hidden="true">→</span><small>${s.description}</small></a>`).join("")}</div></section>` +
    `<section class="st-sec"><span class="lab">(Опыт)</span><div class="cn-list">${experience.map((e) => `<div class="cn-row"><small>(${e.years})</small><span>${e.role}</span></div>`).join("")}</div></section>` +
    `<section class="st-sec"><span class="lab">(Что умею)</span><div class="st-who">${skills.map((s) => `<span>${s}</span>`).join("")}</div></section>` +
    `<section class="st-sec"><span class="lab">(В чём работаю)</span><div class="st-who">${software.map((s) => `<span>${s}</span>`).join("")}</div></section>` +
    cta("Расскажите, что у вас за задача. Обсудим референсы, сроки и бюджет.", `<a class="pill ghost" href="/cv.pdf" download>CV (RU)</a><a class="pill ghost" href="/cv-en.pdf" download>CV (EN)</a>`) +
    nextLink("Дальше", "/contact", "Контакты")
  );
}

export function contactSheet() {
  const rows: [string, string, string][] = [
    ["Telegram", telegramName, telegram],
    ["Почта", email, `mailto:${email}`],
    ...social.filter((s) => s.label !== "Telegram").map((s) => [s.label, handle(s.href), s.href] as [string, string, string]),
  ];
  return (
    hero("Контакты", "Контакты", "Есть задача или идея? Пишите.", "Я в России, работаю удалённо.") +
    `<div class="cn-wrap"><div class="cn-list">${rows
      .map(([label, value, href]) =>
        `<div class="cn-row"><small>(${label})</small>${/^https?:/.test(href) ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(value)} ↗</a>` : `<a href="${esc(href)}">${esc(value)}</a>`}</div>`
      )
      .join("")}</div><div class="cn-side"><div class="place"><div>${person.location}<small>(${person.remote})</small></div><div>Фриланс<small>(проектная занятость)</small></div></div>` +
    `<p class="cs-txt">Отвечаю ${terms.reply.toLowerCase()}.</p>` +
    `<div class="cta"><a class="pill" href="#contact">Написать мне</a><a class="pill ghost" href="${esc(telegram)}" target="_blank" rel="noopener">Telegram ↗</a></div></div></div>` +
    nextLink("Посмотреть", "/work", "Работы")
  );
}

/** Заглушка вместо превью модели: рисунок из граней, пока нет настоящих рендеров. */
export const assetArt = `<svg class="as-art" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="asg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfcfcf"/></linearGradient></defs><g stroke="#111" stroke-width=".8" stroke-linejoin="round"><path d="M100 22 164 58 164 134 100 170 36 134 36 58Z" fill="url(#asg)"/><path d="M100 22 164 58 100 94 36 58Z" fill="#f2f2f2"/><path d="M36 58 100 94 100 170 36 134Z" fill="#d9d9d9"/><path d="M164 58 164 134 100 170 100 94Z" fill="#bdbdbd"/><path d="M100 94 132 76 132 112 100 130Z" fill="#B8E23A" opacity=".9"/></g></svg>`;

export function assetsSheet() {
  const slots = Math.max(0, 4 - assetItems.length);
  return (
    hero("Библиотека", "Ассеты", assets.note, assets.soon) +
    `<section class="cs-sec"><div class="as-grid">${assetItems
      .map(
        (a, i) =>
          `<a class="as-slot as-item" href="/assets/${esc(a.slug)}"><span class="lab">(${two(i + 1)} · ${a.demo ? "Демо" : esc(a.kind)})</span>${assetArt}<b>${esc(a.title)}<i aria-hidden="true">→</i></b></a>`
      )
      .join("")}${Array.from({ length: slots }, (_, n) => `<div class="as-slot"><span class="lab">(Слот ${two(assetItems.length + n + 1)})</span><b>Скоро</b></div>`).join("")}</div></section>` +
    `<section class="cs-cta"><p class="big-say">А пока посмотрите мои работы.</p><div class="cta"><a class="pill" href="/work">Все работы</a></div></section>` +
    nextLink("Дальше", "/about", "Обо мне")
  );
}

export function assetSheet(a: Asset, index: number, total: number) {
  return (
    hero(`${a.kind} · ${two(index + 1)} из ${two(total)}`, esc(a.title), esc(a.lead), a.demo ? "Это демо-страница: так будет выглядеть ассет, когда он выйдет." : "") +
    `<section class="cs-sec"><div class="stage sq wide as-stage"><span class="cap">(${a.demo ? "Заглушка вместо рендера" : "Превью"})</span>${assetArt}</div></section>` +
    `<section class="cs-sec"><span class="lab lab-b">(Что внутри)</span><ul class="chips">${a.includes.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` +
    `<section class="cs-sec"><span class="lab lab-b">(Характеристики)</span><dl class="as-specs">${a.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>` +
    `<section class="cs-cta"><p class="big-say">${a.demo ? "Файлов пока нет. Хотите узнать, когда они появятся?" : "Хотите использовать ассет в проекте?"}</p><div class="cta">${
      a.demo ? `<span class="pill ghost as-off" aria-disabled="true">Скачать · скоро</span>` : ""
    }<a class="pill" href="#contact">Написать мне</a></div></section>` +
    nextLink("Назад", "/assets", "Все ассеты")
  );
}
