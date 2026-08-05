import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { lotCreateSchema } from "@/lib/validation";
import { MASTER_PLAN_DONE } from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getId(params: Promise<{ id: string }>): Promise<number | null> {
  const { id } = await params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Loyihaning lotlar ro'yxati
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const lots = await prisma.lot.findMany({
    where: { landPlotId: id },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(lots);
}

// Yangi lot qo'shish (faqat master reja "Ishlab chiqilgan" bo'lsa)
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const plot = await prisma.landPlot.findUnique({
    where: { id },
    select: { id: true, masterPlan: true },
  });
  if (!plot) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  if (plot.masterPlan !== MASTER_PLAN_DONE) {
    return NextResponse.json(
      { error: "Lot qo'shish uchun master reja \"Ishlab chiqilgan\" bo'lishi kerak" },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = lotCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Ma'lumotlar noto'g'ri" }, { status: 400 });
  }

  const lot = await prisma.lot.create({
    data: {
      landPlotId: id,
      number: parsed.data.number,
      area: parsed.data.area,
      auctionStatus: parsed.data.auctionStatus,
      note: parsed.data.note,
      winner: parsed.data.winner,
      auctionDate: parsed.data.auctionDate,
      startPrice: parsed.data.startPrice,
      soldPrice: parsed.data.soldPrice,
      contractNumber: parsed.data.contractNumber,
      contractDate: parsed.data.contractDate,
      auctionUrl: parsed.data.auctionUrl,
    },
  });
  return NextResponse.json(lot, { status: 201 });
}
