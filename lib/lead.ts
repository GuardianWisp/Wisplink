/** Заявка из формы «Написать мне»: проверка полей и текст для Telegram. */

export type Lead = {
  name: string;
  via: string;
  contact: string;
  link: string;
  needs: string;
  msg: string;
};

const cut = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/** Возвращает заявку или текст ошибки для посетителя. Скрытое поле `site` ловит простых спам-ботов. */
export function parseLead(input: unknown): { lead: Lead } | { error: string; silent?: boolean } {
  if (!input || typeof input !== "object") return { error: "Не получилось прочитать форму." };
  const data = input as Record<string, unknown>;
  if (typeof data.site === "string" && data.site.trim()) return { error: "", silent: true };
  const lead: Lead = {
    name: cut(data.name, 80),
    via: cut(data.via, 20),
    contact: cut(data.contact, 120),
    link: cut(data.link, 300),
    needs: cut(data.needs, 200),
    msg: cut(data.msg, 3000),
  };
  if (!lead.name || !lead.contact) return { error: "Напишите, как вас зовут и куда ответить." };
  return { lead };
}

const html = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function leadText(lead: Lead) {
  return [
    "<b>Новая заявка с сайта</b>",
    `Имя: ${html(lead.name)}`,
    `Ответить: ${html(lead.via || "—")}, ${html(lead.contact)}`,
    lead.needs && `Нужно: ${html(lead.needs)}`,
    lead.link && `Ссылка: ${html(lead.link)}`,
    lead.msg && `\n${html(lead.msg)}`,
  ]
    .filter(Boolean)
    .join("\n");
}
