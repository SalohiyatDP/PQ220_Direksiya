import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { plotSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Yer uchastkalari ro'yxati (qidiruv va filtrlar bilan)
export async function GET(req: Request) {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const category = searchParams.get("category")?.trim();
  const stage = searchParams.get("stage")?.trim();
  const location = searchParams.get("location")?.trim();

  const where: Record<string, unknown> = {};
  if (q) {
    where.OR = [
      { projectName: { contains: q } },
      { landUser: { contains: q } },
      { reserveDecisionNumber: { contains: q } },
      { allocationDecisionNumber: { contains: q } },
    ];
  }
  if (category) where.landCategory = category;
  if (stage) where.stage = stage;
  if (location) where.initialLocation = location;

  const plots = await prisma.landPlot.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { documents: true } } },
  });

  return NextResponse.json(plots);
}

// Yangi yer uchastkasi qo'shish (faqat admin)
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  const body = await req.json().catch(() => null);
  const parsed = plotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Ma'lumotlar noto'g'ri" },
      { status: 400 }
    );
  }

  const plot = await prisma.landPlot.create({ data: parsed.data });
  return NextResponse.json(plot, { status: 201 });
}
