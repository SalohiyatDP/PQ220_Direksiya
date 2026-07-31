import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, isResponse } from "@/lib/current-user";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const patchSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(["ADMIN", "VIEWER"]).optional(),
  name: z.string().trim().min(1).optional(),
  password: z.string().min(4).optional(),
});

async function getId(params: Promise<{ id: string }>): Promise<number | null> {
  const { id } = await params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Foydalanuvchini yangilash (faqat admin)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ma'lumotlar noto'g'ri" },
      { status: 400 }
    );
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  // O'zini o'zi bloklashiga yo'l qo'ymaymiz
  if (String(id) === auth.sub && parsed.data.isActive === false) {
    return NextResponse.json(
      { error: "O'zingizni bloklay olmaysiz" },
      { status: 400 }
    );
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;
  if (parsed.data.role !== undefined) data.role = parsed.data.role;
  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.password) {
    data.passwordHash = await bcrypt.hash(parsed.data.password, 10);
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      username: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  return NextResponse.json(user);
}

// Foydalanuvchini o'chirish (faqat admin)
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  if (String(id) === auth.sub) {
    return NextResponse.json(
      { error: "O'zingizni o'chira olmaysiz" },
      { status: 400 }
    );
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
