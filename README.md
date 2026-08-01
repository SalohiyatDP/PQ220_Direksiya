# Yer uchastkalari hisobi tizimi

**Namangan turistik-rekreatsion hududlarini rivojlantirish direksiyasi** davlat muassasasiga
Oʻzbekiston Respublikasi Prezidentining **2026-yil 11-iyundagi PQ-220-son** qarori asosida
doimiy foydalanish huquqida biriktiriladigan yer uchastkalarini hisobga olish uchun web ilova.

---

## Imkoniyatlar

- **Excel kabi jadval** ko'rinishida yuritish — katakchalarni bevosita tahrirlash, yangi qator qo'shish, pastda "Jami" qatori
- Yer uchastkalarini qo'shish, tahrirlash, o'chirish va ko'rish
- Har bir uchastka bo'yicha to'liq ma'lumot:
  - Hudud va amalga oshiriladigan loyiha nomi
  - Yerdan foydalanuvchi nomi
  - Qarordagi va amaldagi yer maydoni (ga)
  - Yer fondi toifasi
  - Zaxiraga olinganligi
  - Toifa o'zgartirish holati (talab etiladimi / taklif kiritilganmi)
  - Yer ajratish qarori
  - 543-son qaror bo'yicha ajratilishi
  - Umumiy holati
- **Qarorlar moduli** — zaxira, yer ajratish, toifa o'zgartirish va 543-qarorlarni bir marta kiritib, bir nechta uchastkaga biriktirish (jadvalda tanlash)
- Har bir jarayon (zaxira / yer ajratish / toifa / 543) uchun alohida holat; bosqich bajarilganda tegishli kataklar yopiladi
- **Hujjatlar** (PDF, Excel, Word) yuklash — har biriga raqam va sana bilan; PDF'ni brauzerda ko'rish
- **Statistika** paneli — umumiy maydonlar, toifalar va holatlar bo'yicha taqsimot
- **Foydalanuvchi rollari:**
  - **Hisobot yurituvchi (admin)** — barcha ma'lumotlarni kiritadi va boshqaradi
  - **Ko'ruvchi (viewer)** — faqat statistik ma'lumotlarni ko'radi
- **Interfeys tili tanlanadi:** o'zbek (lotin), o'zbek (kiril), rus, ingliz
- **Tungi va kunduzgi rejim** (dark/light) — o'ng yuqoridagi tugma orqali
- Zamonaviy interaktiv **statistika** paneli (doiraviy grafiklar, jonli ko'rsatkichlar)

---

## Texnologiyalar

- **Next.js 15** (React 19, TypeScript) — frontend va backend
- **SQLite + Prisma** — ma'lumotlar bazasi
- **Tailwind CSS** — interfeys
- **Docker** — ishga tushirish

---

## Ma'lumotlar qayerda saqlanadi? (`data_base` papkasi)

Ilovaning **barcha** ma'lumotlari loyihadagi **`data_base`** papkasida saqlanadi:

```
data_base/
├── app.db          ← barcha yozuvlar (SQLite baza)
└── uploads/        ← yuklangan hujjatlar (PDF, Excel, Word)
```

Bu papka Docker konteyneriga bog'langan (bind mount). Shu sababli:

- Ilovani boshqa kompyuterga ko'chirsangiz yoki kompyuterni yangilasangiz —
  faqat **`data_base`** papkasini nusxalab olib, yangi joyga qo'ying.
- So'ng `docker compose up` desangiz, ilova barcha eski ma'lumotlar bilan ishlab ketadi.

> **Zaxira nusxa (backup):** vaqti-vaqti bilan `data_base` papkasini boshqa joyga nusxalab qo'ying.

---

## Talablar

- **Docker Desktop** o'rnatilgan bo'lishi kerak
  ([docker.com](https://www.docker.com/products/docker-desktop/) dan yuklab oling)

---

## Ishga tushirish

1. Docker Desktop dasturini ishga tushiring.
2. Loyiha papkasida terminal (buyruq satri) oching.
3. Quyidagi buyruqni bering:

   ```bash
   docker compose up -d --build
   ```

4. Bir necha daqiqadan so'ng ilova tayyor bo'ladi. Brauzerda oching:

   **http://localhost:3000**

5. Standart administrator bilan kiring:

   - **Login:** `admin`
   - **Parol:** `admin123`

> ⚠️ **Muhim:** Birinchi kirishdan so'ng darhol parolni o'zgartiring
> (Foydalanuvchilar bo'limi → Parol).

### To'xtatish

```bash
docker compose down
```

Ma'lumotlar `data_base` papkasida saqlanib qoladi.

---

## Sozlamalar

Standart login/parol va maxfiy kalitni o'zgartirish uchun loyiha papkasida `.env`
faylini yarating (`.env.example` dan nusxa oling):

```env
AUTH_SECRET="bu-yerga-uzun-tasodifiy-maxfiy-kalit-yozing"
DEFAULT_ADMIN_USERNAME="admin"
DEFAULT_ADMIN_PASSWORD="kuchli-parol"
DEFAULT_ADMIN_NAME="Bosh hisobchi"
```

> `DEFAULT_ADMIN_*` sozlamalari faqat baza bo'sh bo'lganda (birinchi ishga tushirish)
> administrator yaratish uchun ishlatiladi.

---

## Xavfsizlik bo'yicha eslatma

- Serverga joylashtirishdan oldin `AUTH_SECRET` ni albatta o'zgartiring.
- Standart `admin123` parolini albatta almashtiring.
- Ilova internetga ochiq bo'lsa, HTTPS (reverse proxy: Nginx/Caddy) ishlatish tavsiya etiladi.

---

## Rollar

| Rol | Huquqlar |
|-----|----------|
| **Hisobot yurituvchi (ADMIN)** | Yer uchastkalari va hujjatlarni to'liq boshqaradi, foydalanuvchilarni yaratadi |
| **Ko'ruvchi (VIEWER)** | Faqat statistika sahifasini ko'radi |
