# AHOST (shared hosting) ga joylash qo'llanmasi

Ushbu qo'llanma **PQ220 Direksiya** ilovasini **AHOST.uz** ning "Хостинг в TAS-IX"
(shared / umumiy hosting) tarifiga joylashtirish uchun.

> Agar sizda **VPS / server** bo'lsa (AHOST'da "Заказать сервер"), bu qo'llanma
> emas, balki **`DEPLOY.md`** (Docker + Caddy) dan foydalaning — u ancha oson va
> ishonchli.

---

## 0. Eng muhim: oldindan tekshiring

Bu ilova — bu **Next.js (Node.js) server ilovasi**, oddiy PHP sayt EMAS. Shuning
uchun shared hostingda ishlashi uchun **ikki shart** bo'lishi SHART:

1. **Node.js qo'llab-quvvatlashi** — cPanel'da **"Setup Node.js App"**
   (CloudLinux Node.js Selector) mavjud bo'lishi kerak.
2. **SSH kirish** — build qilish va bazani sozlash uchun terminal kerak.

> AHOST tariflar jadvalida **Node.js / Python / Ruby** qatori bor. Buyurtma
> berishdan **oldin** qo'llab-quvvatlash xizmatidan (ticket) so'rab tasdiqlang:
> "Node.js ilovasini (Setup Node.js App) va SSH'ni shu tarifda ishlata olamanmi?"

### Disk hajmi bo'yicha tavsiya

| Tarif | Disk | Baho |
|-------|------|------|
| Nano  | 500 MB | ❌ Yetarli emas (node_modules + build sig'maydi) |
| Micro | 1 GB   | ⚠️ Faqat **standalone** usuli bilan, tig'iz |
| Kattaroq (2–3 GB+) | ✅ Qulay, tavsiya etiladi |

Ma'lumotlar bazasi va yuklangan hujjatlar ham disk egallaydi — kelajakni
o'ylab **kamida 2 GB** diskli tarifni tanlashni tavsiya qilamiz.

---

## Ikki usul bor

- **A-usul (Standalone) — TAVSIYA ETILADI kam disk uchun.**
  Build'ni o'z kompyuteringizda qilasiz, natijani ZIP qilib yuklaysiz.
  Serverda `npm install` SHART EMAS → disk kam ketadi.

- **B-usul (Klassik) — disk ko'p (2 GB+) bo'lsa.**
  Hamma narsa serverda: fayllarni yuklaysiz, `npm install` + `build` serverda.

Quyida ikkalasi ham bor. Agar shubhalansangiz — **A-usul**dan boshlang.

---

# A-usul: Standalone paket (tavsiya etiladi)

### A1. O'z kompyuteringizda tayyorlash

Kompyuteringizda **Node.js 20+** o'rnatilgan bo'lishi kerak.

```bash
git clone https://github.com/SalohiyatDP/PQ220_Direksiya.git
cd PQ220_Direksiya
git checkout feat/pq220-yer-hisobi

npm install
```

`.env` faylini yarating (baza va admin uchun):

```bash
cp .env.example .env
```

`.env` ichida quyidagilarni to'ldiring (bu qiymatlar bazani yaratishda ishlatiladi):

```
DATABASE_URL="file:./data_base/app.db"
AUTH_SECRET="<uzun-tasodifiy-satr>"
DEFAULT_ADMIN_USERNAME="admin"
DEFAULT_ADMIN_PASSWORD="<kuchli-parol>"
DEFAULT_ADMIN_NAME="Bosh hisobchi"
```

`AUTH_SECRET` uchun tasodifiy kalit:

```bash
openssl rand -base64 48
```

Bazani yarating va standart adminni qo'shing:

```bash
npx prisma db push
node prisma/seed.mjs
```

Endi joylashga tayyor paketni yig'ing:

```bash
npm run build:ahost
```

Natijada **`deploy-ahost/`** papkasi paydo bo'ladi (ichida server.js, kerakli
node_modules, .next, public, prisma va tayyor `data_base/app.db`).

Uni ZIP qiling:

```bash
cd deploy-ahost
zip -r ../deploy-ahost.zip .
cd ..
```

### A2. cPanel'ga yuklash

1. cPanel > **File Manager** > ilova uchun papka yarating, masalan `pq220`
   (uy papkangiz ostida: `/home/FOYDALANUVCHI/pq220`).
2. `deploy-ahost.zip` ni shu papkaga yuklang va **Extract** qiling.
3. Yuklashdan keyin papkada `server.js`, `.next/`, `node_modules/`,
   `data_base/` ko'rinishi kerak.

### A3. Node.js ilovasini sozlash

cPanel > **Setup Node.js App** > **Create Application**:

- **Node.js version:** 20 yoki 22 (mavjud eng yangisi)
- **Application mode:** Production
- **Application root:** `pq220`
- **Application URL:** domeningiz (masalan `hisobot.example.uz`)
- **Application startup file:** `server.js`

**Environment variables** (shu ekranda "Add Variable" orqali qo'shing):

| Kalit | Qiymat |
|-------|--------|
| `DATABASE_URL` | `file:/home/FOYDALANUVCHI/pq220/data_base/app.db` |
| `UPLOAD_DIR` | `/home/FOYDALANUVCHI/pq220/data_base/uploads` |
| `AUTH_SECRET` | `<uzun-tasodifiy-satr>` |
| `NODE_ENV` | `production` |
| `NEXT_TELEMETRY_DISABLED` | `1` |

> ⚠️ **Muhim:** `DATABASE_URL` va `UPLOAD_DIR` ni **to'liq (absolyut) yo'l** bilan
> yozing. `FOYDALANUVCHI` o'rniga cPanel'dagi haqiqiy foydalanuvchi nomingizni
> qo'ying (masalan `/home/ahostuser/pq220/...`).

So'ng **Create** / **Save** bosing, keyin **Restart** qiling.

### A4. Tekshirish

Brauzerda domeningizni oching. Statistika sahifasi **loginsiz** ochilishi kerak.
Boshqaruvga kirish: `admin` / (siz belgilagan parol) — **darhol parolni
almashtiring** (Foydalanuvchilar bo'limi).

---

# B-usul: Klassik (serverda build)

Disk 2 GB+ bo'lsa va SSH bo'lsa shu usul ham ishlaydi.

### B1. Fayllarni serverga olish

SSH orqali kiring va ilova papkasiga o'ting (yoki cPanel'da yarating):

```bash
cd ~
git clone https://github.com/SalohiyatDP/PQ220_Direksiya.git pq220
cd pq220
git checkout feat/pq220-yer-hisobi
```

### B2. Node.js ilovasini yaratish (cPanel)

cPanel > **Setup Node.js App** > **Create Application**:

- **Application root:** `pq220`
- **Application startup file:** `server.js`
- **Node.js version:** 20 yoki 22
- Environment variables — A3 dagi jadval bilan bir xil (absolyut yo'llar bilan).

**Create** bosing. cPanel sizga virtual muhitni faollashtirish buyrug'ini
ko'rsatadi, masalan:

```bash
source /home/FOYDALANUVCHI/nodevenv/pq220/20/bin/activate && cd /home/FOYDALANUVCHI/pq220
```

### B3. O'rnatish, build va baza (SSH)

Yuqoridagi `source ...` buyrug'i bilan virtual muhitni faollashtiring, so'ng:

```bash
# 1) Bog'liqliklar (--include=dev: NODE_ENV=production bo'lsa ham build uchun
#    kerakli tailwindcss/postcss dev-paketlari o'rnatiladi)
npm install --include=dev

# 2) Ilovani qurish
npm run build

# 3) Bazani yaratish va standart admin
npx prisma db push
node prisma/seed.mjs
```

> Agar `npm install` yoki `build` "disk to'ldi" xatosi bersa — disk yetarli emas.
> **A-usul (standalone)** ga o'ting yoki kattaroq tarifga o'ting.

### B4. Ishga tushirish

cPanel > Setup Node.js App > ilovangiz > **Restart**. So'ng domeningizni oching.

---

## Domen va SSL

- Domeningizni cPanel'dagi ilova URL'iga bog'lang (Addon Domain / Subdomain).
- SSL uchun cPanel > **SSL/TLS Status** > **Run AutoSSL** (Let's Encrypt bepul)
  yoki AHOST > "Заказать SSL".
- HTTPS yoqilgach ilova sessiya cookie'si avtomatik `secure` bo'ladi.

---

## Yangilash (yangi versiyaga o'tish)

**A-usul:** kompyuterda qaytadan `npm run build:ahost` → yangi `deploy-ahost/`
ni yuklang, lekin **`data_base/` papkasini almashtirmang** (undagi baza va
hujjatlar saqlanishi kerak). Faqat kod fayllarini yangilang, so'ng Restart.

**B-usul:**

```bash
cd ~/pq220
git pull
source /home/FOYDALANUVCHI/nodevenv/pq220/20/bin/activate
npm install
npm run build
npx prisma db push --accept-data-loss   # sxema yangilangan bo'lsa
```

So'ng cPanel'da **Restart**.

---

## Zaxira (backup) — MUHIM

Barcha ma'lumot **`data_base/`** papkasida (baza + hujjatlar). Muntazam nusxalang:

```bash
cd ~/pq220
tar czf ~/backup-pq220-$(date +%F).tar.gz data_base
```

cPanel > File Manager orqali ham `data_base` papkasini yuklab olib saqlashingiz
mumkin.

---

## Ko'p uchraydigan muammolar

| Muammo | Yechim |
|--------|--------|
| `502 Bad Gateway` / ilova ochilmayapti | Startup file `server.js` ekanini va Restart qilinganini tekshiring. Node.js App loglariga qarang. |
| `PrismaClientInitializationError` (engine) | binaryTargets sozlangan (rhel-openssl-3.0.x). Agar baribir xato bersa, serverning OpenSSL versiyasini support'dan so'rang va build'ni serverda qayta qiling. |
| `Unable to open the database file` | `DATABASE_URL` **absolyut yo'l** bo'lishi va `data_base/app.db` mavjud bo'lishi kerak. |
| Hujjat yuklab bo'lmayapti | `UPLOAD_DIR` absolyut yo'l va papka yoziladigan (writable) bo'lishi kerak. |
| `npm install` / build "no space left" | Disk yetarli emas → A-usul (standalone) yoki kattaroq tarif. |
| `Build failed because of webpack errors` (globals.css / postcss) | `tailwindcss`/`autoprefixer` o'rnatilmagan (`NODE_ENV=production` tufayli). Yechim: `npm install --include=dev`. |
| Xarita ko'rinmayapti | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` ni build **oldidan** o'rnating (u build vaqtida kerak). |

---

## Xavfsizlik eslatmalari

- `AUTH_SECRET` va admin parolini albatta o'zgartiring.
- HTTPS (SSL) ni yoqing.
- Login sahifasini himoyalash uchun kuchli parol qo'ying.
- `data_base/` papkasini muntazam zaxiralang.
