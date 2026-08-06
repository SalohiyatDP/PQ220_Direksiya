// AHOST shared hosting uchun "standalone" paket yig'uvchi skript.
// -----------------------------------------------------------------------------
// Maqsad: kam diskli tariflar (500 MB - 1 GB) uchun serverga yuklashga tayyor,
// minimal hajmli papka yig'ish. Bu variantda serverda "npm install" / "build"
// qilish SHART EMAS — hamma narsa shu paket ichida keladi.
//
// Ishlatish (o'z kompyuteringizda yoki serverda):
//   npm install
//   npm run build:ahost
// Natija: ./deploy-ahost/ papkasi (uni ZIP qilib cPanel'ga yuklaysiz).
//
// Eslatma: bu skriptdan OLDIN "next build" ishga tushishi kerak
// (build:ahost skripti buni avtomatik qiladi).

import { existsSync, promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "deploy-ahost");

const STANDALONE = path.join(ROOT, ".next", "standalone");
const STATIC = path.join(ROOT, ".next", "static");
const PUBLIC = path.join(ROOT, "public");

function log(msg) {
  console.log(`[package-ahost] ${msg}`);
}

async function copyDir(src, dest) {
  await fs.cp(src, dest, { recursive: true });
}

async function main() {
  if (!existsSync(STANDALONE)) {
    console.error(
      "[package-ahost] XATO: .next/standalone topilmadi.\n" +
        "Avval 'next build' ishga tushiring (next.config.mjs da output:'standalone' bo'lishi kerak)."
    );
    process.exit(1);
  }

  // Eski natijani tozalash
  await fs.rm(OUT, { recursive: true, force: true });
  await fs.mkdir(OUT, { recursive: true });

  // 1) standalone server + kerakli node_modules
  log("standalone server ko'chirilmoqda...");
  await copyDir(STANDALONE, OUT);

  // 2) statik fayllar (.next/static) — standalone ichiga qo'lda qo'shiladi
  log(".next/static ko'chirilmoqda...");
  await fs.mkdir(path.join(OUT, ".next"), { recursive: true });
  await copyDir(STATIC, path.join(OUT, ".next", "static"));

  // 3) public papkasi (agar mavjud bo'lsa)
  if (existsSync(PUBLIC)) {
    log("public/ ko'chirilmoqda...");
    await copyDir(PUBLIC, path.join(OUT, "public"));
  }

  // 4) Prisma so'rov dvigateli (query engine) mavjudligini kafolatlash.
  //    Next standalone ba'zan .prisma/client engine faylini o'tkazib yuboradi.
  const prismaSrc = path.join(ROOT, "node_modules", ".prisma", "client");
  const prismaDest = path.join(OUT, "node_modules", ".prisma", "client");
  if (existsSync(prismaSrc)) {
    log("Prisma query engine tekshirilmoqda/ko'chirilmoqda...");
    await fs.mkdir(path.dirname(prismaDest), { recursive: true });
    await copyDir(prismaSrc, prismaDest);
  }

  // 5) prisma schema (ma'lumot uchun; kerak bo'lsa db push qilishda asqotadi)
  log("prisma/schema.prisma ko'chirilmoqda...");
  await fs.mkdir(path.join(OUT, "prisma"), { recursive: true });
  await fs.copyFile(
    path.join(ROOT, "prisma", "schema.prisma"),
    path.join(OUT, "prisma", "schema.prisma")
  );
  if (existsSync(path.join(ROOT, "prisma", "seed.mjs"))) {
    await fs.copyFile(
      path.join(ROOT, "prisma", "seed.mjs"),
      path.join(OUT, "prisma", "seed.mjs")
    );
  }

  // 6) Ma'lumotlar papkasi — uploads + (agar mavjud bo'lsa) tayyor SQLite baza.
  //    Standalone paketda prisma CLI bo'lmaydi, shuning uchun bazani BUILD
  //    mashinasida (npm install qilingan joyda) oldindan yaratib olish tavsiya
  //    etiladi: `npx prisma db push` + `node prisma/seed.mjs`.
  log("data_base papkasi tayyorlanmoqda...");
  await fs.mkdir(path.join(OUT, "data_base", "uploads"), { recursive: true });
  await fs.writeFile(path.join(OUT, "data_base", "uploads", ".gitkeep"), "");

  const dbSrc = path.join(ROOT, "data_base", "app.db");
  if (existsSync(dbSrc)) {
    log("Mavjud data_base/app.db paketga ko'chirilmoqda...");
    await fs.copyFile(dbSrc, path.join(OUT, "data_base", "app.db"));
  } else {
    log(
      "OGOHLANTIRISH: data_base/app.db topilmadi. Serverda bazani qo'lda " +
        "yaratishingiz kerak bo'ladi (DEPLOY-AHOST.md ga qarang)."
    );
  }

  // 7) Eslatma fayli
  const readme = [
    "# deploy-ahost — AHOST'ga yuklashga tayyor paket",
    "",
    "Bu papkani ZIP qilib cPanel > File Manager orqali ilova papkangizga yuklang,",
    "yoki FTP orqali ko'chiring.",
    "",
    "cPanel > Setup Node.js App sozlamalari:",
    "  - Application startup file:  server.js",
    "  - Environment variables:     DATABASE_URL, UPLOAD_DIR, AUTH_SECRET, ...",
    "    (DEPLOY-AHOST.md ga qarang)",
    "",
    "Bazani birinchi marta yaratish (SSH, ilova papkasida):",
    "  DATABASE_URL='file:./data_base/app.db' node -e \"require('child_process')\"  # (DEPLOY-AHOST.md ga qarang)",
    "",
    "Bu paketda node_modules allaqachon mavjud — serverda 'npm install' SHART EMAS.",
  ].join("\n");
  await fs.writeFile(path.join(OUT, "README.txt"), readme);

  log("Tayyor! Natija: deploy-ahost/");
  log("Keyingi qadam: ZIP qiling va cPanel'ga yuklang (DEPLOY-AHOST.md ga qarang).");
}

main().catch((err) => {
  console.error("[package-ahost] Xatolik:", err);
  process.exit(1);
});
