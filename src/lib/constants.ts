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

// Yer turlari (maydoni gektarda kiritiladi). Bularning yig'indisi = jami maydon.
export const LAND_TYPES = [
  { key: "areaEkin", label: "Ekin yeri" },
  { key: "areaDaraxtzor", label: "Ko'p yillik daraxtzorlar" },
  { key: "areaYaylov", label: "Yaylov" },
  { key: "areaBoshqa", label: "Boshqa yerlar" },
] as const;

// Yerning dastlabki holati (qayerda turibdi)
export const LAND_LOCATIONS = ["Foydalanuvchida", "Zaxirada"] as const;

// Jarayon bosqichlari (ketma-ket). Har bir uchastkaning bitta joriy bosqichi bo'ladi.
export const PROCESS_STAGES = [
  "O'rmon fondidan hokimlik zaxirasiga qaytarish lozim",
  "Zaxira qarorga kiritish lozim",
  "Zaxira qarorga kiritildi",
  "Zaxira qaror chiqdi",
  "Yer ajratish qaroriga kiritish lozim",
  "Yer ajratish qaroriga kiritildi",
  "Yer ajratish qarori chiqdi",
] as const;

export const DEFAULT_STAGE = "Zaxira qarorga kiritish lozim";

// Toifa o'zgartirish holati
export const CATEGORY_CHANGE_STATUSES = [
  "Talab etilmaydi",
  "Toifa o'zgartirishga kiritish lozim",
  "Toifa o'zgartirishga kiritildi",
  "Toifa o'zgartirildi",
] as const;

// 543-son qaror bo'yicha ajratilishi
export const ALLOC543_STATUSES = ["Ajratilgan", "Ajratilmagan", "Jarayonda"] as const;

// Hujjat turlari
export const DOC_TYPES = [
  { value: "FOREST", label: "O'rmondan zaxiraga olish hujjati" },
  { value: "RESERVE", label: "Zaxira qarori hujjati" },
  { value: "ALLOCATION", label: "Yer ajratish qarori hujjati" },
  { value: "CATEGORY_CHANGE", label: "Toifa o'zgartirish hujjati" },
  { value: "OTHER", label: "Boshqa hujjat" },
] as const;

export function docTypeLabel(value: string): string {
  return DOC_TYPES.find((d) => d.value === value)?.label ?? "Boshqa hujjat";
}

// Rollar
export const ROLES = [
  { value: "ADMIN", label: "Hisobot yurituvchi (to'liq huquq)" },
  { value: "VIEWER", label: "Ko'ruvchi (faqat statistika)" },
] as const;

export function roleLabel(value: string): string {
  return ROLES.find((r) => r.value === value)?.label ?? value;
}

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
