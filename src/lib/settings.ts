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

/* ------------------------------ Umumiy shakl ------------------------------ */
export type StatsSettings = {
  sections: StatsVisibility;
  cards: CardVisibility;
};

export const DEFAULT_STATS_SETTINGS: StatsSettings = {
  sections: { ...DEFAULT_STATS_VISIBILITY },
  cards: { ...DEFAULT_CARD_VISIBILITY },
};

// Ma'lumotlar bazasidagi Setting kaliti
export const STATS_VISIBILITY_KEY = "stats_visibility";

// DB'dagi JSON qatorini xavfsiz o'qish (eski "flat" formatga ham mos).
export function parseStatsSettings(raw?: string | null): StatsSettings {
  const out: StatsSettings = {
    sections: { ...DEFAULT_STATS_VISIBILITY },
    cards: { ...DEFAULT_CARD_VISIBILITY },
  };
  if (!raw) return out;
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    // Yangi format: { sections, cards }. Eski format: bo'limlar to'g'ridan-to'g'ri yuqorida.
    const sectionsSrc =
      obj.sections && typeof obj.sections === "object"
        ? (obj.sections as Record<string, unknown>)
        : obj;
    for (const k of STATS_SECTIONS) {
      if (typeof sectionsSrc[k] === "boolean") out.sections[k] = sectionsSrc[k] as boolean;
    }
    if (obj.cards && typeof obj.cards === "object") {
      const c = obj.cards as Record<string, unknown>;
      for (const k of STAT_CARDS) {
        if (typeof c[k] === "boolean") out.cards[k] = c[k] as boolean;
      }
    }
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
  };
  if (input && typeof input === "object") {
    const obj = input as Record<string, unknown>;
    const s = obj.sections as Record<string, unknown> | undefined;
    if (s && typeof s === "object") {
      for (const k of STATS_SECTIONS) {
        if (typeof s[k] === "boolean") out.sections[k] = s[k] as boolean;
      }
    }
    const c = obj.cards as Record<string, unknown> | undefined;
    if (c && typeof c === "object") {
      for (const k of STAT_CARDS) {
        if (typeof c[k] === "boolean") out.cards[k] = c[k] as boolean;
      }
    }
  }
  return out;
}
