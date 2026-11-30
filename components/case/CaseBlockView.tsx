"use client";

import LazyVideo from "../LazyVideo";
import { Shot, SiteMock } from "./Devices";
import type { BlockItem, CaseBlock, Project } from "@/lib/projects";

const VIDEO = /\.(mp4|webm|mov)$/i;

function Media({ item, alt }: { item: BlockItem; alt: string }) {
  if (!item.src) return null;
  if (VIDEO.test(item.src)) {
    return <LazyVideo src={item.src} srcAlt={item.srcAlt} poster={item.poster} label={alt} />;
  }
  // eslint-disable-next-line @next/next/no-img-element -- размер задаёт сцена
  return <img src={item.src} alt={alt} loading="lazy" decoding="async" />;
}

function Stage({
  item,
  title,
  className = "",
  style,
}: {
  item: BlockItem;
  title: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <figure className={`stage-tile ${className}`} style={style}>
      {item.caption && <figcaption>({item.caption})</figcaption>}
      <Media item={item} alt={item.caption ? `${title} — ${item.caption}` : title} />
    </figure>
  );
}

/** Блок с медиа внутри кейса: восемь раскладок, как в макете. */
export default function CaseBlockView({ block, project }: { block: CaseBlock; project: Project }) {
  const items = block.items ?? [];
  const title = project.title;

  switch (block.layout) {
    case "rows":
    case "rows-light": {
      const rows = new Map<number, BlockItem[]>();
      items.forEach((item, i) => {
        const key = item.row ?? i + 1000;
        rows.set(key, [...(rows.get(key) ?? []), item]);
      });
      const list = Array.from(rows.values());
      return (
        <div className="case-rows">
          {list.map((row, k) => (
            <div
              key={k}
              className={`case-row ${row.length === 1 ? "case-row-one" : k === list.length - 1 ? "case-row-tall" : ""}`}
            >
              {row.map((item) => (
                <Stage
                  key={item.src}
                  item={item}
                  title={title}
                  className={`${block.layout === "rows" ? "stage-onphoto" : ""} ${item.ratio ? "stage-fit" : "stage-fill"}`}
                  style={item.ratio ? { aspectRatio: item.ratio } : undefined}
                />
              ))}
            </div>
          ))}
        </div>
      );
    }
    case "sequence":
    case "sequence-wide":
      return (
        <div className="case-two">
          {items.map((item) => (
            <Stage
              key={item.src}
              item={item}
              title={title}
              className={block.layout === "sequence" ? "stage-square" : "stage-fill stage-16"}
            />
          ))}
        </div>
      );
    case "wide":
      return (
        <div className="grid gap-2.5">
          {items.map((item) => (
            <Stage key={item.src} item={item} title={title} className="stage-fill stage-16" />
          ))}
        </div>
      );
    case "objects":
      return (
        <div className="case-two">
          {items.map((item) => (
            <Stage key={item.src} item={item} title={title} className="stage-object" />
          ))}
        </div>
      );
    case "catalog":
      return (
        <div className="case-catalog">
          {items.map((item) => (
            <figure key={item.src} className={item.wide ? "is-wide" : ""}>
              <Media item={item} alt={item.caption ?? title} />
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      );
    case "film":
      return (
        <div className={`case-film ${project.heroPhone ? "" : "case-film-nophone"}`}>
          {project.heroPhone && (
            <figure className="stage-tile stage-phone-film">
              <figcaption>(Телефон)</figcaption>
              <LazyVideo src={project.heroPhone} poster={project.heroPoster} label={title} />
            </figure>
          )}
          <div className="case-film-stills">
            {items.map((item) => (
              <Stage key={item.src} item={item} title={title} className="stage-fill stage-onphoto" />
            ))}
          </div>
        </div>
      );
    case "screens":
      return (
        <div className="case-screens">
          {items.map((item) => (
            <figure key={item.src} className={`stage-tile stage-screen ${item.phone ? "is-phone" : ""}`}>
              <figcaption>({item.caption})</figcaption>
              <Shot src={item.src!} domain={project.domain} phone={item.phone} alt={`${title} — ${item.caption}`} />
            </figure>
          ))}
        </div>
      );
    case "phones":
      return (
        <div className="case-phones">
          {items.map((item) => (
            <figure key={item.src} className="stage-tile stage-screen">
              <figcaption>({item.caption})</figcaption>
              <Shot src={item.src!} phone alt={`${title} — ${item.caption}`} />
            </figure>
          ))}
        </div>
      );
    case "reviews":
      return (
        <div className="case-reviews">
          {items.map((item) => (
            <figure key={item.caption} className="pane">
              <blockquote>«{item.text}»</blockquote>
              <figcaption>— {item.caption}</figcaption>
            </figure>
          ))}
        </div>
      );
    case "mock":
      return project.mock ? (
        <div className="case-screens">
          <figure className="stage-tile stage-screen is-phone">
            <figcaption>(Телефон)</figcaption>
            <SiteMock mock={project.mock} domain={project.domain} phone />
          </figure>
          <figure className="stage-tile stage-screen">
            <figcaption>(Компьютер)</figcaption>
            <SiteMock mock={project.mock} domain={project.domain} />
          </figure>
        </div>
      ) : null;
    default:
      return null;
  }
}
