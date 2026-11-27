"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "./LocaleProvider";

/** Декоративная боковая панель: один статичный кадр процедурного «мрамора». */
export default function MarblePanel() {
  const { t } = useLocale();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    if (!canvas.offsetParent) return; // скрыта на узких экранах
    const w = (canvas.width = 230);
    const h = (canvas.height = 660);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const image = ctx.createImageData(w, h);
    const hash = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const noise = (a: number, b: number) => {
      const i = Math.floor(a);
      const j = Math.floor(b);
      let u = a - i;
      let v = b - j;
      u *= u * (3 - 2 * u);
      v *= v * (3 - 2 * v);
      return (
        (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) +
        (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
      );
    };
    const fbm = (a: number, b: number) => {
      let sum = 0;
      let k = 0.5;
      for (let o = 0; o < 5; o++) {
        sum += k * noise(a, b);
        a *= 2.03;
        b *= 2.03;
        k *= 0.5;
      }
      return sum;
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const a = x / 90;
        const b = y / 130;
        const q = fbm(a, b);
        const p = fbm(a + 3 * q, b + 2 * fbm(a + 5, b + 1));
        const m =
          Math.pow(Math.max(0, 1 - Math.abs(p - 0.5) * 7), 2) *
          Math.min(1, Math.max(0, (fbm(a * 0.7 + 9, b * 0.7) - 0.38) * 5));
        const i = (y * w + x) * 4;
        image.data[i] = 3 + m * 34;
        image.data[i + 1] = 8 + m * 214;
        image.data[i + 2] = 6 + m * 138;
        image.data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }, []);

  return (
    <aside className="pane marble">
      <canvas ref={ref} aria-hidden="true" />
      <svg className="orbit" viewBox="0 0 170 170" aria-hidden="true">
        <path id="ring-path" d="M85 15a70 70 0 1 1-.1 0" fill="none" />
        <text><textPath href="#ring-path" textLength="434">{t.wisp.ring}</textPath></text>
      </svg>
      <i className="spark" aria-hidden="true" />
      <p>{t.wisp.since}</p>
    </aside>
  );
}
