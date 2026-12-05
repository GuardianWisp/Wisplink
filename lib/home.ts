import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "content/home.json");

export type HomeSettings = {
  image?: string;
  alt?: string;
  /** Блок «Сейчас» на странице «Обо мне»: пары «подпись и текст». Пустой список — стандартный текст. */
  now?: { label?: string; text?: string }[];
  /** Дата последнего обновления блока «Сейчас», ГГГГ-ММ-ДД. */
  nowDate?: string;
  /** Блок «Мой стол»: предметы с подписью, названием, заметкой и фото. Пусто — блок скрыт. */
  desk?: { label?: string; name?: string; note?: string; image?: string }[];
};

/** Homepage hero image, set via the CMS "Главная страница" singleton — empty until uploaded. */
export function getHomeSettings(): HomeSettings {
  if (!fs.existsSync(filePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as HomeSettings;
  } catch {
    return {};
  }
}
