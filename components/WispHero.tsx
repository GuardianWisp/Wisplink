"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createWisp, supportsHtmlInCanvas, type Wisp, type WispParams } from "@/lib/wisp/engine";
import { useLocale } from "./LocaleProvider";

const SLIDERS = ["turb", "glow", "speed", "warp"] as const;

function Roles({ roles }: { roles: string[] }) {
  const [text, setText] = useState(roles[0] ?? "");

  useEffect(() => {
    setText(roles[0] ?? "");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let role = 0;
    let length = roles[0]?.length ?? 0;
    let step = -1;
    let wait = 24;
    const id = window.setInterval(() => {
      if (wait) { wait--; return; }
      length += step;
      setText((roles[role] ?? "").slice(0, length));
      if (length <= 0) { step = 1; role = (role + 1) % roles.length; }
      else if (step > 0 && length >= (roles[role]?.length ?? 0)) { step = -1; wait = 24; }
    }, 70);
    return () => window.clearInterval(id);
  }, [roles]);

  return (
    <p className="role">
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{roles.join(" / ")}</span>
    </p>
  );
}

export default function WispHero({ image, imageAlt }: { image?: string; imageAlt?: string }) {
  const { t } = useLocale();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Wisp | null>(null);
  const params = useRef<WispParams>({ turb: 55, glow: 60, speed: 40, warp: 50 });
  const [values, setValues] = useState<WispParams>(params.current);
  const [supported, setSupported] = useState(false);
  const [failed, setFailed] = useState(false);
  const [noWebgl, setNoWebgl] = useState(false);
  const [inCanvas, setInCanvas] = useState(false);

  useEffect(() => {
    const engine = createWisp(canvasRef.current!, stageRef.current!, params, () => {
      setFailed(true);
      setInCanvas(false);
    });
    if (!engine) { setNoWebgl(true); return; }
    engineRef.current = engine;
    if (supportsHtmlInCanvas()) {
      setSupported(true);
      setInCanvas(true);
    }
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // после того как React переложил линзу, сообщаем об этом движку
  useEffect(() => {
    engineRef.current?.setLens(inCanvas ? lensRef.current : null);
  }, [inCanvas]);

  const update = (key: keyof WispParams, value: number) => {
    params.current = { ...params.current, [key]: value };
    setValues(params.current);
    engineRef.current?.redraw();
  };

  const h = t.wisp;
  const status = noWebgl ? h.noWebgl : failed ? h.failed : !supported ? h.unsupported : inCanvas ? h.on : h.off;

  const lens = (
    <div className="lens" ref={lensRef}>
      <div>
        <p className="who">{t.about.heading}</p>
        <h1>Wisp<i>link</i></h1>
        <Roles roles={t.hero.roles} />
      </div>
      <div>
        <p className="intro">{t.hero.paragraph1} {t.hero.paragraph2}</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/#work" className="btn btn-go">{h.viewWork}</Link>
          <Link href="/contact" className="btn">{h.discuss}</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-studio">
      <div className="bento">
        <div className="win flex flex-col">
          <div className="bar"><span>Wisp Viewer</span></div>
          <div className={`stage ${noWebgl ? "stage-static" : ""}`} ref={stageRef}>
            <canvas ref={canvasRef} aria-hidden={inCanvas ? undefined : true}>
              {inCanvas ? lens : null}
            </canvas>
            {inCanvas ? null : lens}
          </div>
        </div>

        <div className="side">
          <div className="win">
            <div className="bar"><span>Wisp Simulator</span></div>
            <div className="grid gap-2 p-3.5">
              {SLIDERS.map((key) => (
                <div key={key}>
                  <label htmlFor={`wisp-${key}`} className="block text-center text-[13px] font-medium">
                    ☆*” {h.sliders[key]} ”*☆
                  </label>
                  <input
                    id={`wisp-${key}`}
                    className="slider"
                    type="range"
                    min={0}
                    max={100}
                    value={values[key]}
                    style={{ "--p": `${values[key]}%` } as React.CSSProperties}
                    onChange={(e) => update(key, Number(e.target.value))}
                  />
                </div>
              ))}
              <div className="flex items-center justify-between gap-2 border-t border-dashed border-line-strong pt-2.5 text-[11px] text-muted">
                <span aria-live="polite">HTML-in-Canvas: {status}</span>
                <button
                  type="button"
                  className="chip"
                  disabled={!supported || failed}
                  aria-pressed={inCanvas}
                  onClick={() => setInCanvas((v) => !v)}
                >
                  {inCanvas ? h.toggleOn : h.toggleOff}
                </button>
              </div>
            </div>
          </div>

          {/* картинка из CMS «Главная страница»; без неё — градиентная панель */}
          {image ? (
            <div className="pane duotone min-h-[220px] flex-1">
              <Image src={image} alt={imageAlt || t.about.portraitAlt} fill priority sizes="(max-width: 760px) 100vw, 290px" className="object-cover" />
            </div>
          ) : (
            <div className="pane flex min-h-[200px] flex-1 items-center justify-center p-4 text-center text-sm text-muted">
              {h.hint}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
