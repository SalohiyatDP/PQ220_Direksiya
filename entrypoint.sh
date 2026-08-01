#!/bin/sh
set -e

echo "==> data_base papkasi tayyorlanmoqda..."
mkdir -p /app/data_base/uploads

echo "==> Ma'lumotlar bazasi sxemasi qo'llanmoqda (prisma db push)..."
# --accept-data-loss: sxema rivojlanishi davomida olib tashlangan eski
# (keraksiz) ustunlar avtomatik o'chiriladi. Asosiy ma'lumotlar saqlanadi,
# shu tufayli eski app.db bilan ham ilova muammosiz ishga tushadi.
npx prisma db push --skip-generate --accept-data-loss

echo "==> Standart administrator tekshirilmoqda..."
node prisma/seed.mjs

echo "==> Ilova ishga tushmoqda (http://localhost:3000)..."
exec node_modules/.bin/next start -p 3000 -H 0.0.0.0
