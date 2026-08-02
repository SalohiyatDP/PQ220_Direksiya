// Ilova sozlamalari uchun umumiy (server + client) yordamchilar.
// Prisma import qilinmaydi — client komponentlarda ham ishlatsa bo'ladi.

/* ------------------------- Statistika bo'limlari ------------------------- */
// Statistika sahifasidagi ko'rsatiladigan bloklar (ommaga ochiq).
export const STATS_SECTIONS = [
  "cards",
  "processes",
  "landTypes",
  "preReserve",
  "byDistrict",
  "detail",
  "basisTab",
  "projectsTab",
] as const;

export type StatsSection = (typeof STATS_SECTIONS)[number];
export type StatsVisibility = Record<StatsSection, boolean>;

export const DEFAULT_STATS_VISIBILITY: StatsVisibility = {
  cards: true,
  processes: true,
  landTypes: true,
  preReserve: true,
  byDistrict: true,
  detail: true,
  basisTab: true,
  projectsTab: true,
};

export const STATS_SECTION_LABEL_KEY: Record<StatsSection, string> = {
  cards: "settings.sec.cards",
  processes: "settings.sec.processes",
  landTypes: "settings.sec.landTypes",
  preReserve: "settings.sec.preReserve",
  byDistrict: "settings.sec.byDistrict",
  detail: "settings.sec.detail",
  basisTab: "settings.sec.basisTab",
  projectsTab: "settings.sec.projectsTab",
};

/* --------------------- Umumiy ko'rsatkichlar (kartochkalar) --------------------- */
export const STAT_CARDS = [
  "totalObjects",
  "decreeArea",
  "actualArea",
  "diff",
  "decisions",
  "documents",
] as const;

export type StatCard = (typeof STAT_CARDS)[number];
export type CardVisibility = Record<StatCard, boolean>;

export const DEFAULT_CARD_VISIBILITY: CardVisibility = {
  totalObjects: true,
  decreeArea: true,
  actualArea: true,
  diff: true,
  decisions: true,
  documents: true,
};

// Har bir kartochka uchun i18n kaliti (mavjud stats.* kalitlaridan foydalanamiz)
export const STAT_CARD_LABEL_KEY: Record<StatCard, string> = {
  totalObjects: "stats.totalObjects",
  decreeArea: "stats.decreeArea",
  actualArea: "stats.actualArea",
  diff: "stats.diff",
  decisions: "stats.decisions",
  documents: "stats.documents",
};

/* ------------------- Jarayon bosqichlari (elementlar) ------------------- */
export const PROCESS_ITEMS = ["reserve", "allocation", "category", "alloc543"] as const;
export type ProcessItem = (typeof PROCESS_ITEMS)[number];
export type ProcessItemVisibility = Record<ProcessItem, boolean>;
export const DEFAULT_PROCESS_ITEMS: ProcessItemVisibility = {
  reserve: true,
  allocation: true,
  category: true,
  alloc543: true,
};
export const PROCESS_ITEM_LABEL_KEY: Record<ProcessItem, string> = {
  reserve: "stats.reserveProcess",
  allocation: "stats.allocationProcess",
  category: "stats.categoryProcess",
  alloc543: "stats.alloc543Process",
};

/* --------------------- Yer turlari (elementlar) --------------------- */
export const LAND_ITEMS = ["ekin", "daraxtzor", "yaylov", "boshqa"] as const;
export type LandItem = (typeof LAND_ITEMS)[number];
export type LandItemVisibility = Record<LandItem, boolean>;
export const DEFAULT_LAND_ITEMS: LandItemVisibility = {
  ekin: true,
  daraxtzor: true,
  yaylov: true,
  boshqa: true,
};
export const LAND_ITEM_LABEL_KEY: Record<LandItem, string> = {
  ekin: "col.ekin",
  daraxtzor: "col.daraxtzor",
  yaylov: "col.yaylov",
  boshqa: "col.boshqa",
};

/* -------- Loyiha ichidagi (statistik detal) bo'limlar (elementlar) -------- */
export const PROJECT_ITEMS = ["basic", "area", "processes", "lots"] as const;
export type ProjectItem = (typeof PROJECT_ITEMS)[number];
export type ProjectItemVisibility = Record<ProjectItem, boolean>;
export const DEFAULT_PROJECT_ITEMS: ProjectItemVisibility = {
  basic: true,
  area: true,
  processes: true,
  lots: true,
};
export const PROJECT_ITEM_LABEL_KEY: Record<ProjectItem, string> = {
  basic: "detail.basic",
  area: "detail.area",
  processes: "detail.processes",
  lots: "proj.lotsSection",
};

/* ------------------------------ Umumiy shakl ------------------------------ */
export type StatsSettings = {
  sections: StatsVisibility;
  cards: CardVisibility;
  processes: ProcessItemVisibility;
  landTypes: LandItemVisibility;
  preReserve: LandItemVisibility;
  projectItems: ProjectItemVisibility;
};

export const DEFAULT_STATS_SETTINGS: StatsSettings = {
  sections: { ...DEFAULT_STATS_VISIBILITY },
  cards: { ...DEFAULT_CARD_VISIBILITY },
  processes: { ...DEFAULT_PROCESS_ITEMS },
  landTypes: { ...DEFAULT_LAND_ITEMS },
  preReserve: { ...DEFAULT_LAND_ITEMS },
  projectItems: { ...DEFAULT_PROJECT_ITEMS },
};

// Ma'lumotlar bazasidagi Setting kaliti
export const STATS_VISIBILITY_KEY = "stats_visibility";

// DB'dagi JSON qatorini xavfsiz o'qish (eski "flat" formatga ham mos).
// Umumiy: obyektdan boolean kalitlarni nusxalash
function copyBooleans<T extends string>(
  target: Record<T, boolean>,
  src: unknown,
  keys: readonly T[]
) {
  if (!src || typeof src !== "object") return;
  const o = src as Record<string, unknown>;
  for (const k of keys) {
    if (typeof o[k] === "boolean") target[k] = o[k] as boolean;
  }
}

export function parseStatsSettings(raw?: string | null): StatsSettings {
  const out: StatsSettings = {
    sections: { ...DEFAULT_STATS_VISIBILITY },
    cards: { ...DEFAULT_CARD_VISIBILITY },
    processes: { ...DEFAULT_PROCESS_ITEMS },
    landTypes: { ...DEFAULT_LAND_ITEMS },
    preReserve: { ...DEFAULT_LAND_ITEMS },
    projectItems: { ...DEFAULT_PROJECT_ITEMS },
  };
  if (!raw) return out;
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    // Yangi format: { sections, cards, ... }. Eski format: bo'limlar to'g'ridan-to'g'ri yuqorida.
    const sectionsSrc =
      obj.sections && typeof obj.sections === "object" ? obj.sections : obj;
    copyBooleans(out.sections, sectionsSrc, STATS_SECTIONS);
    copyBooleans(out.cards, obj.cards, STAT_CARDS);
    copyBooleans(out.processes, obj.processes, PROCESS_ITEMS);
    copyBooleans(out.landTypes, obj.landTypes, LAND_ITEMS);
    copyBooleans(out.preReserve, obj.preReserve, LAND_ITEMS);
    copyBooleans(out.projectItems, obj.projectItems, PROJECT_ITEMS);
  } catch {
    /* noto'g'ri JSON — standart qiymatlar */
  }
  return out;
}

// Saqlashdan oldin faqat ruxsat etilgan kalitlarni qoldirish
export function sanitizeStatsSettings(input: unknown): StatsSettings {
  const out: StatsSettings = {
    sections: { ...DEFAULT_STATS_VISIBILITY },
    cards: { ...DEFAULT_CARD_VISIBILITY },
    processes: { ...DEFAULT_PROCESS_ITEMS },
    landTypes: { ...DEFAULT_LAND_ITEMS },
    preReserve: { ...DEFAULT_LAND_ITEMS },
    projectItems: { ...DEFAULT_PROJECT_ITEMS },
  };
  if (input && typeof input === "object") {
    const obj = input as Record<string, unknown>;
    copyBooleans(out.sections, obj.sections, STATS_SECTIONS);
    copyBooleans(out.cards, obj.cards, STAT_CARDS);
    copyBooleans(out.processes, obj.processes, PROCESS_ITEMS);
    copyBooleans(out.landTypes, obj.landTypes, LAND_ITEMS);
    copyBooleans(out.preReserve, obj.preReserve, LAND_ITEMS);
    copyBooleans(out.projectItems, obj.projectItems, PROJECT_ITEMS);
  }
  return out;
}
