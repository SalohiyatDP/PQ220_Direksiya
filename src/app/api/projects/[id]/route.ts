import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { projectPatchSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getId(params: Promise<{ id: string }>): Promise<number | null> {
  const { id } = await params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const plot = await prisma.landPlot.findUnique({
    where: { id },
    include: { lots: { orderBy: { createdAt: "asc" } } },
  });
  if (!plot) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  return NextResponse.json(plot);
}

// Loyiha (yer uchastkasi) master reja holatini yangilash
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = projectPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ma'lumotlar noto'g'ri" },
      { status: 400 }
    );
  }

  const existing = await prisma.landPlot.findUnique({
    where: { id },
    include: { _count: { select: { lots: true } } },
  });
  if (!existing)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  // Lotlar kiritilgan bo'lsa master reja holatini o'zgartirib bo'lmaydi
  if (existing._count.lots > 0 && parsed.data.masterPlan !== existing.masterPlan) {
    return NextResponse.json(
      { error: "Lotlar kiritilgan — master reja holatini o'zgartirib bo'lmaydi" },
      { status: 400 }
    );
  }

  const plot = await prisma.landPlot.update({
    where: { id },
    data: { masterPlan: parsed.data.masterPlan },
  });
  return NextResponse.json(plot);
}
