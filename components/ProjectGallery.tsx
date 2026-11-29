"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import RenderPlaceholder from "./RenderPlaceholder";
import type { GalleryImage } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

type Item = { src: string; xl: boolean };

const ease = [0.16, 1, 0.3, 1] as const;
/** Пропорции, пока файл ещё не загрузился. */
const FALLBACK_RATIO = 16 / 9;

/**
 * Раскладывает кадры рядами без кадрирования: ширина каждого пропорциональна
 * соотношению сторон, поэтому высоты в ряду совпадают. Первый горизонтальный
 * кадр и кадры с size: "xl" занимают весь ряд.
 */
function layoutRows(items: Item[], ratios: Record<string, number>) {
  const rows: number[][] = [];
  let row: number[] = [];
  let sum = 0;
  const flush = () => {
    if (row.length) rows.push(row);
    row = [];
    sum = 0;
  };
  items.forEach((item, i) => {
    const ratio = ratios[item.src] ?? FALLBACK_RATIO;
    const solo = item.xl || (i === 0 && ratio >= 1.5);
    if (solo) flush();
    row.push(i);
    sum += ratio;
    if (solo || sum >= 2.2) flush();
  });
  flush();

  const cells: { width: string; ratio: number }[] = [];
  for (const indexes of rows) {
    const list = indexes.map((i) => ratios[items[i]!.src] ?? FALLBACK_RATIO);
    const total = list.reduce((x, y) => x + y, 0);
    indexes.forEach((i, n) => {
      cells[i] = {
        ratio: list[n]!,
        width: `calc((100% - ${(indexes.length - 1) * 10}px) * ${(list[n]! / total).toFixed(5)} - 0.5px)`,
      };
    });
  }
  return cells;
}

export default function ProjectGallery({
  title,
  images,
  kind,
}: {
  title: string;
  images: GalleryImage[];
  kind: "render" | "process";
}) {
  const { t } = useLocale();
  const items = useMemo<Item[]>(
    () =>
      images.map((image) =>
        typeof image === "string"
          ? { src: image, xl: false }
          : { src: image.src, xl: image.size === "xl" }
      ),
    [images]
  );
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const cells = layoutRows(items, ratios);
  const kindLabel = kind === "render" ? t.gallery.render : t.gallery.process;
  const kindAlt = kind === "render" ? t.gallery.renderAlt : t.gallery.processAlt;
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const next = useCallback(() => {
    setOpenIndex((i) => (i === null ? null : (i + 1) % items.length));
  }, [items.length]);
  const prev = useCallback(() => {
    setOpenIndex((i) =>
      i === null ? null : (i - 1 + items.length) % items.length
    );
  }, [items.length]);

  useEffect(() => {
    if (openIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [openIndex, close, next, prev]);

  if (items.length === 0) return null;

  const current = openIndex !== null ? items[openIndex] : null;

  return (
    <>
      <div className="case-media">
        {items.map((item, index) => {
          const cell = cells[index]!;
          return (
            <button
              key={`${item.src}-${index}`}
              type="button"
              className="case-cell"
              onClick={() => setOpenIndex(index)}
              style={
                {
                  "--w": cell.width,
                  // вертикальные кадры не растягиваем выше экрана
                  maxWidth: `calc(86vh * ${cell.ratio.toFixed(4)})`,
                } as React.CSSProperties
              }
            >
              <RenderPlaceholder
                src={item.src}
                alt={`${title} — ${kindAlt} ${index + 1}`}
                label={`${title} — ${kindLabel}`}
                index={String(index + 1).padStart(2, "0")}
                natural
                onRatio={(ratio) =>
                  setRatios((prev) =>
                    prev[item.src] === ratio ? prev : { ...prev, [item.src]: ratio }
                  )
                }
                className="cursor-zoom-in"
              />
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {current && openIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-paper"
            role="dialog"
            aria-modal="true"
            aria-label={`${title} — ${t.gallery.imagesView}`}
            onClick={close}
          >
            <div className="flex items-center justify-between px-6 py-5 md:px-12 md:py-8">
              <span className="label">
                {String(openIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")} —{" "}
                {kindLabel}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label={t.gallery.closeView}
                className="chip"
              >
                {t.gallery.close}
              </button>
            </div>

            <div
              className="relative flex flex-1 items-center justify-center px-4 pb-8 md:px-16 md:pb-16"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={prev}
                aria-label={t.gallery.prevImage}
                className="label absolute left-2 top-1/2 z-10 hidden -translate-y-1/2 border border-ink bg-paper px-3 py-3 transition-colors duration-300 hover:bg-ink hover:text-paper md:left-6 md:block"
              >
                ←
              </button>

              <motion.div
                key={openIndex}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease }}
                className="h-full w-full max-w-6xl"
              >
                <RenderPlaceholder
                  src={current.src}
                  alt={`${title} — ${kindAlt} ${openIndex + 1}`}
                  label={`${title} — ${kindLabel}`}
                  index={String(openIndex + 1).padStart(2, "0")}
                  aspect="wide"
                  static
                  className="h-[62vh] w-full md:h-[76vh]"
                />
              </motion.div>

              <button
                type="button"
                onClick={next}
                aria-label={t.gallery.nextImage}
                className="label absolute right-2 top-1/2 z-10 hidden -translate-y-1/2 border border-ink bg-paper px-3 py-3 transition-colors duration-300 hover:bg-ink hover:text-paper md:right-6 md:block"
              >
                →
              </button>
            </div>

            <div className="flex items-center justify-center gap-4 pb-8 md:hidden">
              <button
                type="button"
                onClick={prev}
                aria-label={t.gallery.prevImage}
                className="chip"
              >
                {t.gallery.back}
              </button>
              <button
                type="button"
                onClick={next}
                aria-label={t.gallery.nextImage}
                className="chip"
              >
                {t.gallery.forward}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
