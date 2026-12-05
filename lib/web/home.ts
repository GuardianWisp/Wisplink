import fs from "node:fs";
import path from "node:path";
import { email } from "@/data/social";
import type { Project } from "@/lib/projects";
import { bio, faq, person, services, software, steps, terms } from "./copy";
import { filterLabels, isSoon, kind, statusOf, tags } from "./case";
import { esc, exists, roll } from "./html";
import { cover, loopVideo } from "./media";
import { telegram } from "./sheets";

/** Личный знак: огонёк с глазами, моргает при наведении. */
export const mark =
  '<svg class="cat" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 1.2c.3 3.9 6.9 6.6 6.9 13a7.5 7.5 0 0 1-15 0c0-3.2 1.5-5.2 3.1-6.8.1 1.8.9 2.9 2 3.4-.4-4 .7-7.2 3-9.6z" fill="currentColor"/><g class="cat-eyes"><ellipse cx="9.4" cy="14.8" rx="1.5" ry="1.9"/><ellipse cx="14.6" cy="14.8" rx="1.5" ry="1.9"/></g></svg>';

export const menuItems: [string, string][] = [["/work", "Работы"], ["/assets", "Ассеты"], ["/about", "Обо мне"], ["/contact", "Контакты"]];

const rings = (right = false) => {
  const s = right ? -1 : 1;
  return `<svg class="prad${right ? " r" : ""}" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="99"/><circle r="80"/><circle class="rot" r="62"/><circle r="44"/><circle r="22"/><line x1="${100 * s}" y1="0" x2="0" y2="0"/><line x1="${100 * s}" y1="-34" x2="0" y2="0"/><line x1="${100 * s}" y1="34" x2="0" y2="0"/></svg>`;
};

/**
 * Карта Красноярска в прелоадере. Файл собирает scripts/krasnoyarsk-map.mjs из OpenStreetMap;
 * пока его нет, на этом месте остаются прежние круги.
 */
function cityMap() {
  const file = path.join(process.cwd(), "site", "krasnoyarsk.svg");
  if (!fs.existsSync(file)) return "";
  // мелкие улицы из первой версии файла не показываем: из-за них анимация тормозила
  const svg = fs.readFileSync(file, "utf8").replace(/<path class="street"[^>]*\/>/, "");
  return `<figure class="pmap"><div class="pmap-art">${svg}</div><figcaption><span>Красноярск · 56.01° N, 92.87° E</span></figcaption></figure>`;
}

const preloader = () => {
  const map = cityMap();
  const dots = ["01 UX/UI / ГОТОВ", "02 3D / ГОТОВ", "03 AI-ДИЗАЙН / ГОТОВ", "04 КОНЦЕПТ / ГОТОВ", "05 МОУШН / ГОТОВ", "06 КЕЙСЫ / ЗАГРУЖЕНЫ", "07 САЙТ / АКТИВЕН"];
  return `<div class="pre${map ? " has-map" : ""}" id="pre" aria-hidden="true">
  <div class="pre-grid">
    <div class="pb w2 hm"><div class="pc"><p data-s>NIKITA ISAEV<br>РОССИЯ / УДАЛЁННО</p><p data-s>UX/UI / 3D / AI-ДИЗАЙН<br>ИНТЕРФЕЙСЫ / РЕНДЕРЫ / КОНЦЕПТЫ</p></div><div class="pc m"><p>N I K I T A&nbsp;&nbsp;I S A E V</p><p>Привет! Это моё портфолио: интерфейсы, 3D и AI-дизайн.</p><p>NIKITA ISAEV<br>WISPLINK</p></div></div>
    <div class="pb"><div class="pc"><p data-s>МОДУЛЬ 01 / ПОРТФОЛИО<br>НИК: WISPLINK</p><p data-s>Интерфейсы,<br>3D и AI —<br>всё делаю сам.</p></div><div class="pst" id="preDots">${dots.map((d) => `<div><span data-s>${d}</span><i></i></div>`).join("")}</div></div>
    <div class="pb hm"><div class="pc"><p data-s>В ДИЗАЙНЕ<br>С ${person.since} ГОДА</p><p data-s>ФРИЛАНС<br>ПРОЕКТНАЯ ЗАНЯТОСТЬ</p></div><div class="pc"><p>ОТВЕЧАЮ<br>ЗА НЕСКОЛЬКО ЧАСОВ</p></div></div>
    <div class="pb w2"><div class="pc"><p data-s>(ЗАГРУЗКА)<br>NIKITA ISAEV</p><p data-s>ПОРТФОЛИО<br>UX/UI, 3D И AI-ДИЗАЙН</p></div><b class="pn" id="preN">000</b></div>
  </div>
  ${map || rings()}${map ? "" : rings(true)}
  <canvas class="pre-mesh"></canvas>
  <div class="pre-logo"><b>${person.name}</b></div>
</div>`;
};

const chrome = () => `<header class="top">
  <a class="logo" href="/" aria-label="${person.name} — на главную">${mark}${person.name}</a>
</header>
<button class="mbtn" id="mbtn" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
<div class="scrim" id="scrim"></div>
<aside class="menu" id="menu" aria-label="Меню" inert>
  <div class="m-top"><span>(Меню)</span><span>${person.location} · ${person.remote}</span></div>
  <nav class="m-nav" aria-label="Разделы">${menuItems.map(([href, label], i) => `<a class="mi" href="${href}"><span class="mi-n">0${i + 1}</span><span class="mi-t">${label}</span><span class="mi-a" aria-hidden="true">→</span></a>`).join("")}</nav>
  <a class="pill m-cta" href="#contact"><span class="t">Написать мне</span><span class="a" aria-hidden="true">→</span><small>Расскажите, что нужно и куда вам ответить</small></a>
  <div class="m-foot"><a href="${esc(telegram)}" target="_blank" rel="noopener">${roll("Telegram ↗")}</a><span class="m-egg">${person.nick}</span></div>
</aside>`;

const chips = (items: string[]) => `<ul class="chips">${items.map((c) => `<li>${c}</li>`).join("")}</ul>`;
const head = (n: number, label: string) => `<div class="num"><b>0${n}</b><span class="lab">(${label})</span></div>`;
const chapter = (no: string, id: string, title: string) =>
  `<div class="chap still"><span class="no">(${no})</span><h2 class="ttl" id="${id}">${title}</h2></div>`;

/** Блоки услуг: слева текст, справа живой пример из портфолио. */
function demos(all: Project[]) {
  const [visual, ux, ai, concept] = services;
  const find = (slug: string) => all.find((p) => p.slug === slug);
  const site = find("burenie");
  const brand = find("threads-of-fate");

  const first = `<article class="demo" id="d-visual" aria-labelledby="d1">
        <div class="info">${head(1, visual!.tag)}
          <div class="vis">
          <div class="vi" data-v="3d"><h3 id="d1">${visual!.title}</h3><p>${visual!.description}</p>${chips(["Продуктовая визуализация", "3D-мокапы", "Key visual", "Анимация и ролики", "Секвенции для сайта"])}<div class="buy"><a class="pill" href="#contact">Написать мне</a></div></div>
          <div class="vi off" data-v="photo" inert><h3>Обычное фото → картинка для рекламы</h3><p>Довожу исходный кадр до рекламного вида: свет, резкость, цвет и окружение. Подвигайте разделитель и сравните.</p>${chips(["Предметные фото", "Замена фона", "Свет и цвет", "Для сайта и соцсетей", "Для маркетплейсов"])}<div class="buy"><a class="pill" href="#contact">Написать мне</a></div></div>
          </div>
        </div>
        <div class="stage">
          <div class="cmp" id="cmp"><div class="ly before" id="cmpB"></div><div class="ly after" id="cmpA"></div><span class="lb l">До</span><span class="lb r">После</span><div class="handle" aria-hidden="true"></div><input type="range" min="0" max="100" value="50" id="cmpR" aria-label="Сравнить до и после"></div>
          <div class="tabs" role="group" aria-label="Пример" id="cmpTabs"><button type="button" aria-pressed="true" data-k="3d">3D</button><button type="button" aria-pressed="false" data-k="cake">Десерт</button><button type="button" aria-pressed="false" data-k="bottle">Товар</button></div>
        </div>
      </article>`;

  const img = (name: string, w: number, h: number, cls: string, lazy = true) =>
    `<img class="${cls}" ${lazy ? "data-src" : "src"}="/images/cases/burenie/${name}.jpg" width="${w}" height="${h}" alt="">`;
  const second = `<article class="demo flip" id="d-site" aria-labelledby="d2">
        <div class="info">${head(2, ux!.tag)}<h3 id="d2">${ux!.title}</h3><p>${ux!.description}</p>${chips(["Вайрфреймы", "Логика экрана", "UI-дизайн", "Дизайн сайтов", "Мобильные приложения", "Мобильная версия"])}
          ${site?.was && site.now ? `<div class="ba2"><p><b>(Было)</b>${esc(site.was)}</p><p><b>(Стало)</b>${esc(site.now)}</p></div>` : ""}
          <div class="buy"><a class="pill" href="#contact">Написать мне</a></div>
        </div>
        <div class="stage" id="siteStage">
          <span class="cap">(Кейс · Бурение 124)</span>
          <div class="device" id="device"><div class="bar"><i></i><i></i><i></i><span>burenie124.ru</span></div><div class="view"><div class="site real">${img("p_desk", 1120, 4636, "pc")}${img("p_mob", 472, 7154, "mb")}</div>${img("p_desk_head", 1120, 75, "head pc")}${img("p_mob_head", 472, 78, "head mb")}</div></div>
          ${site ? `<a class="stage-link" href="/work/${site.slug}">Смотреть кейс →</a>` : ""}
          <div class="toast" id="siteToast" aria-hidden="true"><small>Telegram · пример</small>Новая заявка с сайта: <b>скважина, Емельяново</b></div>
          <div class="seg" role="group" aria-label="Вид"><button type="button" aria-pressed="true" data-v="pc">Компьютер</button><button type="button" aria-pressed="false" data-v="ph">Телефон</button></div>
        </div>
      </article>`;

  const third = `<article class="demo" id="d-ai" aria-labelledby="d3">
        <div class="info">${head(3, ai!.tag)}<h3 id="d3">${ai!.title}</h3><p>${ai!.description}</p>${chips(["Концепт-арт", "Референсы", "Нейро-видео", "Midjourney", "Прототипы", "Ускорение продакшна"])}
          <div class="ba2"><p><b>(Отдаю AI)</b>Прототипы, референсы и прочую рутину.</p><p><b>(Делаю сам)</b>Всё, что требует вкуса и внимания к деталям.</p></div>
          <div class="buy"><a class="pill" href="#contact">Написать мне</a></div>
        </div>
        <div class="stage" id="botStage">
          <div class="flow" aria-hidden="true"><span data-f="0">Бриф</span><em>→</em><span data-f="1">Референсы</span><em>→</em><span data-f="2">Эскизы</span><em>→</em><span data-f="3">Продакшн</span></div>
          <div class="phone"><div class="ph-h"><i>Н</i><div>Обсуждаем бриф<small>пример диалога</small></div></div><div class="chat" id="chat" aria-live="off"></div><div class="ph-f">Сообщение…</div></div>
          <div class="toast" id="botToast" aria-hidden="true"><small>Пример</small>Направление согласовано: <b>key visual</b></div>
          <button class="replay" type="button" id="botReplay">↻ Ещё раз</button>
        </div>
      </article>`;

  const film = brand && exists(brand.hero) ? loopVideo(brand.hero, brand.heroPoster).replace("<video ", "<video data-view ") : "";
  const fourth = `<article class="demo flip" id="d-concept" aria-labelledby="d4">
        <div class="info">${head(4, concept!.tag)}<h3 id="d4">${concept!.title}</h3><p>${concept!.description}</p>${chips(["Key visual", "Айдентика", "Форма и свет", "Фактура материалов", "Движение"])}
          ${brand?.was && brand.now ? `<div class="ba2"><p><b>(Было)</b>${esc(brand.was)}</p><p><b>(Стало)</b>${esc(brand.now)}</p></div>` : ""}
          <div class="buy"><a class="pill" href="#contact">Написать мне</a></div>
        </div>
        <div class="stage film-stage">${film}${brand ? `<span class="cap">(Кейс · ${esc(brand.title)})</span><a class="stage-link" href="/work/${brand.slug}">Смотреть кейс →</a>` : ""}</div>
      </article>`;

  return first + second + third + fourth;
}

function worksList(all: Project[]) {
  const ready = all.filter((p) => !isSoon(p));
  const filters = filterLabels.filter(([t]) => t === "all" || ready.some((p) => tags(p).includes(t)));
  const rows = ready
    .map(
      (p, i) =>
        `<a class="wrow${p.stage === "concept" || p.stage === "demo" ? " demo-w" : ""}" href="/work/${esc(p.slug)}" data-i="${i}" data-t="${tags(p).join(" ")}" data-bg="${esc(p.coverColor || "#2a2a2a")}"><span class="nm"><span class="roll"><span data-t="${esc(p.title)} →">${esc(p.title)}</span></span></span><span class="ct"><span>${esc(kind(p))}</span><span>(${esc(statusOf(p))})</span></span></a>`
    )
    .join("");
  /* карточки, которые следуют за курсором; в template картинки не грузятся, пока список далеко */
  const previews = ready
    .map((p, i) => `<template data-pv="${i}"><div class="pv-in">${cover(p, true).html}</div><div class="pv-t">${esc(p.title)}<small>${esc(p.work || p.category)}</small></div></template>`)
    .join("");
  return `<div class="wrap">
      <div class="filters" role="group" aria-label="Фильтр работ" id="filters">${filters.map(([t, l], i) => `<button type="button" aria-pressed="${i === 0}" data-t="${t}">${l}</button>`).join("")}</div>
      <div class="works" id="wlist">${rows}</div><div class="wk-more"><a class="pill ghost" href="/work">Все работы →</a></div>
    </div>${previews}`;
}

export function homeMain(all: Project[]) {
  const component = all.find((p) => p.slug === "foton")?.blocks?.find((b) => b.layout === "objects")?.items?.at(-1);
  const object = component?.src && exists(component.src) ? loopVideo(component.src, component.poster, component.srcAlt) : "";
  const year = new Date().getFullYear();

  const tiles = services
    .map(
      (s, i) =>
        `<a class="tile" href="#${s.id}"><span class="tn"><span>0${i + 1}</span><span>(${s.tag})</span></span><span class="tt">${s.title}<small>${s.short}</small></span><span class="tp"><span>Посмотреть</span><i>↘</i></span></a>`
    )
    .join("");

  const tools: [string, string][] = [
    ["Моделинг и сцены", "Cinema 4D · Houdini · ZBrush"],
    ["Материалы и рендер", "Substance 3D · Redshift"],
    ["Моушн", "After Effects"],
    ["Интерфейсы", "Figma"],
    ["AI", "Midjourney"],
    ["Всего в пайплайне", `${software.length} программ`],
  ];

  return `<main id="top">
  <section class="hero wrap" aria-labelledby="h1">
    <canvas class="glass" id="glass" aria-hidden="true"></canvas>
    <div class="mark" aria-hidden="true"><b id="markT"><span>NIKITA</span> <span>ISAEV</span></b></div>
    <div class="half hero-say" id="heroSay">
      <div><span class="lab lab-b">(${person.role} · ${person.nick})</span>
      <h1 class="big-say" id="h1">Привет, я Никита. Делаю интерфейсы, сайты и 3D. <span>А рутину отдаю AI, чтобы оставалось время на детали.</span></h1></div>
      <div class="r cta"><a class="pill" href="#contact">Написать мне</a><a class="pill ghost" href="#works">Посмотреть работы</a></div>
    </div>
    <nav class="tiles" aria-label="Услуги коротко">${tiles}</nav>
  </section>
  <template id="objTpl">${object}<div class="adtag"><b>3D-визуал</b><span>Кейс «Фотоника»</span></div></template>

  <section class="stmt wrap" aria-label="Обо мне">
    <span class="lab lab-b">(Немного обо мне)</span>
    <p class="big-say">В ${person.since}-м я увлёкся трёхмерной графикой, потом пошёл учиться на UX/UI. <span>В студии Chipsa начинал с интерфейсов, а потом полностью ушёл в 3D: делал мокапы, key visual для брендов и графику для презентаций.</span></p>
    <div class="place">
      <div>${person.location}<small>(работаю удалённо)</small></div>
      <div>С ${person.since} года<small>(в дизайне и 3D)</small></div>
    </div>
  </section>

  <section class="sig" id="signal" aria-labelledby="sigT">
    <div class="sig-in">
      <div>
        <span class="lab">(Как это бывает)</span>
        <h2 id="sigT">От первого сообщения до готовых файлов. <span>Что получится, понятно ещё до старта.</span></h2>
        <div class="sig-tabs" role="tablist" aria-label="Как это бывает">
          ${[
            ["Бриф", steps[0]!.text],
            ["Концепт и продакшн", `${steps[1]!.text} Дальше ${steps[2]!.text.charAt(0).toLowerCase()}${steps[2]!.text.slice(1)}`],
            ["Сдача", steps[3]!.text],
          ]
            .map(([t, d], i) => `<button class="sig-tab${i ? "" : " on"}" type="button" role="tab" aria-selected="${!i}"><b><i>0${i + 1}</i>${t}</b><span><em>${d}</em></span></button>`)
            .join("")}
        </div>
      </div>
      <div class="sig-cv"><canvas id="sigCv" aria-hidden="true"></canvas></div>
    </div>
  </section>

  <section id="services" aria-labelledby="sT">
    ${chapter("01", "sT", "Что я делаю")}
    <div class="wrap">${demos(all)}</div>
  </section>

  <section id="works" aria-labelledby="wT">
    ${chapter("02", "wT", "Мои работы")}
    ${worksList(all)}
  </section>
  <section class="reel" aria-label="Визуал и 3D">
    <div class="reel-h wrap"><span>(Кое-что из моего 3D и визуала)</span><span>(Листайте)</span></div>
    <div class="reel-row t" id="reelT"></div>
    <div class="reel-row b" id="reelB"></div>
  </section>

  <section id="tools" class="wrap" aria-labelledby="tlT">
    <div class="half plist"><span class="lab" id="tlT">(Чем я пользуюсь)</span><div class="r">${tools.map(([a, b]) => `<div class="pl"><span>${a}</span><span>${b}</span></div>`).join("")}</div></div>
  </section>

  <section id="process" class="stmt wrap" aria-labelledby="prT">
    <span class="lab lab-b" id="prT">(По шагам)</span>
    <p class="big-say">Так мы пройдём путь от брифа до сдачи.</p>
    <ol class="steps">${steps.map((s, i) => `<li><i>0${i + 1}</i><div><b>${s.title}</b><span>${s.text}</span></div></li>`).join("")}</ol>
  </section>

  <section id="faq" class="wrap" aria-labelledby="fqT">
    <div class="half"><span class="lab" id="fqT">(Часто спрашивают)</span><div class="r faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div>
  </section>

  <section class="fin wrap" aria-label="${person.name}">
    <p id="fin">Есть идея? <span class="dim">Напишите мне.</span></p>
  </section>

  <section id="contact" class="contact wrap" aria-labelledby="cT">
    <div class="ct-cols">
      <div id="cT">Связь<small>(${year})</small></div>
      <div><a href="${esc(telegram)}" target="_blank" rel="noopener">${roll(`${telegram.replace("https://", "")} ↗`)}</a><small>(Telegram)</small></div>
      <div><a href="mailto:${email}">${roll(email)}</a><small>(Почта)</small></div>
    </div>
    <div class="half">
      <p class="big-say ct-say">Расскажите, что хотите сделать. Если есть референсы и сроки, присылайте тоже. Отвечаю ${terms.reply.toLowerCase()}.</p>
      <form class="r form" id="form" data-email="${email}" novalidate>
        <div class="f"><label for="fName">Как вас зовут</label><input id="fName" autocomplete="name"></div>
        <div class="r2">
          <div class="f"><label for="fVia">Куда вам ответить</label><select id="fVia"><option>Telegram</option><option>Почта</option></select></div>
          <div class="f"><label for="fContact">Ник или адрес</label><input id="fContact" placeholder="@username"></div>
        </div>
        <div class="f"><label for="fLink">Сайт или референсы, если есть</label><input id="fLink" placeholder="сайт · Behance · Figma"></div>
        <fieldset class="opts"><legend class="fl">Что нужно</legend>${["3D и визуал", "UX/UI", "AI-дизайн", "Концепция", "Пока не знаю"]
          .map((o, i) => `<label class="opt"><input type="checkbox" id="o${i + 1}"><span>${o}</span></label>`)
          .join("")}</fieldset>
        <div class="f"><label for="fMsg">Расскажите о задаче</label><textarea id="fMsg" rows="3"></textarea></div>
        <input class="hp" id="fSite" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="sendrow"><button class="pill" type="submit">Отправить</button><a class="pill ghost" href="${esc(telegram)}" target="_blank" rel="noopener">Telegram ↗</a></div>
        <p class="fst" id="fst" role="status"></p>
      </form>
    </div>
  </section>
</main>`;
}

export const homeTop = () => `${preloader()}\n<div id="pv" aria-hidden="true"></div>\n\n${chrome()}`;

export const homeFooter = () =>
  `<footer class="foot wrap"><span>© ${new Date().getFullYear()} ${person.name}</span><span class="sec">Сделано Никитой · <i class="egg-sig" title="WISP">NΛ</i> · <a href="/links">Все мои ссылки</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Карта © участники OpenStreetMap</a></span><a href="#top">${roll("(Наверх)")}</a></footer>`;
