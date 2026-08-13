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
  "projSummary",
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
  projSummary: true,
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
  projSummary: "stats.projSummary",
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
export const PROJECT_ITEMS = ["basic", "info", "area", "processes", "lots"] as const;
export type ProjectItem = (typeof PROJECT_ITEMS)[number];
export type ProjectItemVisibility = Record<ProjectItem, boolean>;
export const DEFAULT_PROJECT_ITEMS: ProjectItemVisibility = {
  basic: true,
  info: true,
  area: true,
  processes: true,
  lots: true,
};
export const PROJECT_ITEM_LABEL_KEY: Record<ProjectItem, string> = {
  basic: "detail.basic",
  info: "proj.infoSection",
  area: "detail.area",
  processes: "detail.processes",
  lots: "proj.lotsSection",
};

/* --- Loyiha detali: "Loyiha ma'lumotlari" ichidagi maydonlar --- */
export const PROJ_INFO = [
  "description",
  "tourismType",
  "projectStatus",
  "address",
  "cadastre",
  "cadastreDocs",
  "images",
  "map",
  "investment",
  "jobs",
  "dates",
  "geoFile",
] as const;
export type ProjInfo = (typeof PROJ_INFO)[number];
export const DEFAULT_PROJ_INFO: Record<ProjInfo, boolean> = {
  description: true,
  tourismType: true,
  projectStatus: true,
  address: true,
  cadastre: true,
  cadastreDocs: true,
  images: true,
  map: true,
  investment: true,
  jobs: true,
  dates: true,
  geoFile: true,
};
export const PROJ_INFO_LABEL_KEY: Record<ProjInfo, string> = {
  description: "proj.description",
  tourismType: "proj.tourismType",
  projectStatus: "proj.projectStatus",
  address: "proj.address",
  cadastre: "proj.cadastre",
  cadastreDocs: "proj.cadastreDocs",
  images: "proj.images",
  map: "map.section",
  investment: "proj.investment",
  jobs: "proj.jobs",
  dates: "proj.dates",
  geoFile: "geo.section",
};

/* --- Loyiha detali: "Asosiy ma'lumotlar" ichidagi qatorlar --- */
export const PROJ_BASIC = ["region", "district", "name", "area", "user", "masterPlan"] as const;
export type ProjBasic = (typeof PROJ_BASIC)[number];
export const DEFAULT_PROJ_BASIC: Record<ProjBasic, boolean> = {
  region: true,
  district: true,
  name: true,
  area: true,
  user: true,
  masterPlan: true,
};
export const PROJ_BASIC_LABEL_KEY: Record<ProjBasic, string> = {
  region: "col.region",
  district: "col.district",
  name: "proj.name",
  area: "proj.area",
  user: "col.user",
  masterPlan: "proj.masterPlan",
};

/* --- Loyiha detali: "Maydon ko'rsatkichlari" ichidagi qatorlar --- */
export const PROJ_AREA = ["decree", "actual", "diff", "landTypes"] as const;
export type ProjArea = (typeof PROJ_AREA)[number];
export const DEFAULT_PROJ_AREA: Record<ProjArea, boolean> = {
  decree: true,
  actual: true,
  diff: true,
  landTypes: true,
};
export const PROJ_AREA_LABEL_KEY: Record<ProjArea, string> = {
  decree: "stats.decreeArea",
  actual: "stats.actualArea",
  diff: "stats.diff",
  landTypes: "stats.landTypesArea",
};

/* --- Loyiha detali: "Jarayonlar" ichidagi qatorlar --- */
export const PROJ_PROCESS = ["reserve", "allocation", "category", "alloc543", "documents"] as const;
export type ProjProcess = (typeof PROJ_PROCESS)[number];
export const DEFAULT_PROJ_PROCESS: Record<ProjProcess, boolean> = {
  reserve: true,
  allocation: true,
  category: true,
  alloc543: true,
  documents: true,
};
export const PROJ_PROCESS_LABEL_KEY: Record<ProjProcess, string> = {
  reserve: "stats.reserveProcess",
  allocation: "stats.allocationProcess",
  category: "stats.categoryProcess",
  alloc543: "stats.alloc543Process",
  documents: "doc.count",
};

/* --- "Hududlar kesimida" ichidagi ko'rsatkichlar --- */
export const DISTRICT_ITEMS = ["count", "area"] as const;
export type DistrictItem = (typeof DISTRICT_ITEMS)[number];
export const DEFAULT_DISTRICT_ITEMS: Record<DistrictItem, boolean> = { count: true, area: true };
export const DISTRICT_ITEM_LABEL_KEY: Record<DistrictItem, string> = {
  count: "col.count",
  area: "col.area",
};

/* --- "Batafsil jadval" ustunlari --- */
export const DETAIL_ITEMS = ["user", "decree", "actual", "diff", "reserve", "allocation"] as const;
export type DetailItem = (typeof DETAIL_ITEMS)[number];
export const DEFAULT_DETAIL_ITEMS: Record<DetailItem, boolean> = {
  user: true,
  decree: true,
  actual: true,
  diff: true,
  reserve: true,
  allocation: true,
};
export const DETAIL_ITEM_LABEL_KEY: Record<DetailItem, string> = {
  user: "col.user",
  decree: "col.decreeArea",
  actual: "col.actualArea",
  diff: "col.diff",
  reserve: "col.reserve",
  allocation: "col.allocation",
};

/* --- "Asoslar bo'yicha tahlil" ichidagi ko'rsatkichlar --- */
export const BASIS_ITEMS = ["objects", "decree", "actual", "processes"] as const;
export type BasisItem = (typeof BASIS_ITEMS)[number];
export const DEFAULT_BASIS_ITEMS: Record<BasisItem, boolean> = {
  objects: true,
  decree: true,
  actual: true,
  processes: true,
};
export const BASIS_ITEM_LABEL_KEY: Record<BasisItem, string> = {
  objects: "stats.totalObjects",
  decree: "stats.decreeArea",
  actual: "stats.actualArea",
  processes: "stats.processStages",
};

/* --- "Loyihalar bo'yicha umumiy hisobot" ichidagi ko'rsatkichlar --- */
export const SUMMARY_ITEMS = [
  "projects",
  "lots",
  "placed",
  "notPlaced",
  "sold",
  "total",
  "expected",
] as const;
export type SummaryItem = (typeof SUMMARY_ITEMS)[number];
export const DEFAULT_SUMMARY_ITEMS: Record<SummaryItem, boolean> = {
  projects: true,
  lots: true,
  placed: true,
  notPlaced: true,
  sold: true,
  total: true,
  expected: true,
};
export const SUMMARY_ITEM_LABEL_KEY: Record<SummaryItem, string> = {
  projects: "stats.sumProjects",
  lots: "stats.sumLots",
  placed: "stats.sumPlaced",
  notPlaced: "stats.sumNotPlaced",
  sold: "stats.sumSold",
  total: "stats.sumTotal",
  expected: "stats.sumExpected",
};

/* --- "Lotlar va auksion" (loyiha ichida) ko'rsatiladigan ustunlar --- */
export const LOT_ITEMS = [
  "summary",
  "number",
  "area",
  "status",
  "winner",
  "startPrice",
  "soldPrice",
  "contract",
  "auctionUrl",
] as const;
export type LotItem = (typeof LOT_ITEMS)[number];
export const DEFAULT_LOT_ITEMS: Record<LotItem, boolean> = {
  summary: true,
  number: true,
  area: true,
  status: true,
  winner: true,
  startPrice: true,
  soldPrice: true,
  contract: true,
  auctionUrl: true,
};
export const LOT_ITEM_LABEL_KEY: Record<LotItem, string> = {
  summary: "lot.summary",
  number: "proj.lotNumber",
  area: "col.area",
  status: "proj.auction",
  winner: "lot.winner",
  startPrice: "lot.startPrice",
  soldPrice: "lot.soldPrice",
  contract: "lot.contract",
  auctionUrl: "lot.auctionUrl",
};

/* ------------------------------ Umumiy shakl ------------------------------ */
export type StatsSettings = {
  sections: StatsVisibility;
  cards: CardVisibility;
  processes: ProcessItemVisibility;
  landTypes: LandItemVisibility;
  preReserve: LandItemVisibility;
  projectItems: ProjectItemVisibility;
  projBasic: Record<ProjBasic, boolean>;
  projArea: Record<ProjArea, boolean>;
  projProcess: Record<ProjProcess, boolean>;
  projInfo: Record<ProjInfo, boolean>;
  districtItems: Record<DistrictItem, boolean>;
  detailItems: Record<DetailItem, boolean>;
  basisItems: Record<BasisItem, boolean>;
  summaryItems: Record<SummaryItem, boolean>;
  lotItems: Record<LotItem, boolean>;
  // Dinamik: har bir asos bo'yicha ko'rinish. Kalitlar: `b:<id>` va `b:<id>:<item>`.
  // Kalit yo'q bo'lsa — ko'rsatiladi (default true).
  basisVis: Record<string, boolean>;
};

export const DEFAULT_STATS_SETTINGS: StatsSettings = {
  sections: { ...DEFAULT_STATS_VISIBILITY },
  cards: { ...DEFAULT_CARD_VISIBILITY },
  processes: { ...DEFAULT_PROCESS_ITEMS },
  landTypes: { ...DEFAULT_LAND_ITEMS },
  preReserve: { ...DEFAULT_LAND_ITEMS },
  projectItems: { ...DEFAULT_PROJECT_ITEMS },
  projBasic: { ...DEFAULT_PROJ_BASIC },
  projArea: { ...DEFAULT_PROJ_AREA },
  projProcess: { ...DEFAULT_PROJ_PROCESS },
  projInfo: { ...DEFAULT_PROJ_INFO },
  districtItems: { ...DEFAULT_DISTRICT_ITEMS },
  detailItems: { ...DEFAULT_DETAIL_ITEMS },
  basisItems: { ...DEFAULT_BASIS_ITEMS },
  summaryItems: { ...DEFAULT_SUMMARY_ITEMS },
  lotItems: { ...DEFAULT_LOT_ITEMS },
  basisVis: {},
};

// Asos bo'yicha ko'rinish kaliti (default: ko'rsatiladi)
export function basisShown(s: StatsSettings, basisId: string): boolean {
  return s.basisVis[`b:${basisId}`] ?? true;
}
export function basisItemShown(
  s: StatsSettings,
  basisId: string,
  item: BasisItem
): boolean {
  return s.basisVis[`b:${basisId}:${item}`] ?? true;
}

// Sozlamalar UI uchun bitta asosning tugunlari (dinamik quriladi)
export function buildBasisChildren(
  bases: { id: string; name: string }[]
): SettingsNode[] {
  return bases.map((b) => ({
    group: "basisVis",
    key: `b:${b.id}`,
    labelKey: b.name, // xom nom — t() uni o'zgartirmaydi
    children: BASIS_ITEMS.map((it) => ({
      group: "basisVis" as SettingsGroup,
      key: `b:${b.id}:${it}`,
      labelKey: BASIS_ITEM_LABEL_KEY[it],
    })),
  }));
}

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
    projBasic: { ...DEFAULT_PROJ_BASIC },
    projArea: { ...DEFAULT_PROJ_AREA },
    projProcess: { ...DEFAULT_PROJ_PROCESS },
    projInfo: { ...DEFAULT_PROJ_INFO },
    districtItems: { ...DEFAULT_DISTRICT_ITEMS },
    detailItems: { ...DEFAULT_DETAIL_ITEMS },
    basisItems: { ...DEFAULT_BASIS_ITEMS },
    summaryItems: { ...DEFAULT_SUMMARY_ITEMS },
    lotItems: { ...DEFAULT_LOT_ITEMS },
    basisVis: {},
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
    copyBooleans(out.projBasic, obj.projBasic, PROJ_BASIC);
    copyBooleans(out.projArea, obj.projArea, PROJ_AREA);
    copyBooleans(out.projProcess, obj.projProcess, PROJ_PROCESS);
    copyBooleans(out.projInfo, obj.projInfo, PROJ_INFO);
    copyBooleans(out.districtItems, obj.districtItems, DISTRICT_ITEMS);
    copyBooleans(out.detailItems, obj.detailItems, DETAIL_ITEMS);
    copyBooleans(out.basisItems, obj.basisItems, BASIS_ITEMS);
    copyBooleans(out.summaryItems, obj.summaryItems, SUMMARY_ITEMS);
    copyBooleans(out.lotItems, obj.lotItems, LOT_ITEMS);
    if (obj.basisVis && typeof obj.basisVis === "object") {
      const bv = obj.basisVis as Record<string, unknown>;
      for (const k of Object.keys(bv)) {
        if (typeof bv[k] === "boolean") out.basisVis[k] = bv[k] as boolean;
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
    processes: { ...DEFAULT_PROCESS_ITEMS },
    landTypes: { ...DEFAULT_LAND_ITEMS },
    preReserve: { ...DEFAULT_LAND_ITEMS },
    projectItems: { ...DEFAULT_PROJECT_ITEMS },
    projBasic: { ...DEFAULT_PROJ_BASIC },
    projArea: { ...DEFAULT_PROJ_AREA },
    projProcess: { ...DEFAULT_PROJ_PROCESS },
    projInfo: { ...DEFAULT_PROJ_INFO },
    districtItems: { ...DEFAULT_DISTRICT_ITEMS },
    detailItems: { ...DEFAULT_DETAIL_ITEMS },
    basisItems: { ...DEFAULT_BASIS_ITEMS },
    summaryItems: { ...DEFAULT_SUMMARY_ITEMS },
    lotItems: { ...DEFAULT_LOT_ITEMS },
    basisVis: {},
  };
  if (input && typeof input === "object") {
    const obj = input as Record<string, unknown>;
    copyBooleans(out.sections, obj.sections, STATS_SECTIONS);
    copyBooleans(out.cards, obj.cards, STAT_CARDS);
    copyBooleans(out.processes, obj.processes, PROCESS_ITEMS);
    copyBooleans(out.landTypes, obj.landTypes, LAND_ITEMS);
    copyBooleans(out.preReserve, obj.preReserve, LAND_ITEMS);
    copyBooleans(out.projectItems, obj.projectItems, PROJECT_ITEMS);
    copyBooleans(out.projBasic, obj.projBasic, PROJ_BASIC);
    copyBooleans(out.projArea, obj.projArea, PROJ_AREA);
    copyBooleans(out.projProcess, obj.projProcess, PROJ_PROCESS);
    copyBooleans(out.projInfo, obj.projInfo, PROJ_INFO);
    copyBooleans(out.districtItems, obj.districtItems, DISTRICT_ITEMS);
    copyBooleans(out.detailItems, obj.detailItems, DETAIL_ITEMS);
    copyBooleans(out.basisItems, obj.basisItems, BASIS_ITEMS);
    copyBooleans(out.summaryItems, obj.summaryItems, SUMMARY_ITEMS);
    copyBooleans(out.lotItems, obj.lotItems, LOT_ITEMS);
    if (obj.basisVis && typeof obj.basisVis === "object") {
      const bv = obj.basisVis as Record<string, unknown>;
      for (const k of Object.keys(bv).slice(0, 2000)) {
        if (typeof bv[k] === "boolean") out.basisVis[k] = bv[k] as boolean;
      }
    }
  }
  return out;
}


/* ------------------------------ Sozlamalar daraxti ------------------------------ */
// Ierarxik (yig'iladigan) sozlamalar UI'ini boshqaradigan tuzilma.
// Har bir tugun: qaysi guruh + kalitdagi boolean qiymatga bog'lanadi.
export type SettingsGroup = keyof StatsSettings;

export interface SettingsNode {
  group: SettingsGroup;
  key: string;
  labelKey: string;
  children?: SettingsNode[];
}

const leaf = (
  group: SettingsGroup,
  keys: readonly string[],
  labels: Record<string, string>
): SettingsNode[] => keys.map((k) => ({ group, key: k, labelKey: labels[k] }));

export const SETTINGS_TREE: SettingsNode[] = [
  {
    group: "sections",
    key: "cards",
    labelKey: STATS_SECTION_LABEL_KEY.cards,
    children: leaf("cards", STAT_CARDS, STAT_CARD_LABEL_KEY),
  },
  {
    group: "sections",
    key: "processes",
    labelKey: STATS_SECTION_LABEL_KEY.processes,
    children: leaf("processes", PROCESS_ITEMS, PROCESS_ITEM_LABEL_KEY),
  },
  {
    group: "sections",
    key: "landTypes",
    labelKey: STATS_SECTION_LABEL_KEY.landTypes,
    children: leaf("landTypes", LAND_ITEMS, LAND_ITEM_LABEL_KEY),
  },
  {
    group: "sections",
    key: "preReserve",
    labelKey: STATS_SECTION_LABEL_KEY.preReserve,
    children: leaf("preReserve", LAND_ITEMS, LAND_ITEM_LABEL_KEY),
  },
  {
    group: "sections",
    key: "byDistrict",
    labelKey: STATS_SECTION_LABEL_KEY.byDistrict,
    children: leaf("districtItems", DISTRICT_ITEMS, DISTRICT_ITEM_LABEL_KEY),
  },
  {
    group: "sections",
    key: "detail",
    labelKey: STATS_SECTION_LABEL_KEY.detail,
    children: leaf("detailItems", DETAIL_ITEMS, DETAIL_ITEM_LABEL_KEY),
  },
  {
    // Bolalar (asos nomlari va ular ichidagi ko'rsatkichlar) SettingsManager'da
    // dinamik quriladi (buildBasisChildren) — chunki asoslar bazadan olinadi.
    group: "sections",
    key: "basisTab",
    labelKey: STATS_SECTION_LABEL_KEY.basisTab,
  },
  {
    group: "sections",
    key: "projectsTab",
    labelKey: STATS_SECTION_LABEL_KEY.projectsTab,
    children: [
      {
        group: "sections",
        key: "projSummary",
        labelKey: STATS_SECTION_LABEL_KEY.projSummary,
        children: leaf("summaryItems", SUMMARY_ITEMS, SUMMARY_ITEM_LABEL_KEY),
      },
      {
        group: "projectItems",
        key: "basic",
        labelKey: PROJECT_ITEM_LABEL_KEY.basic,
        children: leaf("projBasic", PROJ_BASIC, PROJ_BASIC_LABEL_KEY),
      },
      {
        group: "projectItems",
        key: "info",
        labelKey: PROJECT_ITEM_LABEL_KEY.info,
        children: leaf("projInfo", PROJ_INFO, PROJ_INFO_LABEL_KEY),
      },
      {
        group: "projectItems",
        key: "area",
        labelKey: PROJECT_ITEM_LABEL_KEY.area,
        children: leaf("projArea", PROJ_AREA, PROJ_AREA_LABEL_KEY),
      },
      {
        group: "projectItems",
        key: "processes",
        labelKey: PROJECT_ITEM_LABEL_KEY.processes,
        children: leaf("projProcess", PROJ_PROCESS, PROJ_PROCESS_LABEL_KEY),
      },
      {
        group: "projectItems",
        key: "lots",
        labelKey: PROJECT_ITEM_LABEL_KEY.lots,
        children: leaf("lotItems", LOT_ITEMS, LOT_ITEM_LABEL_KEY),
      },
    ],
  },
];
