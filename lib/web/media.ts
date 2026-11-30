import type { BlockItem, Project, SiteMockData } from "@/lib/projects";
import { esc, exists, isVideo } from "./html";

const mime = (src: string) => (src.endsWith(".webm") ? "video/webm" : "video/mp4");

/** Ролик, который играет, только пока виден. srcAlt — HEVC с прозрачностью для Safari. */
export function loopVideo(src: string, poster?: string, srcAlt?: string) {
  const head = `<video muted loop playsinline preload="none"${exists(poster) ? ` poster="${esc(poster)}"` : ""}`;
  if (!srcAlt) return `${head} src="${esc(src)}"></video>`;
  return `${head}><source src="${esc(srcAlt)}" type='video/quicktime; codecs="hvc1"'><source src="${esc(src)}" type="${mime(src)}"></video>`;
}

export function media(item: BlockItem, alt: string) {
  if (!exists(item.src)) return "";
  if (isVideo(item.src)) return loopVideo(item.src, item.poster, item.srcAlt);
  return `<img src="${esc(item.src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}

/** Скриншот сайта в рамке браузера или телефона. */
export function shot(domain: string | undefined, src: string, phone = false) {
  return `<div class="device shot${phone ? " ph" : ""}" aria-hidden="true"><div class="bar"><i></i><i></i><i></i><span>${esc(domain)}</span></div><img src="${esc(src)}" alt="" loading="lazy" decoding="async"></div>`;
}

/** Нарисованный макет сайта для проектов без скриншотов. */
export function siteMock(m: SiteMockData, domain?: string, phone = false) {
  const palette = Object.entries(m.palette ?? {})
    .filter(([, v]) => v)
    .map(([k, v]) => `--${k}:${v}`)
    .join(";");
  return (
    `<div class="device${phone ? " ph" : ""}" style="${esc(palette)}" aria-hidden="true"><div class="bar"><i></i><i></i><i></i><span>${esc(domain)}</span></div><div class="view"><div class="site">` +
    `<div class="sn"><b>${esc(m.brand)}</b><span>${esc(m.nav)}</span></div><div class="sh"><h4>${esc(m.head)}</h4><p>${esc(m.sub)}</p><span class="sb">${esc(m.button)}</span></div>` +
    (m.galleryTitle ? `<div class="st">${esc(m.galleryTitle)}</div><div class="sg"><i></i><i></i><i></i></div>` : "") +
    (m.rows?.length
      ? `<div class="st">${esc(m.listTitle)}</div><div class="sp">${m.rows.map((r) => `<div><span>${esc(r.name)}</span><span>${esc(r.value)}</span></div>`).join("")}</div>`
      : "") +
    (m.formTitle ? `<div class="sf"><span>${esc(m.formTitle)}</span><i></i><i></i><b>Отправить</b></div>` : "") +
    `</div></div></div>`
  );
}

/** Ролик, идущий как первый экран сайта. Файл подставляет скрипт: на небольших экранах берётся лёгкий. */
export function filmDevice(p: Project, opts: { still?: boolean; phone?: boolean } = {}) {
  const src = opts.phone ? p.heroPhone : p.hero;
  const poster = exists(p.heroPoster) ? p.heroPoster : p.cover;
  const m = p.mock ?? {};
  const picture = opts.still || !exists(src)
    ? `<img src="${esc(poster)}" alt="" decoding="async">`
    : opts.phone
      ? loopVideo(src, poster)
      : `<video data-auto="${esc(src)}"${exists(p.heroSmall) ? ` data-small="${esc(p.heroSmall)}"` : ""} poster="${esc(poster)}" muted loop playsinline preload="auto"></video>`;
  return (
    `<div class="device film${opts.phone ? " ph" : ""}" aria-hidden="true"><div class="bar"><i></i><i></i><i></i><span>${esc(p.domain)}</span></div><div class="fv">${picture}` +
    (m.head
      ? `<div class="fo"><div class="fn"><b>${esc(m.brand)}</b><span>${esc(m.nav)}</span></div><div class="fh"><h4>${esc(m.head)}</h4><p>${esc(m.sub)}</p>${m.button ? `<span class="sb">${esc(m.button)}</span>` : ""}</div></div>`
      : "") +
    `</div></div>`
  );
}

const objectItems = (p: Project) => p.blocks?.find((b) => b.layout === "objects")?.items?.filter((i) => exists(i.src)) ?? [];

function coverType(p: Project) {
  if (p.coverType) return p.coverType;
  return p.hero && isVideo(p.hero) ? "video" : "image";
}

/**
 * Обложка кейса. `still` — неподвижная версия для карточки, которая следует за курсором.
 * Возвращает пустую строку, если показать нечего.
 */
export function cover(p: Project, still = false): { html: string; className: string } {
  const type = coverType(p);
  const none = { html: "", className: "" };
  const pic = still && exists(p.cover) ? p.cover : p.hero;

  if (type === "objects") {
    const items = objectItems(p);
    if (!items.length) return none;
    const row = items
      .map((i) => `<figure>${still ? `<img src="${esc(i.poster)}" alt="" decoding="async">` : loopVideo(i.src!, i.poster, i.srcAlt)}<figcaption>${esc(i.label ?? i.caption)}</figcaption></figure>`)
      .join("");
    return { html: `<div class="ekb-row" aria-hidden="true">${row}</div>`, className: "" };
  }
  if (type === "film") return exists(p.hero) || exists(p.heroPoster) ? { html: filmDevice(p, { still }), className: "" } : none;
  if (type === "mock") return p.mock?.head ? { html: siteMock(p.mock, p.domain), className: "" } : none;
  if (!exists(p.hero) && !exists(p.cover)) return none;
  if (type === "video") {
    const wide = p.thumbFit === "cover" ? " wide" : "";
    const poster = exists(p.heroPoster) ? p.heroPoster : p.cover;
    const inner = still || !exists(p.hero)
      ? `<img src="${esc(exists(p.cover) ? p.cover : poster)}" alt="" decoding="async">`
      : `<video data-auto="${esc(p.hero)}" poster="${esc(poster)}" muted loop playsinline preload="auto"></video>`;
    return { html: `<div class="seq-cv${wide}" aria-hidden="true">${inner}</div>`, className: " seq" };
  }
  const src = exists(pic) ? pic : p.cover;
  if (type === "browser") return { html: shot(p.domain, src), className: "" };
  return { html: `<img class="gal-cv${still ? " pv" : ""}" src="${esc(src)}" alt="" decoding="async">`, className: " gal" };
}

/** Картинка карточки на странице «Работы». */
export function thumb(p: Project) {
  const src = exists(p.cover) ? p.cover : exists(p.hero) && !isVideo(p.hero) ? p.hero : "";
  if (!src) return p.mock?.head ? `<span class="wk-ph">${esc(p.mock.head)}</span>` : "";
  const type = coverType(p);
  const fit = p.thumbFit === "contain" ? "ct" : type === "browser" ? "sh" : "";
  const img = `<img class="${fit}" src="${esc(src)}" alt="" loading="lazy" decoding="async">`;
  return type === "video" && exists(p.hero) ? `${img}<video class="${fit}" data-src="${esc(p.hero)}" muted loop playsinline preload="none"></video>` : img;
}
