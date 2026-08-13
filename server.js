// PQ-220 Direksiya — ISPmanager (sayt.uz) uchun Node.js kirish (startup) fayli.
//
// ISPmanager 6 va cPanel kabi shared hostinglar Node.js ilovasini Docker'siz,
// bevosita startup fayl orqali ishga tushiradi (Phusion Passenger / Nginx proxy).
// Panel bo'sh TCP portni tanlab, uni PORT muhit o'zgaruvchisiga beradi va
// web-server (Nginx/Apache) shu portga so'rovlarni yo'naltiradi.
//
// Shu sababli bu fayl Next.js ilovasini production rejimida ishga tushirib,
// process.env.PORT portida tinglaydi.
//
// Panelda "Ilova ishga tushirish fayli" (startup file) sifatida shu faylni
// (server.js) ko'rsating.

const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

// ISPmanager beradigan port; lokal sinov uchun 3000.
const port = parseInt(process.env.PORT || "3000", 10);
// Web-server odatda 127.0.0.1 orqali proxy qiladi; 0.0.0.0 ham xavfsiz.
const hostname = process.env.HOST || "0.0.0.0";

// Production rejim (agar panelda NODE_ENV berilmagan bo'lsa ham).
process.env.NODE_ENV = process.env.NODE_ENV || "production";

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
        res.end("Ichki xatolik");
      }
    }).listen(port, hostname, () => {
      console.log(`> PQ-220 ilova tayyor: http://${hostname}:${port}`);
    });
  })
  .catch((err) => {
    console.error("Next.js ishga tushmadi:", err);
    process.exit(1);
  });
