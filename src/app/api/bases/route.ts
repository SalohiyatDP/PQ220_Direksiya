import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { basisSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;

  const bases = await prisma.basis.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { plots: true } } },
  });
  return NextResponse.json(bases);
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  const body = await req.json().catch(() => null);
  const parsed = basisSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Ma'lumotlar noto'g'ri" },
      { status: 400 }
    );
  }

  const basis = await prisma.basis.create({ data: parsed.data });
  return NextResponse.json(basis, { status: 201 });
}
