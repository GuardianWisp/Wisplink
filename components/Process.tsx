"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale } from "./LocaleProvider";

/** Сплошной блок во всю ширину: этапы строками слева, картинка из CMS справа. */
export default function Process({ image, imageAlt }: { image?: string; imageAlt?: string }) {
  const { t } = useLocale();
  const [active, setActive] = useState(0);
  const step = t.process.steps[active] ?? t.process.steps[0]!;

  return (
    <section className="slab sec-gap">
      <div className="container-studio grid items-center gap-10 py-16 md:grid-cols-2 md:py-28">
        <div>
          <h2 className="section-title">{t.process.eyebrow}</h2>
          <ol className="mt-9">
            {t.process.steps.map((item, i) => (
              <li key={item.index}>
                <button type="button" className="step" aria-expanded={i === active} onClick={() => setActive(i)}>
                  <small>{item.index}</small>
                  <span>
                    <b>{item.title}</b>
                    {i === active && <em>{item.description}</em>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        {/* картинка задаётся в /admin → «Главная страница»; без неё — номер этапа */}
        {image ? (
          <div className="pane duotone relative aspect-square">
            <Image src={image} alt={imageAlt || t.about.portraitAlt} fill sizes="(max-width: 768px) 100vw, 600px" className="object-cover" />
          </div>
        ) : (
          <div className="step-figure" aria-hidden="true">{step.index}</div>
        )}
      </div>
    </section>
  );
}
