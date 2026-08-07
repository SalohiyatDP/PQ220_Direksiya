# sayt.uz (ISPmanager 6) ga joylash qo'llanmasi

Ushbu qo'llanma **PQ220 Direksiya** ilovasini **sayt.uz** ning **MIR ECO** kabi
tariflariga (panel: **ISPmanager 6**) joylashtirish uchun.

## Bu tarif to'g'ri keladimi? — HA ✅

MIR ECO 3 GB tarifida hammasi bor:

| Talab | MIR ECO | Holat |
|-------|---------|-------|
| Node.js | ✅ (7.4–8.3 PHP, **Node.js**, Python) | ✅ |
| SSH kirish | ✅ (FTP/SSH) | ✅ |
| Disk | 3 GB SSD | ✅ Yetarli (build serverda bemalol) |
| SSL | ✅ Bepul Let's Encrypt | ✅ |
| Backup | ✅ Haftalik avtomatik | ✅ |

> **MySQL kerak emas!** Ilova ma'lumotlarni **SQLite** (bitta fayl:
> `data_base/app.db`) da saqlaydi. Tarifagi "1 MySQL DB" bu loyihaga kerak
> bo'lmaydi — hech narsa sozlamaysiz.

3 GB disk yetarli bo'lgani uchun eng oson yo'l — **build'ni to'g'ridan-to'g'ri
serverda qilish** (quyida).

---

## Muhim texnik nuqta (ISPmanager farqi)

cPanel'dan farqli, **ISPmanager Node.js ilovani UNIX SOKET orqali** ishga
tushiradi va soket yo'lini `SOCKET` degan environment o'zgaruvchisi orqali
beradi. Loyihadagi **`server.js`** buni allaqachon hisobga oladi (soket bo'lsa
soketda, bo'lmasa portda tinglaydi). Shuning uchun **ishga tushirish buyrug'i:**

```
node server.js
```

---

## 1. Domen tayyorlash

sayt.uz kabinetida domeningizni (yoki subdomen, masalan `hisobot.domen.uz`)
tarifga bog'lang. DNS domenni shu hosting IP'siga yo'naltirishi kerak.

## 2. Node.js sayt (loyiha) yaratish — ISPmanager 6

ISPmanager panelida:

1. **Sites (Saytlar)** bo'limiga o'ting.
2. **Create site → Node.js project** (Sayt yaratish → Node.js loyihasi) ni tanlang.
3. Sozlamalarni to'ldiring:
   - **Domain (Domen):** `hisobot.domen.uz`
   - **Node.js version:** 20 yoki 22 (Next.js uchun kamida 18.17+ kerak)
   - **Home directory / Project directory:** avtomatik taklif qilinganini qoldiring
     (masalan `/var/www/FOYDALANUVCHI/data/www/hisobot.domen.uz`)
   - **Run command (Ishga tushirish buyrug'i):** qo'lda `node server.js` deb yozing
   - **SSL:** Let's Encrypt'ni yoqing (yoki keyinroq)
4. **Environment variables (Muhit o'zgaruvchilari)** — panelda "Add"/"Qo'shish"
   orqali quyidagilarni qo'shing (maksimum 10 ta ruxsat etilgan):

| Nomi (NAME) | Qiymati (VALUE) |
|-------------|-----------------|
| `DATABASE_URL` | `file:/var/www/FOYDALANUVCHI/data/www/hisobot.domen.uz/data_base/app.db` |
| `UPLOAD_DIR` | `/var/www/FOYDALANUVCHI/data/www/hisobot.domen.uz/data_base/uploads` |
| `AUTH_SECRET` | `<uzun-tasodifiy-satr>` |
| `NODE_ENV` | `production` |
| `NEXT_TELEMETRY_DISABLED` | `1` |

> ⚠️ **`FOYDALANUVCHI`** va **`hisobot.domen.uz`** o'rniga o'zingizning haqiqiy
> qiymatlaringizni yozing. `DATABASE_URL` va `UPLOAD_DIR` **to'liq (absolyut)
> yo'l** bo'lishi shart. Aniq yo'lni File Manager'da ko'rishingiz mumkin.

`AUTH_SECRET` uchun tasodifiy kalit (SSH'da):

```bash
openssl rand -base64 48
```

## 3. Loyiha fayllarini serverga olish

SSH orqali kiring (sayt.uz kabinetidagi login/parol bilan), loyiha papkasiga o'ting:

```bash
cd /var/www/FOYDALANUVCHI/data/www/hisobot.domen.uz
git clone https://github.com/SalohiyatDP/PQ220_Direksiya.git .
git checkout feat/pq220-yer-hisobi
```

> Oxiridagi nuqta (`.`) — fayllar to'g'ridan-to'g'ri shu papkaga tushishi uchun.
> Papkada eski `index.html` bo'lsa, avval o'chiring.
>
> Git bo'lmasa: fayllarni ZIP qilib File Manager orqali yuklab, ochib qo'ying.

## 4. O'rnatish, build va baza

### 4-a variant: ISPmanager paneli orqali (SSHsiz, tavsiya etiladi)

1. Sayt menyusi (⋮) → **«Npm install»** → tugashini kuting.
2. Sayt menyusi (⋮) → **«Параметры запуска (Node.js)»**:
   - **Команда запуска** = `node server.js` (doimiy server)
   - ✅ **«Выполнять дополнительную команду перед запуском»** → **Дополнительная
     команда** (bir martalik tayyorgarlik):
     ```
     npm install --include=dev && npm run build && npx prisma db push && node prisma/seed.mjs
     ```
   - Environment o'zgaruvchilar (DATABASE_URL absolyut yo'l, admin) qo'yilganini
     tekshiring.
   - **«Сохранить и перезапустить»** → 2–4 daqiqa kuting (build shu payt bo'ladi).
3. Sayt ochilgach, shu oynaga qaytib **«дополнительную команду перед запуском»**
   katakchasini **olib tashlang** va yana saqlang (har restartda qayta build
   bo'lmasin).

> ⚠️ Yuqori va past maydonlarni **almashtirib yubormang**: `node server.js`
> — yuqorida (server), build — pastda (tayyorgarlik). Aks holda 502 xato bo'ladi.

### 4-b variant: SSH orqali (terminal)

ISPmanager Node.js sayti uchun **to'g'ri `node`/`npm`** ni ishlatish kerak.
SSH'da quyidagi buyruqlarni bajaring (agar `node` topilmasa, sayt.uz support'dan
virtual muhit yo'lini so'rang):

```bash
# 1) Bog'liqliklar (--include=dev MUHIM: NODE_ENV=production bo'lsa ham
#    tailwindcss/postcss kabi build uchun kerakli dev-paketlar o'rnatiladi)
npm install --include=dev

# 2) Ilovani qurish (.next yaratiladi)
npm run build

# 3) SQLite bazasini yaratish
npx prisma db push

# 4) Standart administratorni qo'shish
node prisma/seed.mjs
```

> ⚠️ **`--include=dev` nima uchun?** Agar `NODE_ENV=production` environment
> o'zgaruvchisi qo'yilgan bo'lsa, oddiy `npm install` **devDependencies** ni
> o'rnatmaydi. Lekin `tailwindcss`, `autoprefixer`, `postcss` — bular build
> uchun zarur. `--include=dev` ularni majburan o'rnatadi. Aks holda build
> `globals.css` da "Build failed because of webpack errors" bilan yiqiladi.

> `seed.mjs` standart admin login/parolini `.env` yoki environment
> o'zgaruvchilardan oladi. Shuning uchun `.env` fayl yarating yoki
> `DEFAULT_ADMIN_USERNAME`, `DEFAULT_ADMIN_PASSWORD`, `DEFAULT_ADMIN_NAME` ni
> environment'ga qo'shing (2-bosqichdagi jadvalga qo'shimcha).

## 5. Ishga tushirish

ISPmanager > Sites > loyihangiz > **Restart** (yoki "Ishga tushirish"). Panel
`node server.js` buyrug'ini soket bilan ishga tushiradi va Nginx/Apache orqali
domeningizga ulaydi.

## 6. Tekshirish

Brauzerda `https://hisobot.domen.uz` ni oching:
- Statistika sahifasi **loginsiz** ochilishi kerak.
- Boshqaruvga kirish: `admin` / (siz belgilagan parol) — **darhol parolni
  almashtiring** (Foydalanuvchilar bo'limi).

---

## SSL (HTTPS)

ISPmanager > Sites > loyihangiz > SSL sertifikatlari > **Let's Encrypt** (bepul).
sayt.uz tarifida bepul SSL bor. HTTPS yoqilgach sessiya cookie'si avtomatik
`secure` bo'ladi.

## Yangilash (yangi versiya)

```bash
cd /var/www/FOYDALANUVCHI/data/www/hisobot.domen.uz
git pull
npm install --include=dev
npm run build
npx prisma db push --accept-data-loss   # sxema o'zgargan bo'lsa
```

So'ng ISPmanager'da loyihani **Restart** qiling. `data_base/` papkasi
saqlanadi — ma'lumotlar yo'qolmaydi.

## Zaxira (backup)

Tarifda haftalik avtomatik backup bor, lekin qo'lda ham nusxalang — barcha
ma'lumot `data_base/` da:

```bash
cd /var/www/FOYDALANUVCHI/data/www/hisobot.domen.uz
tar czf ~/backup-pq220-$(date +%F).tar.gz data_base
```

---

## Ko'p uchraydigan muammolar

| Muammo | Yechim |
|--------|--------|
| Sayt ochilmayapti / 502 | «Команда запуска» aynan `node server.js` ekanini (build EMAS!) va Restart qilinganini tekshiring. Loyiha «Журнал» iga qarang. |
| `Build failed because of webpack errors` (globals.css / postcss) | `tailwindcss`/`autoprefixer` o'rnatilmagan. `NODE_ENV=production` tufayli. Yechim: `npm install --include=dev` bilan qayta o'rnating. |
| `command not found: node/npm` | ISPmanager Node.js loyihasining virtual muhitidan foydalaning yoki panel "Run command" maydonidan buyruq bering. Kerak bo'lsa sayt.uz support'ga yozing. |
| `Unable to open the database file` | `DATABASE_URL` **absolyut yo'l** va `data_base/app.db` mavjud bo'lishi kerak (`npx prisma db push` bajarildimi?). |
| `PrismaClientInitializationError` (engine) | binaryTargets sozlangan (rhel + debian). Build'ni serverda qayta bajaring — "native" dvigatel to'g'ri yuklanadi. |
| Hujjat yuklab bo'lmayapti | `UPLOAD_DIR` absolyut yo'l va papka yoziladigan (writable) bo'lishi kerak. |
| Xarita ko'rinmayapti | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` ni build **oldidan** environment'ga qo'ying (build vaqtida kerak), so'ng qayta build qiling. |

## Xavfsizlik

- `AUTH_SECRET` va admin parolini albatta o'zgartiring.
- SSL (HTTPS) ni yoqing.
- `data_base/` papkasini muntazam zaxiralang.
