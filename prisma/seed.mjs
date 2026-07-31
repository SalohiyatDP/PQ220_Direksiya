// Birinchi ishga tushirishda standart administratorni yaratadi.
// Agar admin allaqachon mavjud bo'lsa, hech narsa o'zgartirmaydi.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.DEFAULT_ADMIN_USERNAME || "admin";
  const password = process.env.DEFAULT_ADMIN_PASSWORD || "admin123";
  const name = process.env.DEFAULT_ADMIN_NAME || "Bosh hisobchi";

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    console.log(`[seed] "${username}" foydalanuvchi allaqachon mavjud. O'tkazib yuborildi.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      username,
      passwordHash,
      name,
      role: "ADMIN",
      isActive: true,
    },
  });
  console.log(`[seed] Standart administrator yaratildi: login="${username}"`);
}

main()
  .catch((e) => {
    console.error("[seed] Xatolik:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
