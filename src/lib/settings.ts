// Ilova sozlamalari uchun umumiy (server + client) yordamchilar.
// Prisma import qilinmaydi — client komponentlarda ham ishlatsa bo'ladi.

// Statistika bo'limidagi ko'rsatiladigan bloklar (ommaga ochiq).
export const STATS_SECTIONS = [
  "cards",
  "processes",
  "landTypes",
  "preReserve",
  "byDistrict",
  "detail",
  "basisTab",
] as const;

export type StatsSection = (typeof STATS_SECTIONS)[number];
export type StatsVisibility = Record<StatsSection, boolean>;

// Standart holatda barcha bloklar ko'rinadi
export const DEFAULT_STATS_VISIBILITY: StatsVisibility = {
  cards: true,
  processes: true,
  landTypes: true,
  preReserve: true,
  byDistrict: true,
  detail: true,
  basisTab: true,
};

// Ma'lumotlar bazasidagi Setting kaliti
export const STATS_VISIBILITY_KEY = "stats_visibility";

// Har bir blok uchun i18n kaliti
export const STATS_SECTION_LABEL_KEY: Record<StatsSection, string> = {
  cards: "settings.sec.cards",
  processes: "settings.sec.processes",
  landTypes: "settings.sec.landTypes",
  preReserve: "settings.sec.preReserve",
  byDistrict: "settings.sec.byDistrict",
  detail: "settings.sec.detail",
  basisTab: "settings.sec.basisTab",
};

// DB'dagi JSON qatorini xavfsiz o'qish (noto'g'ri bo'lsa standartga qaytadi)
export function parseStatsVisibility(raw?: string | null): StatsVisibility {
  const out: StatsVisibility = { ...DEFAULT_STATS_VISIBILITY };
  if (!raw) return out;
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    for (const k of STATS_SECTIONS) {
      if (typeof obj[k] === "boolean") out[k] = obj[k] as boolean;
    }
  } catch {
    /* noto'g'ri JSON — standart qiymatlar */
  }
  return out;
}

// Faqat ruxsat etilgan kalitlarni saqlash uchun tozalash
export function sanitizeStatsVisibility(
  input: Partial<Record<string, unknown>>
): StatsVisibility {
  const out: StatsVisibility = { ...DEFAULT_STATS_VISIBILITY };
  for (const k of STATS_SECTIONS) {
    if (typeof input[k] === "boolean") out[k] = input[k] as boolean;
  }
  return out;
}
