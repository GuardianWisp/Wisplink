import fs from "fs";
import path from "path";

export const esc = (value: unknown) =>
  String(value ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export const two = (n: number) => String(n).padStart(2, "0");

export const isVideo = (src: string) => /\.(mp4|webm|mov)$/i.test(src);

/** Есть ли файл: пути из /admin могут вести на ещё не загруженные картинки. */
export function exists(src?: string): src is string {
  if (!src) return false;
  if (!src.startsWith("/")) return true;
  return fs.existsSync(path.join(process.cwd(), "public", decodeURI(src)));
}

/** Ссылка с «перекатывающейся» подписью, как в меню и подвале. */
export const roll = (text: string) => `<span class="roll"><span data-t="${esc(text)}">${esc(text)}</span></span>`;
