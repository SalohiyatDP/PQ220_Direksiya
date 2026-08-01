import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, isResponse } from "@/lib/current-user";
import {
  STATS_VISIBILITY_KEY,
  parseStatsVisibility,
  sanitizeStatsVisibility,
} from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Sozlamalarni o'qish (statistika ommaga ochiq — GET hammaga ruxsat etilgan)
export async function GET() {
  const row = await prisma.setting.findUnique({
    where: { key: STATS_VISIBILITY_KEY },
  });
  return NextResponse.json({
    statsVisibility: parseStatsVisibility(row?.value),
  });
}

// Sozlamalarni yangilash (faqat ADMIN)
export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Ma'lumotlar noto'g'ri" }, { status: 400 });
  }

  const vis = sanitizeStatsVisibility(
    (body as { statsVisibility?: Record<string, unknown> }).statsVisibility ?? {}
  );
  const value = JSON.stringify(vis);

  await prisma.setting.upsert({
    where: { key: STATS_VISIBILITY_KEY },
    create: { key: STATS_VISIBILITY_KEY, value },
    update: { value },
  });

  return NextResponse.json({ statsVisibility: vis });
}
