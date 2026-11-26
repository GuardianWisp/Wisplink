import type { Locale } from "@/lib/i18n";

type Text = Record<Locale, string>;

export type HomeWork = {
  id: string;
  name: Text;
  note: Text;
  /** Year for projects that have one, otherwise the kind of work. */
  tag: Text;
  preview: string;
  /** Case page or external site. Works without a page yet have no link. */
  href?: string;
};

const same = (value: string): Text => ({ ru: value, en: value });

export const homeWorks: HomeWork[] = [
  { id: "biotech", name: same("Biotech"), note: { ru: "Artlife Biotech · 3D-визуализация микроорганизмов", en: "Artlife Biotech · 3D visualisation of microorganisms" }, tag: same("2023"), preview: "/images/projects/biotech/cover.webp", href: "/work/biotech" },
  { id: "kozhindev", name: same("KozhinDev"), note: { ru: "Оформление кейсов · 3D и motion", en: "Case study design · 3D and motion" }, tag: same("2024"), preview: "/images/projects/kozhindev/cover.webp", href: "/work/kozhindev" },
  { id: "threads", name: { ru: "Нити Судьбы", en: "Threads of Fate" }, note: { ru: "Личный проект · 3D-айдентика", en: "Personal project · 3D identity" }, tag: same("2026"), preview: "/images/projects/threads-of-fate/cover.webp", href: "/work/threads-of-fate" },
  { id: "aag", name: same("AAG"), note: { ru: "Застройщик · 3D-секвенция", en: "Property developer · 3D sequence" }, tag: same("3D"), preview: "/images/home/works/aag.webp" },
  { id: "ist", name: { ru: "ИСТ", en: "IST" }, note: { ru: "Оборудование · 3D-секвенция и каталог", en: "Equipment · 3D sequence and catalogue" }, tag: same("3D"), preview: "/images/home/works/ist.webp" },
  { id: "foton", name: { ru: "Фотоника", en: "Photonics" }, note: { ru: "Электронные компоненты · 3D-визуалы", en: "Electronic components · 3D visuals" }, tag: same("3D"), preview: "/images/home/works/foton.webp" },
  { id: "tverd", name: { ru: "Твердь", en: "Tverd" }, note: { ru: "Цементный завод · ключевой визуал", en: "Cement plant · key visual" }, tag: { ru: "Визуал", en: "Visual" }, preview: "/images/home/works/tverd.jpg" },
  { id: "bpr", name: same("BPR 6"), note: { ru: "Событие для дизайнеров · сайт с 3D-фигурами", en: "Designers' event · website with 3D shapes" }, tag: { ru: "Сайт и 3D", en: "Web and 3D" }, preview: "/images/home/works/bpr.webp", href: "https://bpr.tetsab.ru" },
  { id: "archive", name: { ru: "Архив", en: "Archive" }, note: { ru: "Личные работы · 3D и motion", en: "Personal work · 3D and motion" }, tag: same("2022–2025"), preview: "/images/projects/archive/cover.webp", href: "/work/archive" },
];

export type ReelItem = {
  src: string;
  poster?: string;
  width: number;
  height: number;
  alt: Text;
};

const still = (file: string, ru: string, en: string, height = 1125): ReelItem => ({ src: `/images/home/reel/${file}.webp`, width: 2000, height, alt: { ru, en } });

export const reelRows: ReelItem[][] = [
  [
    still("w12", "Фиолетовая складчатая форма", "Folded violet shape"),
    still("w6", "Клавиатура с розовыми клавишами", "Keyboard with pink keys"),
    { src: "/images/home/reel/timeline.mp4", poster: "/images/home/reel/timeline.jpg", width: 540, height: 960, alt: { ru: "Вертикальный 3D-ролик", en: "Vertical 3D clip" } },
    still("w8", "Переплетённые ленты", "Intertwined ribbons"),
    still("w13", "Фигурка среди деталей конструктора", "Figure among building blocks"),
  ],
  [
    still("w7", "Незамкнутое кольцо из мелких объектов", "Open ring made of small objects"),
    { src: "/images/home/reel/threads.mp4", poster: "/images/home/reel/threads.jpg", width: 960, height: 540, alt: { ru: "Ролик с нитями", en: "Clip with threads" } },
    still("w10", "Две мягкие сферы", "Two soft spheres"),
    still("w5", "Флакон на фиолетовом камне", "Bottle on a violet rock", 844),
    still("w16", "3D-рендер из ленты экспериментов", "3D render from the experiments reel"),
  ],
];
