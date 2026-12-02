import { leadText, parseLead } from "@/lib/lead";

export const dynamic = "force-dynamic";

/* Не больше 5 заявок за 10 минут с одного адреса. Счётчик живёт в памяти одного экземпляра: от случайного повтора и простого спама хватает. */
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW)) hits.delete(key);
  return recent.length > LIMIT;
}

const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  /* форму принимаем только с этого же сайта */
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return reply(403, { ok: false, error: "Запрос не с этого сайта." });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  /* без ключей форма остаётся прежней: страница откроет письмо */
  if (!token || !chat) return reply(503, { ok: false, reason: "not-configured" });

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  if (tooMany(ip)) return reply(429, { ok: false, error: "Слишком много заявок подряд. Попробуйте позже или напишите в Telegram." });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return reply(400, { ok: false, error: "Не получилось прочитать форму." });
  }
  const parsed = parseLead(input);
  if ("error" in parsed) return parsed.silent ? reply(200, { ok: true }) : reply(400, { ok: false, error: parsed.error });

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: leadText(parsed.lead), parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("lead: Telegram answered", res.status);   /* ключ и текст заявки в журнал не пишем */
      return reply(502, { ok: false, reason: "telegram" });
    }
  } catch {
    console.error("lead: Telegram unreachable");
    return reply(502, { ok: false, reason: "telegram" });
  }
  return reply(200, { ok: true });
}
