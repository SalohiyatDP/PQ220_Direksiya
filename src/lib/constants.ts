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

// Bosqich "bajarilgan" chegaralari
export const STAGE_RESERVE_DONE = "Zaxira qaror chiqdi";
export const STAGE_ALLOCATION_DONE = "Yer ajratish qarori chiqdi";

// Bosqich indeksi (tartib raqami). Topilmasa -1.
export function stageIndex(stage: string): number {
  return (PROCESS_STAGES as readonly string[]).indexOf(stage);
}

// Zaxira qarori bosqichi bajarilganmi (chiqdi yoki undan keyin)
export function isReserveDone(stage: string): boolean {
  return stageIndex(stage) >= stageIndex(STAGE_RESERVE_DONE);
}

// Yer ajratish bosqichi bajarilganmi
export function isAllocationDone(stage: string): boolean {
  return stageIndex(stage) >= stageIndex(STAGE_ALLOCATION_DONE);
}

// Toifa o'zgartirish holati
export const CATEGORY_CHANGE_STATUSES = [
  "Talab etilmaydi",
  "Toifa o'zgartirishga kiritish lozim",
  "Toifa o'zgartirishga kiritildi",
  "Toifa o'zgartirildi",
] as const;

// Toifa o'zgartirish talab qilinadimi (bo'sh yoki "Talab etilmaydi" bo'lmasa - ha)
export function isCategoryChangeActive(status: string | null | undefined): boolean {
  return !!status && status !== "" && status !== "Talab etilmaydi";
}

// 543-son qaror bo'yicha ajratilishi
export const ALLOC543_STATUSES = ["Ajratilgan", "Ajratilmagan", "Jarayonda"] as const;

// Hujjat turlari
export const DOC_TYPES = [
  { value: "RESERVE", label: "Zaxira qarori" },
  { value: "ALLOCATION", label: "Yer ajratish qarori" },
  { value: "CATEGORY_CHANGE", label: "Toifa o'zgartirish hujjati" },
  { value: "OTHER", label: "Boshqa hujjatlar" },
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
