# Sozlamalar bilan ko'rinishni boshqarish (MUHIM tamoyil)

Ushbu loyihada **statistika bo'limi (dashboard) ommaga ochiq**, shuning uchun unda
nima ko'rsatilishi Sozlamalar (`/settings`, faqat ADMIN) orqali boshqariladi.

## Doimiy qoida

**Statistikaga har qanday yangi blok, bo'lim, ustun, qator yoki kartochka
qo'shilganda — u albatta Sozlamalardagi ko'rinish daraxtiga qo'shilishi va
yoqib/o'chirib qo'yiladigan bo'lishi shart.**

Hech qanday yangi statistik element "har doim ko'rinadigan" qilib qoldirilmaydi —
ADMIN uni yashira olishi kerak.

## Qanday amalga oshiriladi

Ko'rinish sozlamalari `src/lib/settings.ts` da joylashgan:

- Har bir mantiqiy guruh `StatsSettings` ichida alohida `Record<key, boolean>`
  sifatida saqlanadi (masalan `sections`, `cards`, `processes`, `landTypes`,
  `preReserve`, `projectItems`, `projBasic`, `projArea`, `projProcess`).
- Yangi guruh qo'shilganda:
  1. Kalitlar ro'yxati (`... as const`), tip, `DEFAULT_...` (hammasi `true`) va
     `..._LABEL_KEY` (mavjud i18n kalitlaridan foydalanish afzal) qo'shiladi.
  2. `StatsSettings`, `DEFAULT_STATS_SETTINGS`, `parseStatsSettings` va
     `sanitizeStatsSettings` ga guruh ulanadi (`copyBooleans` orqali).
  3. `SETTINGS_TREE` ga tugun (`{ group, key, labelKey, children? }`) qo'shiladi —
     shunda ierarxik yig'iladigan (+/-) UI avtomatik ko'rsatadi.
- `SettingsManager.tsx` daraxtni rekursiv render qiladi — odatda uni o'zgartirish
  kerak emas.
- Ko'rsatuvchi tomon (StatsView yoki tegishli sahifa) `parseStatsSettings` orqali
  o'qib, har bir elementni shu flaglarga qarab shartli render qiladi.
- Orqaga moslik: `parseStatsSettings` eski saqlangan JSON bilan ham ishlashi kerak
  (yangi kalitlar `DEFAULT` (true) qiymatini oladi).

## Til

UI matnlari 4 tilda (`uz`, `cyr`, `ru`, `en`) `src/lib/i18n.ts` ga qo'shiladi.
Foydalanuvchi bilan muloqot va hujjatlar o'zbekcha bo'ladi.
