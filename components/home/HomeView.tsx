"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { email, social } from "@/data/social";
import { homeWorks, reelRows, type HomeWork, type ReelItem } from "@/data/home";
import { homeCopy } from "@/lib/home-copy";
import StarStage from "./StarStage";
import "./home.css";

type Copy = (typeof homeCopy)["ru"];

const Spark = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M7 0C7.6 4.4 9.6 6.4 14 7C9.6 7.6 7.6 9.6 7 14C6.4 9.6 4.4 7.6 0 7C4.4 6.4 6.4 4.4 7 0Z" fill="currentColor" />
  </svg>
);

function Header({ c }: { c: Copy }) {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const links: [string, string][] = [
    ["#work", c.nav.works],
    ["#experiments", c.nav.experiments],
    ["#assets", c.nav.assets],
    ["/about", c.nav.about],
    ["/blog", c.nav.blog],
    ["/contact", c.nav.contact],
  ];

  return (
    <header
      className="wl-header wl-pad"
      onBlur={(e) => {
        /* tabbing out of the open menu closes it instead of moving behind it */
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Link href="/" className="wl-logo" onClick={() => setOpen(false)}>
        <Spark />
        Wisplink
      </Link>
      <button ref={button} type="button" className={`wl-burger${open ? " is-open" : ""}`} aria-expanded={open} aria-controls="wl-menu" aria-label={open ? c.close : c.menu} onClick={() => setOpen((v) => !v)}>
        <i />
        <i />
      </button>
      {open && (
        <div id="wl-menu" className="wl-menu">
          <nav>
            {links.map(([href, name], i) => (
              <Link key={href} ref={i === 0 ? first : undefined} href={href} onClick={() => setOpen(false)}>
                {name}
              </Link>
            ))}
          </nav>
          <div className="wl-lang" role="group" aria-label="Language">
            {(["ru", "en"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={locale === l} onClick={() => setLocale(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function Marquee({ title, index }: { title: string; index: string }) {
  return (
    <div className="wl-marquee">
      <h2 className="wl-sr">{title}</h2>
      <div className="wl-marquee-index" aria-hidden="true">({index})</div>
      <div className="wl-marquee-window" aria-hidden="true">
        <div className="wl-marquee-track">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i}>
              <b>{title}</b>
              <small>({index}) Wisplink</small>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function WorkRows() {
  const { locale } = useLocale();
  const [hover, setHover] = useState<HomeWork | null>(null);
  const float = useRef<HTMLDivElement>(null);

  const follow = (e: React.PointerEvent) => {
    if (float.current) float.current.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 80}px, 0) rotate(-3deg)`;
  };

  return (
    <div className="wl-rows wl-pad" onPointerMove={follow} onPointerLeave={() => setHover(null)}>
      <ul>
        {homeWorks.map((work) => {
          const inner = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="wl-row-thumb" src={work.preview} alt="" loading="lazy" />
              <span className="wl-row-name">{work.name[locale]}</span>
              <span className="wl-row-meta">
                <span>{work.note[locale]}</span>
                <span className="wl-nowrap">({work.tag[locale]})</span>
              </span>
            </>
          );
          return (
            <li key={work.id} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(work)}>
              {!work.href ? (
                <div className="wl-row">{inner}</div>
              ) : work.href.startsWith("http") ? (
                <a className="wl-row is-link" href={work.href} target="_blank" rel="noreferrer noopener">{inner}</a>
              ) : (
                <Link className="wl-row is-link" href={work.href}>{inner}</Link>
              )}
            </li>
          );
        })}
      </ul>
      <div ref={float} className={`wl-float${hover ? " is-on" : ""}`} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {hover && <img src={hover.preview} alt="" />}
      </div>
    </div>
  );
}

function ReelMedia({ item }: { item: ReelItem }) {
  const { locale } = useLocale();
  const video = useRef<HTMLVideoElement>(null);
  const ratio = { aspectRatio: `${item.width} / ${item.height}` };

  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) el.play().catch(() => undefined);
      else el.pause();
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  if (item.poster) {
    return <video ref={video} className="wl-media" style={ratio} src={item.src} poster={item.poster} aria-label={item.alt[locale]} muted loop playsInline controls preload="none" />;
  }
  return (
    <div className="wl-media" style={ratio}>
      <Image src={item.src} alt={item.alt[locale]} fill sizes="(max-width: 760px) 80vw, 560px" />
    </div>
  );
}

/** Static sketch of the Wisplink universe. Its points are real navigation. */
function Universe({ c }: { c: Copy }) {
  const points = [
    { x: 168, y: 150, name: c.nav.works, href: "#work", end: true },
    { x: 414, y: 142, name: c.nav.experiments, href: "#experiments" },
    { x: 186, y: 338, name: c.nav.about, href: "/about", end: true },
    { x: 404, y: 344, name: c.nav.contact, href: "/contact" },
    { x: 342, y: 214, name: c.nav.assets, href: "#assets", lime: true },
  ];
  return (
    <svg className="wl-globe" viewBox="0 0 600 480">
      <g fill="none" stroke="rgba(255,255,255,.2)" aria-hidden="true">
        <circle cx="300" cy="240" r="170" />
        {[24, 58, 92, 126, 156].map((rx) => <ellipse key={rx} cx="300" cy="240" rx={rx} ry="170" />)}
        {[-130, -85, -40, 0, 40, 85, 130].map((k) => {
          const rx = Math.round(Math.sqrt(170 * 170 - k * k));
          return <ellipse key={k} cx="300" cy={240 + k} rx={rx} ry={Math.round(rx * 0.16)} />;
        })}
      </g>
      <ellipse className="wl-orbit" cx="300" cy="250" rx="262" ry="66" transform="rotate(-14 300 250)" aria-hidden="true" />
      {points.map((p) => (
        <a key={p.href} href={p.href} className={p.lime ? "is-lime" : undefined}>
          <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
          <circle className="wl-dot" cx={p.x} cy={p.y} r={p.lime ? 7 : 4} />
          <text x={p.x + (p.end ? -12 : 12)} y={p.y - 10} textAnchor={p.end ? "end" : "start"}>{p.name}</text>
        </a>
      ))}
    </svg>
  );
}

export default function HomeView() {
  const { locale } = useLocale();
  const c = homeCopy[locale];
  const featured = [
    { ...c.featured[0], src: "/images/home/works/biotech-cube.webp", href: "/work/biotech" },
    { ...c.featured[1], src: "/images/projects/kozhindev/cover.webp", href: "/work/kozhindev" },
  ];

  return (
    <div className="wl">
      <Header c={c} />
      <StarStage label={c.star} hint={c.starHint} />

      <section className="wl-intro wl-pad">
        <div className="wl-intro-top">
          <div>
            <p className="wl-label">({c.label})</p>
            <p className="wl-lead">{c.leadStrong} <span>{c.leadSoft}</span></p>
          </div>
          <div className="wl-actions">
            <a className="wl-btn" href="#work">{c.seeWorks}</a>
            <Link className="wl-btn is-ghost" href="/about">{c.nav.about}</Link>
          </div>
        </div>
        <ul className="wl-tiles">
          {c.tiles.map((tile, i) => (
            <li key={tile.href}>
              <Link href={tile.href}>
                <span className="wl-tile-top"><span>0{i + 1}</span><span>({tile.tag})</span></span>
                <span>
                  <b>{tile.title}</b>
                  <small>{tile.note}</small>
                </span>
                <span className="wl-arrow" aria-hidden="true">↘</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="work" className="wl-section">
        <Marquee title={c.nav.works} index="01" />
        <WorkRows />
        <div className="wl-featured wl-pad">
          {featured.map((item) => (
            <Link key={item.href} href={item.href}>
              <span className="wl-featured-media">
                <Image src={item.src} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" />
              </span>
              <span className="wl-featured-name">{item.name}<span aria-hidden="true">→</span></span>
              <small>{item.note}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="wl-dark wl-pad">
        <div>
          <p className="wl-label">({c.universeLabel})</p>
          <p className="wl-lead">{c.universeStrong} <span>{c.universeSoft}</span></p>
        </div>
        <Universe c={c} />
      </section>

      <section id="experiments" className="wl-section">
        <Marquee title={c.nav.experiments} index="02" />
        <div className="wl-reel-head wl-pad"><span>({c.reel})</span><span>({c.scroll})</span></div>
        {reelRows.map((row, i) => (
          <div key={i} className="wl-reel wl-pad" tabIndex={0} role="group" aria-label={`${c.nav.experiments} ${i + 1}`}>
            {row.map((item) => <ReelMedia key={item.src} item={item} />)}
          </div>
        ))}
      </section>

      <section id="assets" className="wl-section">
        <Marquee title={c.nav.assets} index="03" />
        <div className="wl-asset wl-pad">
          <figure>
            <div className="wl-asset-media">
              <Image src="/images/projects/threads-of-fate/cover.webp" alt={c.assetImageAlt} fill sizes="(max-width: 760px) 100vw, 58vw" />
            </div>
            <figcaption><span>({c.assetTag})</span><span>{c.assetKind}</span></figcaption>
          </figure>
          <div>
            <p className="wl-asset-number">01 <small>({c.assetCollection})</small></p>
            <h3>{c.assetTitle}</h3>
            <p>{c.assetText}</p>
          </div>
        </div>
      </section>

      <footer className="wl-footer wl-pad">
        <p className="wl-label">({c.contact})</p>
        <a className="wl-email" href={`mailto:${email}`}>{email}</a>
        <ul>
          {social.map((item) => (
            <li key={item.label}><a href={item.href} target="_blank" rel="noreferrer noopener">{item.label}</a></li>
          ))}
        </ul>
        <div className="wl-footer-bottom">
          <span>Wisplink · {locale === "ru" ? "Никита Исаев" : "Nikita Isaev"}</span>
          <span>
            <Link href="/blog">{c.nav.blog}</Link>
            <Link href="/links">Links</Link>
            <a href="#main">{c.top} ↑</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
