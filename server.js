// cPanel "Setup Node.js App" (Phusion Passenger) uchun ishga tushirish fayli.
// -----------------------------------------------------------------------------
// AHOST kabi shared hostinglar Node.js ilovasini shu "Application startup file"
// orqali ishga tushiradi. Bu fayl Next.js server'ini dasturiy ravishda ishga
// tushiradi va Passenger bergan portni tinglaydi.
//
// TALABLAR (bir marta} SSH orqali):
//   1) npm install           (yoki cPanel'dagi "Run NPM Install" tugmasi)
//   2) npx prisma generate    (postinstall avtomatik bajaradi)
//   3) npm run build          (.next papkasini yaratadi)
//   4) npx prisma db push     (SQLite bazasini yaratadi)
//   5) node prisma/seed.mjs   (standart adminni qo'shadi)
//
// Bu fayl to'liq node_modules mavjud bo'lgan (klassik) o'rnatish uchun.
// Kam diskli tariflar uchun "standalone" variantini ko'ring: DEPLOY-AHOST.md

const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

// Passenger PORT ni environment orqali beradi; bo'lmasa 3000.
const port = parseInt(process.env.PORT || "3000", 10);
const hostname = process.env.HOSTNAME || "127.0.0.1";

const app = next({ dev: false, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => {
      try {
        handle(req, res, parse(req.url, true));
      } catch (err) {
        console.error("So'rovni qayta ishlashda xatolik:", err);
        res.statusCode = 500;
        res.end("Ichki server xatosi");
      }
    }).listen(port, () => {
      console.log(`PQ220 Direksiya ilovasi ${port}-portda ishga tushdi`);
    });
  })
  .catch((err) => {
    console.error("Ilovani ishga tushirishda xatolik:", err);
    process.exit(1);
  });
