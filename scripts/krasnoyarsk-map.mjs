/**
 * Собирает карту Красноярска для прелоадера из данных OpenStreetMap: Енисей и другие водоёмы, реки, главные улицы.
 *
 *   node scripts/krasnoyarsk-map.mjs                     скачать данные и записать site/krasnoyarsk.svg
 *   node scripts/krasnoyarsk-map.mjs --input data.json   взять уже скачанный ответ Overpass
 *   … --out файл.svg                                     записать в другой файл
 *
 * Данные © участники OpenStreetMap, лицензия ODbL. Подпись об этом есть в прелоадере.
 */
import fs from "node:fs";

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const out = arg("--out") ?? "site/krasnoyarsk.svg";

const box = { s: 55.95, w: 92.68, n: 56.11, e: 93.12 };
const query = `[out:json][timeout:120][bbox:${box.s},${box.w},${box.n},${box.e}];
(way["natural"="water"];relation["natural"="water"];way["waterway"="riverbank"];way["waterway"="river"];
way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"];);out geom;`;

/* публичные серверы из списка https://wiki.openstreetmap.org/wiki/Overpass_API; любой из них бывает перегружен */
const servers = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const ROUNDS = 2;

async function load() {
  const input = arg("--input");
  if (input) return JSON.parse(fs.readFileSync(input, "utf8"));
  for (let round = 1; round <= ROUNDS; round++) {
    if (round > 1) {
      console.log("Жду минуту и пробую ещё раз…");
      await new Promise((resolve) => setTimeout(resolve, 60_000));
    }
    for (const url of servers) {
      try {
        console.log(`Запрашиваю ${new URL(url).host}, это может занять пару минут…`);
        const res = await fetch(url, {
          method: "POST",
          headers: { "User-Agent": "wisplink-preloader-map/1.0 (https://github.com/GuardianWisp/Wisplink)" },
          body: new URLSearchParams({ data: query }),
          signal: AbortSignal.timeout(180_000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (data.remark) throw new Error(data.remark); // сервер оборвал запрос и вернул только часть данных
        return data;
      } catch (error) {
        console.warn(`Не получилось: ${error.message}${error.cause ? ` (${error.cause.code ?? error.cause.message})` : ""}`);
      }
    }
  }
  throw new Error("Серверы OpenStreetMap не ответили. Попробуйте позже.");
}

/* равнопромежуточная проекция: на такой площади искажения незаметны */
const W = 1200;
const squeeze = Math.cos((((box.s + box.n) / 2) * Math.PI) / 180);
const scale = W / ((box.e - box.w) * squeeze);
const H = Math.round((box.n - box.s) * scale);
const project = ({ lat, lon }) => [(lon - box.w) * squeeze * scale, (box.n - lat) * scale];

/* куски линии, которые попадают в кадр (с одной точкой за краем, чтобы линия доходила до него) */
function visible(points) {
  const inside = ([x, y]) => x >= 0 && x <= W && y >= 0 && y <= H;
  const parts = [];
  let part = [];
  points.forEach((point, i) => {
    if ([points[i - 1], point, points[i + 1]].some((p) => p && inside(p))) part.push(point);
    else if (part.length) { parts.push(part); part = []; }
  });
  if (part.length) parts.push(part);
  return parts;
}

/* упрощение Дугласа — Пекера */
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0], [bx, by] = points[points.length - 1];
  const dx = bx - ax, dy = by - ay, length = dx * dx + dy * dy;
  let far = 0, index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const t = length ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length)) : 0;
    const d = Math.hypot(x - ax - t * dx, y - ay - t * dy);
    if (d > far) { far = d; index = i; }
  }
  if (far <= tolerance) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

function path(lines, tolerance) {
  let d = "";
  for (const line of lines) {
    const points = simplify(line, tolerance).map(([x, y]) => [Math.round(x), Math.round(y)]);
    const steps = [];
    for (let i = 1; i < points.length; i++) {
      const step = [points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]];
      if (step[0] || step[1]) steps.push(step.join(" "));
    }
    if (steps.length) d += `M${points[0].join(" ")}l${steps.join(" ")}`;
  }
  return d;
}

function layer(tags = {}) {
  if (tags.natural === "water" || tags.waterway === "riverbank") return "water";
  if (tags.waterway === "river") return "river";
  if (/^(motorway|trunk|primary)$/.test(tags.highway)) return "road";
  if (/^(secondary|tertiary)$/.test(tags.highway)) return "street";
}

const data = await load();
const layers = { street: [], road: [], river: [], water: [] };
for (const element of data.elements ?? []) {
  const name = layer(element.tags);
  if (!name) continue;
  const shapes = element.type === "relation" ? (element.members ?? []).map((m) => m.geometry) : [element.geometry];
  for (const shape of shapes) {
    if (shape) layers[name].push(...visible(shape.filter(Boolean).map(project)));
  }
}
if (!layers.water.length) throw new Error("В ответе нет водоёмов, без Енисея карту не сохраняю.");

/* чем грубее упрощение, тем легче главная страница */
const LIMIT = 150 * 1024;
let svg;
for (let tolerance = 0.8; tolerance <= 4; tolerance += 0.4) {
  const paths = Object.entries(layers)
    .map(([name, lines]) => `<path class="${name}" d="${path(lines, tolerance)}"/>`)
    .join("\n");
  svg = `<svg class="pmap-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" fill="none">\n${paths}\n</svg>\n`;
  if (svg.length <= LIMIT) break;
}
fs.writeFileSync(out, svg);
console.log(`Готово: ${out}, ${Math.round(svg.length / 1024)} КБ, линий: ${Object.values(layers).reduce((n, l) => n + l.length, 0)}.`);
