#!/bin/sh
set -e

echo "==> data_base papkasi tayyorlanmoqda..."
mkdir -p /app/data_base/uploads

echo "==> Ma'lumotlar bazasi sxemasi qo'llanmoqda (prisma db push)..."
npx prisma db push --skip-generate

echo "==> Standart administrator tekshirilmoqda..."
node prisma/seed.mjs

echo "==> Ilova ishga tushmoqda (http://localhost:3000)..."
exec node_modules/.bin/next start -p 3000 -H 0.0.0.0
