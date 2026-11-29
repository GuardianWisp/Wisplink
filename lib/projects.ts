import fs from "fs";
import path from "path";
import matter from "gray-matter";

const projectsDirectory = path.join(process.cwd(), "content/projects");

/**
 * A gallery image, in the simplest case just a path. To control how much
 * visual weight it gets in the gallery grid, use the object form instead:
 *
 *   "/images/projects/silt/render-02.webp"                          // default size
 *   { src: "/images/projects/silt/render-02.webp", size: "xl" }      // full-width feature
 *   { src: "/images/projects/silt/render-03.webp", size: "sm" }      // small accent tile
 *
 * size: "sm" | "md" | "lg" | "xl" (defaults to an automatic rhythm if omitted)
 * aspect: optional override — otherwise a sensible aspect is picked per size
 */
export type GalleryImage =
  | string
  | {
      src: string;
      size?: "sm" | "md" | "lg" | "xl";
      aspect?: "portrait" | "landscape" | "square" | "wide";
    };

export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string;
  client: string;
  index: string;
  summary: string;
  software: string[];
  services: string[];
  aspect: "portrait" | "landscape" | "square";
  /** Cover image used on the homepage work list. */
  cover: string;
  /** Fullscreen hero image at the top of the project page. */
  hero: string;
  /** How many leading `renders` join `hero` in the top carousel (default 4). */
  heroCount?: number;
  /** Gallery images, in order — leave empty to fall back to placeholders. */
  renders: GalleryImage[];
  process: GalleryImage[];
};

export type ProjectWithContent = Project & {
  /** Raw MDX body — the project description, rendered via MdxContent. */
  content: string;
};

function readSlugs(): string[] {
  if (!fs.existsSync(projectsDirectory)) return [];
  return fs
    .readdirSync(projectsDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

/**
 * All projects, sorted by their `index` field (as shown in the UI) —
 * except "archive", which is the oldest, roughest, pre-portfolio work
 * and always sorts last regardless of its own index or how many other
 * projects get added later.
 */
export function getAllProjects(): Project[] {
  return readSlugs()
    .map((slug) => getProject(slug))
    .filter((p): p is ProjectWithContent => Boolean(p))
    .sort((a, b) => {
      if (a.slug === "archive") return 1;
      if (b.slug === "archive") return -1;
      return a.index.localeCompare(b.index);
    })
    .map(({ content, ...project }) => project);
}

/** Пропускает локальные пути, для которых в public/ нет файла, чтобы не было пустых рамок. */
function existingOnly(images: GalleryImage[]): GalleryImage[] {
  return images.filter((image) => {
    const src = typeof image === "string" ? image : image.src;
    if (!src) return false;
    if (!src.startsWith("/")) return true;
    return fs.existsSync(path.join(process.cwd(), "public", decodeURI(src)));
  });
}

/** A single project by slug, including its MDX body — or null if it doesn't exist. */
export function getProject(slug: string): ProjectWithContent | null {
  const filePath = path.join(projectsDirectory, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  return {
    slug,
    title: data.title ?? slug,
    category: data.category ?? "",
    year: data.year ?? "",
    client: data.client ?? "",
    index: data.index ?? "00",
    summary: data.summary ?? "",
    software: data.software ?? [],
    services: data.services ?? [],
    aspect: data.aspect ?? "landscape",
    cover: data.cover ?? "",
    hero: data.hero ?? "",
    heroCount: data.heroCount,
    renders: existingOnly(data.renders ?? []),
    process: existingOnly(data.process ?? []),
    content,
  };
}

/**
 * Делит текст проекта на разделы кейса по заголовкам «## …».
 * Текст до первого заголовка (или весь, если заголовков нет) идёт разделом без названия.
 */
export function splitSections(content: string): { title: string; body: string }[] {
  return content
    .split(/^(?=##[ \t])/m)
    .map((chunk) => {
      const heading = chunk.match(/^##[ \t]+(.+)/);
      return heading
        ? { title: heading[1]!.trim(), body: chunk.slice(heading[0].length).trim() }
        : { title: "", body: chunk.trim() };
    })
    .filter((section) => section.body);
}

/** «2022–2026» по годам всех проектов. */
export function getYearRange(projects: Project[]): string {
  const years = projects.flatMap((p) => (String(p.year).match(/\d{4}/g) ?? []).map(Number));
  if (!years.length) return "";
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? `${min}` : `${min}–${max}`;
}
