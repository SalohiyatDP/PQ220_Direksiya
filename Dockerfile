# PQ-220 Direksiya - yer uchastkalari hisobi
FROM node:22-slim AS base

# Prisma uchun openssl kerak
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Ma'lumotlar bazasi va yuklamalar konteyner ichida shu yerda bo'ladi
# (docker-compose orqali host ./data_base papkasiga bog'lanadi)
ENV DATABASE_URL="file:/app/data_base/app.db"
ENV UPLOAD_DIR="/app/data_base/uploads"
ENV NEXT_TELEMETRY_DISABLED=1
# DIQQAT: bu yerda NODE_ENV=production QO'YILMAYDI, aks holda npm install
# dev-paketlarni (tailwind, prisma CLI, typescript) o'rnatmaydi va build buziladi.
# NODE_ENV=production faqat ishga tushirishda (docker-compose) beriladi.

# Bog'liqliklarni o'rnatish (barcha, jumladan dev).
# prisma/ ni oldin ko'chiramiz — chunki "postinstall: prisma generate"
# npm install paytida schema'ni talab qiladi.
COPY package.json package-lock.json* ./
COPY prisma ./prisma
RUN npm install --include=dev

# Loyiha fayllari
COPY . .

# Prisma clientni qayta generatsiya qilish (kafolat uchun)
RUN npx prisma generate

# Next.js ilovasini qurish
RUN npm run build

# Ishga tushirish skripti
RUN chmod +x ./entrypoint.sh

EXPOSE 3000

CMD ["./entrypoint.sh"]
