import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, isResponse } from "@/lib/current-user";
import { lotPatchSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getIds(
  params: Promise<{ id: string; lotId: string }>
): Promise<{ id: number; lotId: number } | null> {
  const { id, lotId } = await params;
  const a = Number(id);
  const b = Number(lotId);
  if (!Number.isInteger(a) || a <= 0 || !Number.isInteger(b) || b <= 0)
    return null;
  return { id: a, lotId: b };
}

// Lotni yangilash
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; lotId: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;
  const ids = await getIds(params);
  if (!ids) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const existing = await prisma.lot.findUnique({ where: { id: ids.lotId } });
  if (!existing || existing.landPlotId !== ids.id) {
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = lotPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Ma'lumotlar noto'g'ri" }, { status: 400 });
  }

  const lot = await prisma.lot.update({
    where: { id: ids.lotId },
    data: parsed.data,
  });
  return NextResponse.json(lot);
}

// Lotni o'chirish
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; lotId: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;
  const ids = await getIds(params);
  if (!ids) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const existing = await prisma.lot.findUnique({ where: { id: ids.lotId } });
  if (!existing || existing.landPlotId !== ids.id) {
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  }

  await prisma.lot.delete({ where: { id: ids.lotId } });
  return NextResponse.json({ ok: true });
}
