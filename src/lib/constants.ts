// Ilova bo'ylab ishlatiladigan tayyor ro'yxatlar va o'zbekcha yorliqlar.

// Yer fondi toifalari (O'zbekiston Respublikasi Yer kodeksi bo'yicha)
export const LAND_CATEGORIES = [
  "Qishloq xo'jaligiga mo'ljallangan yerlar",
  "Aholi punktlari (shaharlar, shaharchalar va qishloqlar) yerlari",
  "Sanoat, transport, aloqa, mudofaa va boshqa maqsadlarga mo'ljallangan yerlar",
  "Tabiatni muhofaza qilish, sog'lomlashtirish va rekreatsiya maqsadlariga mo'ljallangan yerlar",
  "Tarixiy-madaniy ahamiyatga molik yerlar",
  "O'rmon fondi yerlari",
  "Suv fondi yerlari",
  "Zaxira yerlar",
] as const;

// Yer turlari (maydoni gektarda kiritiladi). Bularning yig'indisi = amaldagi jami maydon.
export const LAND_TYPES = [
  { key: "areaEkin", label: "Ekin yeri" },
  { key: "areaDaraxtzor", label: "Ko'p yillik daraxtzorlar" },
  { key: "areaYaylov", label: "Yaylov" },
  { key: "areaBoshqa", label: "Boshqa yerlar" },
] as const;

// Viloyatlar (O'zbekiston Respublikasi)
export const REGIONS = [
  "Namangan",
  "Andijon",
  "Farg'ona",
  "Toshkent viloyati",
  "Toshkent shahri",
  "Samarqand",
  "Buxoro",
  "Jizzax",
  "Sirdaryo",
  "Qashqadaryo",
  "Surxondaryo",
  "Navoiy",
  "Xorazm",
  "Qoraqalpog'iston Respublikasi",
] as const;

export const DEFAULT_REGION = "Namangan";

// Namangan viloyati tumanlari (tuman maydoni uchun tavsiya ro'yxati)
export const NAMANGAN_DISTRICTS = [
  "Namangan shahri",
  "Namangan tumani",
  "Chust tumani",
  "Kosonsoy tumani",
  "Mingbuloq tumani",
  "Norin tumani",
  "Pop tumani",
  "To'raqo'rg'on tumani",
  "Uychi tumani",
  "Uchqo'rg'on tumani",
  "Chortoq tumani",
  "Yangiqo'rg'on tumani",
  "Davlatobod tumani",
] as const;

/* --------------------- Jarayon holatlari (har biri alohida) --------------------- */

// Zaxira jarayoni
export const RESERVE_STATUSES = [
  "Talab etilmaydi",
  "Zaxira qarorga kiritish lozim",
  "Zaxira qarorga kiritildi",
  "Zaxira qaror chiqdi",
] as const;
export const DEFAULT_RESERVE_STATUS = "Zaxira qarorga kiritish lozim";
export const RESERVE_DONE = "Zaxira qaror chiqdi";

// Yer ajratish jarayoni
export const ALLOCATION_STATUSES = [
  "Talab etilmaydi",
  "Yer ajratish qaroriga kiritish lozim",
  "Yer ajratish qaroriga kiritildi",
  "Yer ajratish qarori chiqdi",
] as const;
export const DEFAULT_ALLOCATION_STATUS = "Yer ajratish qaroriga kiritish lozim";
export const ALLOCATION_DONE = "Yer ajratish qarori chiqdi";

// Toifa o'zgartirish jarayoni
export const CATEGORY_CHANGE_STATUSES = [
  "Talab etilmaydi",
  "Toifa o'zgartirishga kiritish lozim",
  "Toifa o'zgartirishga kiritildi",
  "Toifa o'zgartirildi",
] as const;
export const CATEGORY_CHANGE_DONE = "Toifa o'zgartirildi";

// 543-son qaror bo'yicha yer ajratish jarayoni
export const ALLOC543_STATUSES = [
  "Talab etilmaydi",
  "Talab etiladi",
  "Jarayonga kiritildi",
  "Yer ajratildi",
] as const;
export const ALLOC543_DONE = "Yer ajratildi";

// --- Bajarilganlik helperlari (bajarilgan bo'lsa tegishli kataklar yopiladi) ---
export function isReserveDone(status?: string | null): boolean {
  return status === RESERVE_DONE;
}
export function isAllocationDone(status?: string | null): boolean {
  return status === ALLOCATION_DONE;
}
export function isCategoryChangeDone(status?: string | null): boolean {
  return status === CATEGORY_CHANGE_DONE;
}
export function isAlloc543Done(status?: string | null): boolean {
  return status === ALLOC543_DONE;
}

// Toifa o'zgartirish talab qilinadimi (yer turlari ustunlarini faollashtirish uchun)
export function isCategoryChangeActive(status?: string | null): boolean {
  return !!status && status !== "" && status !== "Talab etilmaydi";
}

// Holat turi: none (kerak emas), todo (kiritish lozim/talab etiladi - qizil),
// progress (kiritildi - sariq), done (chiqdi/o'zgartirildi/ajratildi - yashil)
export function statusKind(
  value?: string | null
): "none" | "todo" | "progress" | "done" {
  if (!value || value === "Talab etilmaydi") return "none";
  if (
    value === RESERVE_DONE ||
    value === ALLOCATION_DONE ||
    value === CATEGORY_CHANGE_DONE ||
    value === ALLOC543_DONE
  )
    return "done";
  if (value.includes("lozim") || value === "Talab etiladi") return "todo";
  if (value.includes("kiritildi")) return "progress";
  return "progress";
}

/* ------------------------- Loyiha (master reja / auksion) ------------------------- */

export const MASTER_PLAN_STATUSES = [
  "Ishlanmagan",
  "Jarayonda",
  "Ishlab chiqilgan",
] as const;
export const DEFAULT_MASTER_PLAN = "Ishlanmagan";

export const AUCTION_STATUSES = [
  "Qo'yilmagan",
  "Auksionda",
  "G'olib aniqlangan",
] as const;

/* ------------------------------- Qaror turlari ------------------------------- */

export const DECISION_TYPES = [
  { value: "RESERVE", label: "Zaxira qarori" },
  { value: "ALLOCATION", label: "Yer ajratish qarori" },
  { value: "CATEGORY_CHANGE", label: "Toifa o'zgartirish qarori" },
  { value: "ALLOC543", label: "543-son qaror bo'yicha yer ajratish" },
] as const;

export type DecisionType =
  | "RESERVE"
  | "ALLOCATION"
  | "CATEGORY_CHANGE"
  | "ALLOC543";

export function decisionTypeLabel(value: string): string {
  return DECISION_TYPES.find((d) => d.value === value)?.label ?? value;
}

/* ---------------------------- Hujjat turlari (uchastka) ---------------------------- */

export const DOC_TYPES = [
  { value: "RESERVE", label: "Zaxira qarori" },
  { value: "ALLOCATION", label: "Yer ajratish qarori" },
  { value: "CATEGORY_CHANGE", label: "Toifa o'zgartirish hujjati" },
  { value: "OTHER", label: "Boshqa hujjatlar" },
] as const;

export function docTypeLabel(value: string): string {
  return DOC_TYPES.find((d) => d.value === value)?.label ?? "Boshqa hujjatlar";
}

/* ---------------------------------- Rollar ---------------------------------- */

export const ROLES = [
  { value: "ADMIN", label: "Hisobot yurituvchi (to'liq huquq)" },
  { value: "VIEWER", label: "Ko'ruvchi (faqat statistika)" },
] as const;

export function roleLabel(value: string): string {
  return ROLES.find((r) => r.value === value)?.label ?? value;
}

/* --------------------------- Fayl yuklash cheklovlari --------------------------- */

// Yuklashga ruxsat etilgan fayl turlari (PDF, Excel, Word)
export const ALLOWED_MIME_TYPES: Record<string, string> = {
  "application/pdf": ".pdf",
  "application/vnd.ms-excel": ".xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
};

export const ALLOWED_EXTENSIONS = [".pdf", ".xls", ".xlsx", ".doc", ".docx"];

export const MAX_UPLOAD_SIZE = 20 * 1024 * 1024; // 20 MB

// Brauzerda ko'rsatish mumkin bo'lgan (inline) turlar
export const INLINE_VIEWABLE_MIME = ["application/pdf"];
