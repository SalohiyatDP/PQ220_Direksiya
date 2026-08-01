import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, isResponse } from "@/lib/current-user";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Loyihalar = yer uchastkalari (alohida qo'shilmaydi).
export async function GET() {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;

  const plots = await prisma.landPlot.findMany({
    orderBy: { createdAt: "asc" },
    include: { lots: { select: { auctionStatus: true } } },
  });
  return NextResponse.json(plots);
}
