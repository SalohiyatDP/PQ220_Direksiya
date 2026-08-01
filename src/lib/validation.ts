import { z } from "zod";

// Bo'sh satrni null'ga aylantiruvchi yordamchi
const strOrNull = z.preprocess(
  (v) => {
    if (v === "" || v === null || v === undefined) return null;
    return typeof v === "string" ? v.trim() : v;
  },
  z.string().nullable()
);

// Raqam yoki null (vergul va nuqta ikkalasini ham qabul qiladi)
const numOrNull = z.preprocess(
  (v) => {
    if (v === "" || v === null || v === undefined) return null;
    const n =
      typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
    return isNaN(n) ? null : n;
  },
  z.number().nonnegative("Manfiy bo'lishi mumkin emas").nullable()
);

// Butun son (ID) yoki null
const intOrNull = z.preprocess((v) => {
  if (v === "" || v === null || v === undefined || v === "0") return null;
  const n = typeof v === "number" ? v : parseInt(String(v), 10);
  return isNaN(n) || n <= 0 ? null : n;
}, z.number().int().positive().nullable());

// Holat maydoni uchun (bo'sh bo'lsa berilgan standart qiymatni qo'yadi)
const statusWithDefault = (def: string) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? def : v),
    z.string().trim().min(1)
  );

export const plotSchema = z.object({
  basisId: intOrNull,
  region: strOrNull,
  district: strOrNull,
  projectName: z
    .string()
    .trim()
    .min(1, "Hudud va loyiha nomini kiriting"),
  landUser: z
    .string()
    .trim()
    .min(1, "Yerdan foydalanuvchi nomini kiriting"),
  landCategory: strOrNull,
  areaDecree: numOrNull,
  // Yer turlari (ga)
  areaEkin: numOrNull,
  areaDaraxtzor: numOrNull,
  areaYaylov: numOrNull,
  areaBoshqa: numOrNull,
  // Avvaldan zaxirada (yer turlari, ga)
  preEkin: numOrNull,
  preDaraxtzor: numOrNull,
  preYaylov: numOrNull,
  preBoshqa: numOrNull,
  // Zaxira jarayoni
  reserveStatus: statusWithDefault("Zaxira qarorga kiritish lozim"),
  reserveDecisionId: intOrNull,
  reserveEkin: numOrNull,
  reserveDaraxtzor: numOrNull,
  reserveYaylov: numOrNull,
  reserveBoshqa: numOrNull,
  // Yer ajratish jarayoni
  allocationStatus: statusWithDefault("Yer ajratish qaroriga kiritish lozim"),
  allocationDecisionId: intOrNull,
  allocEkin: numOrNull,
  allocDaraxtzor: numOrNull,
  allocYaylov: numOrNull,
  allocBoshqa: numOrNull,
  // Toifa o'zgartirish jarayoni
  categoryChangeStatus: strOrNull,
  categoryChangeNote: strOrNull,
  categoryChangeDecisionId: intOrNull,
  ccArea: numOrNull,
  // 543 jarayoni
  alloc543Status: strOrNull,
  alloc543DecisionId: intOrNull,
  // Izoh
  note: strOrNull,
});

export type PlotInput = z.infer<typeof plotSchema>;

export const documentMetaSchema = z.object({
  docType: z.enum(["RESERVE", "ALLOCATION", "CATEGORY_CHANGE", "OTHER"]),
  title: strOrNull,
  number: strOrNull,
  date: strOrNull,
});

// Asos (Basis)
export const basisSchema = z.object({
  name: z.string().trim().min(1, "Asos nomini kiriting"),
  note: strOrNull,
});

// Loyiha (= yer uchastkasi) master reja holatini yangilash
export const projectPatchSchema = z.object({
  masterPlan: z.enum(["Ishlanmagan", "Jarayonda", "Ishlab chiqilgan"]),
});

// Lot (auksion birligi) yaratish/yangilash
export const lotCreateSchema = z.object({
  number: strOrNull,
  area: numOrNull,
  auctionStatus: statusWithDefault("Qo'yilmagan"),
  note: strOrNull,
});

export const lotPatchSchema = z.object({
  number: strOrNull.optional(),
  area: numOrNull.optional(),
  auctionStatus: z
    .enum(["Qo'yilmagan", "Auksionda", "G'olib aniqlangan"])
    .optional(),
  note: strOrNull.optional(),
});

// Qaror metama'lumotlari (fayl alohida multipart orqali keladi)
export const decisionMetaSchema = z.object({
  type: z.enum(["RESERVE", "ALLOCATION", "CATEGORY_CHANGE", "ALLOC543"]),
  number: strOrNull,
  date: strOrNull,
  note: strOrNull,
});

export const userCreateSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Login kamida 3 ta belgidan iborat bo'lsin"),
  name: z.string().trim().min(1, "Ism-familiyani kiriting"),
  password: z
    .string()
    .min(4, "Parol kamida 4 ta belgidan iborat bo'lsin"),
  role: z.enum(["ADMIN", "VIEWER"]).default("VIEWER"),
});
