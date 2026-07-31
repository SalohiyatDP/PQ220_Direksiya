import { PrismaClient } from "@prisma/client";

// Next.js dev rejimida hot-reload paytida ortiqcha ulanishlar bo'lmasligi uchun
// global singleton ishlatamiz.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
