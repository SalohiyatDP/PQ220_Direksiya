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

export const plotSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(1, "Hudud va loyiha nomini kiriting"),
  landUser: z
    .string()
    .trim()
    .min(1, "Yerdan foydalanuvchi nomini kiriting"),
  areaDecree: numOrNull,
  areaActual: numOrNull,
  landCategory: strOrNull,
  reserved: z.preprocess((v) => Boolean(v), z.boolean()).default(false),
  reserveNote: strOrNull,
  categoryChangeStatus: strOrNull,
  categoryChangeNote: strOrNull,
  allocationDecision: strOrNull,
  alloc543Status: strOrNull,
  status: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? "Yangi" : v),
    z.string().trim().min(1)
  ),
  note: strOrNull,
});

export type PlotInput = z.infer<typeof plotSchema>;

export const documentMetaSchema = z.object({
  docType: z.enum(["RESERVE", "ALLOCATION", "CATEGORY_CHANGE", "OTHER"]),
  title: strOrNull,
  number: strOrNull,
  date: strOrNull,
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
