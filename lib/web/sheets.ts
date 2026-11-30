import { social, email } from "@/data/social";
import type { Project } from "@/lib/projects";
import { getHomeSettings } from "@/lib/home";
import { assets, bio, experience, services, skills, software, terms, person } from "./copy";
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

export function aboutSheet(all: Project[]) {
  const settings = getHomeSettings();
  /* фото из CMS заменяет стандартный портрет */
  const photo =
    settings.image && exists(settings.image)
      ? { src: settings.image, alt: settings.alt || person.name }
      : { src: "/images/portrait.webp", alt: person.name };
  return (
    hero("Обо мне", esc(person.name), bio[0]!) +
    `<div class="ab-photo"><img src="${esc(photo.src)}" alt="${esc(photo.alt)}" loading="lazy" decoding="async"></div>` +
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

export function assetsSheet() {
  return (
    hero("Скоро", "Ассеты", assets.note, assets.soon) +
    `<section class="cs-sec"><div class="as-grid">${[1, 2, 3, 4].map((n) => `<div class="as-slot"><span class="lab">(Слот ${two(n)})</span><b>Скоро</b></div>`).join("")}</div></section>` +
    `<section class="cs-cta"><p class="big-say">А пока посмотрите мои работы.</p><div class="cta"><a class="pill" href="/work">Все работы</a></div></section>` +
    nextLink("Дальше", "/about", "Обо мне")
  );
}
