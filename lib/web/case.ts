import { marked } from "marked";
import { splitSections, type BlockItem, type CaseBlock, type GalleryImage, type Project } from "@/lib/projects";
import { esc, exists, isVideo, two } from "./html";
import { cover, filmDevice, loopVideo, media, shot, siteMock } from "./media";

/** Фильтры списка работ. Метки берутся из поля «Теги / услуги». */
export const filterLabels: [string, string][] = [["all", "Все"], ["visual", "Визуал"], ["site", "Сайты"], ["bot", "Боты"], ["order", "Заказы"]];

export function tags(p: Project): string[] {
  const found = new Set(
    p.services.map((s) => (/сайт|ux|ui|web/i.test(s) ? "site" : /бот/i.test(s) ? "bot" : /заказ/i.test(s) ? "order" : "visual"))
  );
  return found.size ? Array.from(found) : ["visual"];
}

export const isSoon = (p: Project) => p.stage === "soon";
export const kind = (p: Project) => [p.category, p.work || p.services.join(", ")].filter(Boolean).join(" · ");
export const statusOf = (p: Project) => p.status || (isSoon(p) ? "В разработке" : p.stage === "concept" ? "Концепт" : "Готово");

const stageLabel = (p: Project) =>
  p.stage === "soon" ? "Кейс в разработке" : p.stage === "concept" ? "Концепт" : p.stage === "demo" ? "Демо-кейс" : "Кейс";

function note(p: Project) {
  if (p.stage === "concept")
    return `<p class="cs-demo">${esc(p.note || "Это концепт: бренд придуман, а сайт настоящий — его можно открыть и собрать заказ.")}</p>`;
  if (p.stage === "soon")
    return `<p class="cs-demo cs-soon"><b>В разработке</b>${esc(p.note || "Кейс ещё в работе: здесь идея и первые экраны, финальная версия появится позже.")}</p>`;
  const text = p.note || (p.stage === "demo" ? "Это демо: пример того, каким может быть сайт для такого бизнеса." : "");
  return text ? `<p class="cs-demo">${esc(text)}</p>` : "";
}

const stage = (cls: string, caption: string | undefined, inner: string, style = "") =>
  `<div class="stage ${cls}"${style ? ` style="${esc(style)}"` : ""}>${caption ? `<span class="cap">(${esc(caption)})</span>` : ""}${inner}</div>`;

/** Чат бота или корзина из кадров блока с раскладкой mock (поле «Короткая подпись»: bot, me, kb, dish). */
function mockExtra(p: Project, block: CaseBlock) {
  const items = block.items ?? [];
  const brand = p.mock?.brand ?? p.title;
  if (items.some((i) => i.label === "bot" || i.label === "me")) {
    const chat = items
      .map((i) => {
        if (i.label === "kb")
          return `<div class="kb">${(i.text ?? "").split("|").map((k) => k.trim()).map((k) => `<span${k.startsWith("*") ? ' class="pick"' : ""}>${esc(k.replace(/^\*/, ""))}</span>`).join("")}</div>`;
        return `<div class="msg ${i.label === "me" ? "me" : "bot"}">${esc(i.text)}</div>`;
      })
      .join("");
    return stage("", "Бот", `<div class="phone" aria-hidden="true"><div class="ph-h"><i>${esc(p.title.charAt(0))}</i><div>${esc(block.title)}<small>онлайн</small></div></div><div class="chat">${chat}</div><div class="ph-f">Сообщение…</div></div>`);
  }
  const dishes = items.filter((i) => i.label === "dish");
  if (dishes.length)
    return stage(
      "",
      "Меню и заказ",
      `<div class="shop" aria-hidden="true"><div class="shop-h"><b>${esc(brand)}</b></div>${dishes
        .map((d, k) => `<div class="dish"><i>${two(k + 1)}</i><div>${esc(d.caption)}<small>${esc(d.text)}</small></div></div>`)
        .join("")}</div>`
    );
  return p.mock ? stage("", "Компьютер", siteMock(p.mock, p.domain)) : "";
}

/** Разметка блока с медиа; пустая строка, если показывать нечего. */
function blockBody(p: Project, block: CaseBlock): string {
  const all = block.items ?? [];
  const items = all.filter((i) => exists(i.src));
  const alt = (i: BlockItem) => (i.caption ? `${p.title} — ${i.caption}` : p.title);
  const wrap = (cls: string, inner: string) => (inner ? `<div class="${cls}">${inner}</div>` : "");

  switch (block.layout) {
    case "rows":
    case "rows-light": {
      const rows = new Map<number, BlockItem[]>();
      items.forEach((item, i) => {
        const key = item.row ?? i + 1000;
        rows.set(key, [...(rows.get(key) ?? []), item]);
      });
      const list = Array.from(rows.values());
      return wrap(
        `cs-gal${block.layout === "rows-light" ? " gal-light" : ""}`,
        list
          .map((row, k) =>
            wrap(
              `gal-row${row.length === 1 ? " one" : k === list.length - 1 ? " tall" : ""}`,
              row.map((i) => stage(`gl${i.ratio ? " fit" : ""}`, i.caption, media(i, alt(i)), i.ratio ? `aspect-ratio:${i.ratio}` : "")).join("")
            )
          )
          .join("")
      );
    }
    case "sequence":
    case "sequence-wide":
      return wrap("cs-seq", items.map((i) => stage(`sq${block.layout === "sequence-wide" ? " wide" : ""}`, i.caption, media(i, alt(i)))).join(""));
    case "wide":
      return wrap("cs-wide", items.map((i) => stage("sq wide", i.caption, media(i, alt(i)))).join(""));
    case "objects":
      return wrap("cs-objs", items.map((i) => stage("ob", i.caption, loopVideo(i.src!, i.poster, i.srcAlt))).join(""));
    case "catalog":
      return wrap("cs-cat", items.map((i) => `<figure${i.wide ? ' class="w"' : ""}>${media(i, i.caption ?? p.title)}<figcaption>${esc(i.caption)}</figcaption></figure>`).join(""));
    case "film": {
      const phone = exists(p.heroPhone) ? stage("run dk", "Телефон", filmDevice(p, { phone: true })) : "";
      const stills = wrap("stills", items.map((i) => stage("dk", i.caption, media(i, alt(i)))).join(""));
      return wrap(`cs-film${phone ? "" : " nophone"}`, phone + stills);
    }
    case "screens":
      return wrap(
        "cs-shots real",
        items.map((i) => stage(i.phone ? "run" : "wide", i.caption, shot(p.domain, i.src!, i.phone))).join("")
      );
    case "phones":
      return wrap("cs-phones", items.map((i) => stage("", i.caption, shot(p.domain, i.src!, true))).join(""));
    case "reviews":
      return wrap("cs-revs", all.filter((i) => i.text).map((i) => `<figure class="quote"><blockquote>«${esc(i.text)}»</blockquote><figcaption>— ${esc(i.caption)}</figcaption></figure>`).join(""));
    case "mock":
      return p.mock ? wrap("cs-shots", stage("run", "Телефон", siteMock(p.mock, p.domain, true)) + mockExtra(p, block)) : "";
    default:
      return "";
  }
}

/** Проекты без блоков (старый формат: «Рендеры» и «Процесс») показываются колонками в своих пропорциях. */
function gallery(p: Project, images: GalleryImage[]) {
  const cells = images
    .map((image) => (typeof image === "string" ? image : image.src))
    .filter(exists)
    .map((src, i) => `<div class="stage">${isVideo(src) ? loopVideo(src) : media({ src }, `${p.title} — ${i + 1}`)}</div>`)
    .join("");
  return cells ? `<div class="cs-masonry">${cells}</div>` : "";
}

export const caseCount = (all: Project[], p: Project) =>
  `Кейс ${two(all.findIndex((x) => x.slug === p.slug) + 1)} / ${two(all.length)}`;

export function caseSheet(p: Project, content: string, all: Project[]) {
  const next = all[(all.findIndex((x) => x.slug === p.slug) + 1) % all.length]!;
  let n = 0;
  const num = () => `(${two(++n)})`;

  const facts = (
    [
      ["Ниша", p.category],
      ["Что сделали", p.work || p.services.join(", ")],
      ["Город", p.city],
      ["Статус", p.status],
      ["Год", p.year],
      ["Клиент", p.client],
    ] as [string, string | undefined][]
  ).filter(([, v]) => v).slice(0, 4);

  const top = cover(p);
  let html =
    `<header class="cs-hero"><span class="lab lab-b">(${stageLabel(p)}${p.category ? ` · ${esc(p.category)}` : ""})</span><h2 id="caseT">${esc(p.title)}</h2>` +
    (p.summary ? `<p class="big-say cs-sub">${esc(p.summary)}</p>` : "") +
    note(p) +
    `<div class="cs-meta">${facts.map(([k, v]) => `<div><small>${k}</small>${esc(v)}</div>`).join("")}</div></header>` +
    (top.html ? `<div class="cs-cover run${top.className}"${p.coverColor ? ` style="background:${esc(p.coverColor)}"` : ""}>${top.html}</div>` : "");

  const sections = splitSections(content);
  const chips = p.chips?.length ? p.chips : p.software;
  const chipList = chips.length ? `<ul class="chips">${chips.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : "";
  const chipsAt = Math.min(1, sections.length - 1);
  sections.forEach((section, i) => {
    html += `<section class="cs-sec half"><span class="lab">${num()}${section.title ? ` ${esc(section.title)}` : ""}</span><div class="r"><div class="cs-md">${marked.parse(section.body, { async: false })}</div>${i === chipsAt ? chipList : ""}</div></section>`;
  });
  if (!sections.length && chipList) html += `<section class="cs-sec half"><span class="lab">${num()} Что входило</span><div class="r">${chipList}</div></section>`;

  let numbered = false;
  const blocks = (p.blocks ?? []).map((block) => ({ block, body: blockBody(p, block) })).filter((b) => b.body);
  for (const { block, body } of blocks) {
    const label = numbered ? `(${esc(block.title)})` : `${num()} ${esc(block.title)}`;
    numbered = true;
    html += `<section class="cs-sec"><span class="lab lab-b">${label}</span>${body}</section>`;
  }
  if (!blocks.length) {
    for (const [title, images] of [["Кадры", p.renders], ["Процесс", p.process]] as const) {
      const body = gallery(p, images);
      if (body) html += `<section class="cs-sec"><span class="lab lab-b">${num()} ${title}</span>${body}</section>`;
    }
  }

  if (p.was && p.now)
    html += `<section class="cs-sec half"><span class="lab">${num()} Было → стало</span><div class="r ba2 cs-ba"><p><b>(Было)</b>${esc(p.was)}</p><p><b>(Стало)</b>${esc(p.now)}</p></div></section>`;
  if (p.gives?.length)
    html += `<section class="cs-sec"><span class="lab lab-b">${num()} Что это даёт</span><ol class="steps">${p.gives.map((g, k) => `<li><i>${two(k + 1)}</i><div><b>${esc(g.title)}</b><span>${esc(g.text)}</span></div></li>`).join("")}</ol></section>`;

  const question =
    p.stage === "concept" || p.stage === "demo" || isSoon(p)
      ? "Хотите такой же для своего проекта?"
      : tags(p).includes("site") ? "Нужен похожий сайт?" : "Нужен похожий визуал?";
  html +=
    `<section class="cs-cta"><p class="big-say">${question}</p><div class="cta"><a class="pill" href="#contact">Обсудить проект</a>` +
    (p.url ? `<a class="pill ghost" href="${esc(p.url)}" target="_blank" rel="noopener">Открыть сайт ↗</a>` : "") +
    `</div></section><a class="cs-next" href="/work/${esc(next.slug)}"><span class="lab">(Следующий кейс)</span><span class="nm">${esc(next.title)} →</span></a>`;
  return html;
}
