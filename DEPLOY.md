# Internetga joylash (deploy) qo'llanmasi

Ushbu ilova Docker orqali ishlaydi. Internetда HTTPS bilan xavfsiz ishlashi uchun
**Caddy** reverse-proxy qo'shilgan (avtomatik SSL sertifikat oladi).

> Statistika bo'limi **loginsiz** (ommaga) ochiq. Ma'lumot kiritish (ADMIN) va
> boshqaruv bo'limlari faqat login qilgan foydalanuvchilarga.

---

## 1. Talablar

- Linux server (Ubuntu 22.04+ tavsiya etiladi), 1 vCPU / 1 GB RAM yetarli.
- O'rnatilgan: **Docker** va **Docker Compose plugin**.
- **Domen** (masalan `hisobot.example.uz`) — uning **DNS A-yozuvi** server IP manziliga
  yo'naltirilgan bo'lishi shart.
- Serverda **80** va **443** portlar ochiq (internetdan kiradigan).

## 2. Loyihani serverга olish

```bash
git clone https://github.com/SalohiyatDP/PQ220_Direksiya.git
cd PQ220_Direksiya
git checkout feat/pq220-yer-hisobi
```

## 3. `.env` faylini yaratish

`.env.example` dan nusxa oling va **majburiy** qiymatlarni to'ldiring:

```bash
cp .env.example .env
nano .env
```

Muhim qatorlar:

```
DOMAIN="hisobot.example.uz"                 # sizning domeningiz
AUTH_SECRET="<uzun-tasodifiy-satr>"         # albatta o'zgartiring!
DEFAULT_ADMIN_USERNAME="admin"
DEFAULT_ADMIN_PASSWORD="<kuchli-parol>"     # albatta o'zgartiring!
DEFAULT_ADMIN_NAME="Bosh hisobchi"
```

`AUTH_SECRET` uchun tasodifiy kalit yaratish:

```bash
openssl rand -base64 48
```

## 4. Ishga tushirish (HTTPS bilan)

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

- Caddy avtomatik ravishda domeningiz uchun **Let's Encrypt** SSL sertifikatini oladi.
- Bir necha soniyadan so'ng `https://<DOMAIN>` manzilida ochiladi.
- Birinchi kirish: `admin` / (siz belgilagan parol) — **darhol parolni almashtiring**
  (Foydalanuvchilar bo'limida).

Loglarni ko'rish:

```bash
docker compose -f docker-compose.prod.yml logs -f
```

## 5. Yangilash (yangi versiyaga o'tish)

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

Ma'lumotlar `data_base/` papkasida saqlanadi va yangilashда yo'qolmaydi.

## 6. Zaxira (backup) — MUHIM

Barcha ma'lumot (baza + hujjatlar + rasmlar) **`data_base/`** papkasida. Muntazam
nusxalang:

```bash
tar czf backup-$(date +%F).tar.gz data_base
```

Tiklash: arxivni yechib, `data_base/` papkasini joyiga qo'ying va konteynerni qayta
ishga tushiring.

## 7. Xavfsizlik eslatmalari

- `AUTH_SECRET` va admin parolini albatta o'zgartiring.
- Faqat 80/443 portlarни oching; ilova porti (3000) tashqariga chiqarilmaydi.
- HTTPS orqali kirilganda sessiya cookie'si avtomatik `secure` bo'ladi.
- Login sahifasiga ko'p urinishlarга qarshi server darajasida (masalan fail2ban yoki
  proxy rate-limit) himoya qo'shishни tavsiya qilamiz.

## Lokal sinov (HTTPS'siz)

Oddiy lokal sinov uchun (proxy'siz):

```bash
docker compose up --build
```

Ilova `http://localhost:3000` da ochiladi.
