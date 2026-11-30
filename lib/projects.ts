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

/** Кадр внутри блока кейса. */
export type BlockItem = {
  caption?: string;
  src?: string;
  /** Постер для видео. */
  poster?: string;
  /** Запасной файл видео для Safari (HEVC с прозрачностью). */
  srcAlt?: string;
  /** Короткая подпись под компонентом на обложке. */
  label?: string;
  /** Номер ряда в галерее. */
  row?: number;
  /** Свои пропорции кадра, например «1/1». */
  ratio?: string;
  /** Широкая карточка в каталоге. */
  wide?: boolean;
  /** Экран телефона в блоке экранов сайта. */
  phone?: boolean;
  /** Текст отзыва. */
  text?: string;
};

export type BlockLayout =
  | "rows" | "rows-light" | "sequence" | "sequence-wide" | "wide" | "catalog"
  | "objects" | "film" | "screens" | "phones" | "reviews" | "mock";

export type CaseBlock = { title: string; layout: BlockLayout; items?: BlockItem[] };

export type SiteMockData = {
  brand?: string;
  nav?: string;
  head?: string;
  sub?: string;
  button?: string;
  galleryTitle?: string;
  listTitle?: string;
  rows?: { name: string; value: string }[];
  formTitle?: string;
  /** Цвета нарисованного макета: sa, sb, ink, soft, t1–t3. */
  palette?: Partial<Record<"sa" | "sb" | "ink" | "soft" | "t1" | "t2" | "t3", string>>;
};

/** Поля структуры кейса: задаются в /admin, все необязательные. */
export type CaseFields = {
  work?: string;
  city?: string;
  status?: string;
  stage?: "done" | "demo" | "concept" | "soon";
  url?: string;
  note?: string;
  domain?: string;
  coverType?: "image" | "video" | "film" | "browser" | "objects" | "mock";
  heroPoster?: string;
  heroSmall?: string;
  heroPhone?: string;
  coverColor?: string;
  thumbFit?: "cover" | "contain" | "top";
  mock?: SiteMockData;
  chips?: string[];
  was?: string;
  now?: string;
  gives?: { title: string; text: string }[];
  blocks?: CaseBlock[];
};

const caseKeys: (keyof CaseFields)[] = [
  "work", "city", "status", "stage", "url", "note", "domain", "coverType", "heroPoster", "heroSmall",
  "heroPhone", "coverColor", "thumbFit", "mock", "chips", "was", "now", "gives", "blocks",
];

export type Project = CaseFields & {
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

  const caseData = Object.fromEntries(
    caseKeys.filter((key) => data[key] !== undefined && data[key] !== "").map((key) => [key, data[key]])
  ) as CaseFields;

  return {
    ...caseData,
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
