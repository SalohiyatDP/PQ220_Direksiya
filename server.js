// Shared hosting uchun Node.js ishga tushirish (startup) fayli.
// -----------------------------------------------------------------------------
// Bu fayl HAM ISPmanager 6 (sayt.uz), HAM cPanel (AHOST) bilan ishlaydi:
//   - ISPmanager Node.js ilovani UNIX SOKET orqali ishga tushiradi va soket
//     yo'lini `SOCKET` environment o'zgaruvchisi orqali beradi.
//   - cPanel (Passenger) esa `PORT` orqali TCP portni beradi.
// Kod avval SOCKET bor-yo'qligini tekshiradi, bo'lmasa PORT'ga o'tadi.
//
// Ishga tushirish buyrug'i (panelda): `node server.js`
//
// TALABLAR (bir marta, SSH orqali, virtual muhit ichida):
//   1) npm install          (postinstall avtomatik 'prisma generate' qiladi)
//   2) npm run build         (.next papkasini yaratadi)
//   3) npx prisma db push    (SQLite bazasini yaratadi)
//   4) node prisma/seed.mjs  (standart adminni qo'shadi)
//
// Batafsil: DEPLOY-SAYT-UZ.md (ISPmanager) yoki DEPLOY-AHOST.md (cPanel).

const { createServer } = require("http");
const { parse } = require("url");
const fs = require("fs");
const next = require("next");

const socketPath = process.env.SOCKET; // ISPmanager (unix socket)
const port = parseInt(process.env.PORT || "3000", 10); // cPanel / lokal
const hostname = process.env.HOSTNAME || "127.0.0.1";

const app = next({ dev: false, hostname });
const handle = app.getRequestHandler();

function startServer() {
  const server = createServer((req, res) => {
    try {
      handle(req, res, parse(req.url, true));
    } catch (err) {
      console.error("So'rovni qayta ishlashda xatolik:", err);
      res.statusCode = 500;
      res.end("Ichki server xatosi");
    }
  });

  if (socketPath) {
    // ISPmanager: unix soket orqali tinglash.
    // Eski (qolib ketgan) soket faylini o'chirib, qaytadan yaratamiz.
    try {
      if (fs.existsSync(socketPath)) fs.unlinkSync(socketPath);
    } catch (e) {
      console.warn("Eski soketni o'chirib bo'lmadi:", e.message);
    }
    server.listen(socketPath, () => {
      // Soketga barcha o'qish/yozish ruxsatini beramiz (web-server o'qishi uchun)
      try {
        fs.chmodSync(socketPath, 0o777);
      } catch (e) {
        console.warn("Soket ruxsatini o'zgartirib bo'lmadi:", e.message);
      }
      console.log(`PQ220 Direksiya ilovasi soketda ishga tushdi: ${socketPath}`);
    });
  } else {
    // cPanel / lokal: TCP port orqali tinglash.
    server.listen(port, () => {
      console.log(`PQ220 Direksiya ilovasi ${port}-portda ishga tushdi`);
    });
  }
}

app
  .prepare()
  .then(startServer)
  .catch((err) => {
    console.error("Ilovani ishga tushirishda xatolik:", err);
    process.exit(1);
  });
