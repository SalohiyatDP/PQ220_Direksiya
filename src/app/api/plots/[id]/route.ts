import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { plotSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getId(params: Promise<{ id: string }>): Promise<number | null> {
  const { id } = await params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Bitta yer uchastkasi (hujjatlari bilan)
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
    include: { documents: { orderBy: { createdAt: "desc" } } },
  });
  if (!plot)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  return NextResponse.json(plot);
}

// Tahrirlash (faqat admin)
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = plotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Ma'lumotlar noto'g'ri" },
      { status: 400 }
    );
  }

  const existing = await prisma.landPlot.findUnique({ where: { id } });
  if (!existing)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  const plot = await prisma.landPlot.update({
    where: { id },
    data: parsed.data,
  });
  return NextResponse.json(plot);
}

// O'chirish (faqat admin) — hujjatlari ham o'chiriladi (cascade)
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const existing = await prisma.landPlot.findUnique({ where: { id } });
  if (!existing)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  await prisma.landPlot.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
