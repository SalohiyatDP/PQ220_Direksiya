# sayt.uz (ISPmanager 6) da joylash — `stat.namresort.uz`

Bu qo'llanma ilovani **sayt.uz** hostingida (MIR ECO, **ISPmanager 6** paneli) Docker'siz,
to'g'ridan-to'g'ri **Node.js** ilovasi sifatida `https://stat.namresort.uz` manzilida
ishga tushirish uchun.

> Bu hosting Node.js, Apache+Nginx, bepul SSL (Let's Encrypt), SSH/FTP va MySQL beradi.
> Bizning ilova **SQLite** ishlatgani uchun MySQL kerak emas — barcha ma'lumot
> `data_base/` papkasida (fayl bazasi + yuklamalar) saqlanadi.

---

## 0. Umumiy tushuncha (arxitektura)

```
Foydalanuvchi  ──HTTPS──▶  Nginx/Apache (sayt.uz)  ──proxy──▶  Node.js (server.js) :PORT
                                   │                                    │
                              Let's Encrypt SSL                    Next.js ilova
                                                                        │
                                                              data_base/ (SQLite + uploads)
```

- ISPmanager bo'sh TCP portni o'zi tanlab, uni ilovaga `PORT` sifatida beradi va
  web-server shu portga so'rovlarni yo'naltiradi.
- Ilovaning kirish (startup) fayli — loyihadagi **`server.js`** (shu repoда tayyorlangan).

---

## 1. DNS — `stat.namresort.uz` subdomenini yo'naltirish

`namresort.uz` domeningizning DNS boshqaruvida (sayt.uz kabinetida yoki domen
registratori panelida) yangi yozuv qo'shing:

| Turi | Nomi (Host) | Qiymati |
|------|-------------|---------|
| **A** | `stat` | sayt.uz bergan **server IP manzili** |

- Server IP manzilini ISPmanager panelidan yoki sayt.uz kabinetidan olasiz.
- Agar sayt.uz "CNAME" tavsiya qilsa: `stat` → asosiy server hostnomiga.
- DNS tarqalishi 5 daqiqadan bir necha soatgacha davom etishi mumkin.

---

## 2. Panelda subdomen (sayt) qo'shish

ISPmanager 6 da:

1. **Domenlar → WWW-domenlar → Yaratish**.
2. Domen nomi: `stat.namresort.uz`.
3. **SSL (Let's Encrypt)** — belgilang (yoki 5-bosqichda alohida olasiz).
4. PHP handler'ni hozircha qoldiravering — keyin Node.js handler'ga o'zgartiramiz.

Bu domenning ildiz papkasi taxminan quyidagicha bo'ladi
(aniq yo'lni panel ko'rsatadi, `USER` — sizning hosting login):

```
/var/www/USER/data/www/stat.namresort.uz
```

---

## 3. Node.js ni yoqish

1. ISPmanager: **Sozlamalar → Dasturiy ta'minot (Software)** bo'limida **Node.js** ni
   qo'shing/yoqing (agar hali yoqilmagan bo'lsa).
2. Node.js versiyasi: **20 yoki 22** ni tanlang (ilova Next.js 15 + React 19 uchun
   kamida Node **18.18+** talab qiladi; iloji boricha yangisini oling).

---

## 4. Loyihani serverga yuklash

**Variant A — Git (tavsiya etiladi).** SSH orqali kiring va domen papkasiga clone qiling:

```bash
cd /var/www/USER/data/www
rm -rf stat.namresort.uz        # papka bo'sh bo'lsa shart emas
git clone https://github.com/SalohiyatDP/PQ220_Direksiya.git stat.namresort.uz
cd stat.namresort.uz
git checkout feat/deploy-ispmanager-saytuz
```

**Variant B — FTP.** Loyiha fayllarini domen papkasiga yuklang (lekin `node_modules`
va `.next` ni yuklamang — ularni serverda o'zi yasaydi).

---

## 5. Bog'liqliklarni o'rnatish va qurish (build)

SSH terminalда, loyiha papkasida (Node.js muhiti panel orqali faollashtirilgan bo'lishi
kerak — ISPmanager buni Node.js ilovasi yaratilгач avtomatik qiladi):

```bash
npm install
npm run build
```

> **Eslatma (RAM):** shared hostingda `npm run build` xotira yetishmasligidan to'xtashi
> mumkin. Shunda quyidagicha cheklab ko'ring:
> `NODE_OPTIONS="--max-old-space-size=1024" npm run build`

---

## 6. `.env` faylini yaratish

Loyiha papkasida `.env` yarating (`.env.example` dan nusxa oling) va **muhim** qiymatlarni
to'ldiring. Ishonchli bo'lishi uchun **to'liq (absolyut) yo'llardan** foydalaning:

```bash
cp .env.example .env
nano .env
```

`.env` ichi (o'zingizga moslang, `USER` — hosting login):

```env
# To'liq yo'l — CWD noaniqligini oldini oladi (tavsiya etiladi)
DATABASE_URL="file:/var/www/USER/data/www/stat.namresort.uz/data_base/app.db"
UPLOAD_DIR="/var/www/USER/data/www/stat.namresort.uz/data_base/uploads"

AUTH_SECRET="<uzun-tasodifiy-satr>"      # albatta o'zgartiring!
DEFAULT_ADMIN_USERNAME="admin"
DEFAULT_ADMIN_PASSWORD="<kuchli-parol>"  # albatta o'zgartiring!
DEFAULT_ADMIN_NAME="Bosh hisobchi"

NODE_ENV="production"
```

`AUTH_SECRET` uchun tasodifiy kalit:

```bash
openssl rand -base64 48
```

> Loyiha papkasining aniq yo'lini bilish uchun: `pwd`.

---

## 7. Bazani tayyorlash va administratorni yaratish (bir marta)

```bash
mkdir -p data_base/uploads
npx prisma generate
npx prisma db push
node prisma/seed.mjs
```

- `prisma db push` — SQLite bazasini (`data_base/app.db`) sxema bo'yicha yaratadi.
- `node prisma/seed.mjs` — birinchi administrator hisobini yaratadi (`.env` dagi
  `DEFAULT_ADMIN_*` bo'yicha).

---

## 8. Panelда Node.js ilovasini yaratish

ISPmanager 6: **Domenlar → Node.js** (yoki **Node.js loyihalari**) → **Yaratish**:

| Maydon | Qiymat |
|--------|--------|
| **Domen** | `stat.namresort.uz` |
| **Loyiha papkasi (App root)** | `/var/www/USER/data/www/stat.namresort.uz` |
| **Ishga tushirish fayli (Startup file)** | `server.js` |
| **Node.js versiyasi** | 20 yoki 22 |
| **Rejim (Mode)** | Production |

**Muhit o'zgaruvchilari (Environment variables)** — panel maksimum ~10 tasini beradi.
`.env` faylidan tashqari, ishonch uchun quyidagilarni panelда ham qo'shing:

```
NODE_ENV = production
AUTH_SECRET = <uzun-tasodifiy-satr>
DATABASE_URL = file:/var/www/USER/data/www/stat.namresort.uz/data_base/app.db
UPLOAD_DIR = /var/www/USER/data/www/stat.namresort.uz/data_base/uploads
DEFAULT_ADMIN_USERNAME = admin
DEFAULT_ADMIN_PASSWORD = <kuchli-parol>
DEFAULT_ADMIN_NAME = Bosh hisobchi
```

So'ng ilovani **saqlang va ishga tushiring (Start/Restart)**. Panel Node.js jarayonini
ishga tushirib, Nginx/Apache proxysini avtomatik sozlaydi.

---

## 9. SSL (HTTPS) — bepul Let's Encrypt

Agar 2-bosqichда yoqmagan bo'lsangiz: **Domenlar → SSL sertifikatlari → Let's Encrypt**
→ `stat.namresort.uz` uchun oling. So'ng domen sozlamalarida **"HTTP → HTTPS
yo'naltirish"** ni yoqing.

> Ilova cookie'si HTTPS orqali kirilganда avtomatik `secure` bo'ladi — bu allaqachon
> kodда hisobga olingan.

---

## 10. Katta fayl yuklash uchun (geofayl/rasm) — Nginx limiti

Ilovada geofayl/rasm 60 MB gacha yuklanishi mumkin. Nginx odatda 1–10 MB da to'sadi.
Domen sozlamalari → **Nginx qo'shimcha direktivalari** ga qo'shing:

```
client_max_body_size 60m;
```

va Nginx'ni qayta yuklang (panel odatda o'zi qiladi).

---

## 11. Tekshirish

Brauzerда oching: **https://stat.namresort.uz**

- Bosh sahifa (statistika) — **loginsiz** ochiladi.
- Boshqaruv uchun **Kirish**: `admin` / (siz belgilagan parol).
- ⚠️ Birinchi kirishdan so'ng **darhol parolni almashtiring** (Foydalanuvchilar bo'limi).

Ishlamasa — Node.js ilova loglarini panelда (yoki `npm run start:ispmanager` bilan
qo'lda) ko'ring.

---

## 12. Yangilash (yangi versiyaga o'tish)

```bash
cd /var/www/USER/data/www/stat.namresort.uz
git pull
npm install
npm run build
npx prisma db push        # sxema o'zgargan bo'lsa
```

So'ng panelда Node.js ilovasini **Restart** qiling.
Ma'lumotlar `data_base/` papkasида saqlanib qoladi.

---

## 13. Zaxira (backup) — MUHIM

Barcha ma'lumot (baza + hujjatlar + rasmlar) **`data_base/`** papkasида. sayt.uz
haftalik avtomatik backup beradi, lekin o'zingiz ham muntazam oling:

```bash
cd /var/www/USER/data/www/stat.namresort.uz
tar czf ~/backup-$(date +%F).tar.gz data_base
```

---

## 14. Tez-tez uchraydigan muammolar

| Muammo | Yechim |
|--------|--------|
| `502 Bad Gateway` | Node.js ilova ishlamayapti — panelда loglarni ko'ring, `npm run build` bajarilganini tekshiring |
| Prisma "engine" / openssl xatosi | `npx prisma generate` ni serverда qayta bajaring |
| Baza topilmadi | `DATABASE_URL` to'liq yo'l ekanini va `data_base/app.db` mavjudligini tekshiring |
| Fayl yuklanmayapti | Nginx `client_max_body_size 60m;` va `data_base/uploads` papkasi yozuvga ruxsatli ekanini tekshiring |
| Katta xotira / build to'xtaydi | `NODE_OPTIONS="--max-old-space-size=1024" npm run build` |
