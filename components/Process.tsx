"use client";

import { useState } from "react";
import { useLocale } from "./LocaleProvider";

export default function Process() {
  const { t } = useLocale();
  const [active, setActive] = useState(0);
  const step = t.process.steps[active] ?? t.process.steps[0]!;

  return (
    <section className="container-studio pt-20">
      <div className="win">
        <div className="bar"><span>{t.process.eyebrow}</span></div>
        <div className="grid grid-cols-2 border-b border-line-strong sm:grid-cols-4">
          {t.process.steps.map((item, i) => (
            <button
              key={item.index}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className="step"
            >
              {item.index} {item.title}
            </button>
          ))}
        </div>
        <p className="min-h-[96px] p-5" aria-live="polite">{step.description}</p>
      </div>
    </section>
  );
}
