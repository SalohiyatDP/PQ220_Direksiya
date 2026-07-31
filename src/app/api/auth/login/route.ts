import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Login va parolni kiriting" },
      { status: 400 }
    );
  }

  const { username, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { username } });

  if (!user || !user.isActive) {
    return NextResponse.json(
      { error: "Login yoki parol noto'g'ri" },
      { status: 401 }
    );
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return NextResponse.json(
      { error: "Login yoki parol noto'g'ri" },
      { status: 401 }
    );
  }

  const token = await signSession({
    sub: String(user.id),
    username: user.username,
    name: user.name,
    role: user.role === "ADMIN" ? "ADMIN" : "VIEWER",
  });

  const res = NextResponse.json({
    ok: true,
    user: { name: user.name, role: user.role },
  });

  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
    // Ilova HTTP (localhost) orqali ham ishlashi uchun secure=false qoldirildi.
    secure: false,
  });

  return res;
}
