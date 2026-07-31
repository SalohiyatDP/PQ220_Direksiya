// Server (server component / route handler) muhitida joriy foydalanuvchini olish.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession, type SessionPayload } from "./session";

export async function getCurrentUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySession(token);
}

export function isAdmin(user: SessionPayload | null): boolean {
  return user?.role === "ADMIN";
}

// API route handlerlar uchun qulay tekshiruvlar.
// Muvaffaqiyatli bo'lsa foydalanuvchini, aks holda NextResponse (xatolik) qaytaradi.
export async function requireUser(): Promise<
  SessionPayload | NextResponse
> {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Avtorizatsiya talab qilinadi" },
      { status: 401 }
    );
  }
  return user;
}

export async function requireAdmin(): Promise<SessionPayload | NextResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Avtorizatsiya talab qilinadi" },
      { status: 401 }
    );
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Bu amal uchun ruxsat yo'q (faqat hisobot yurituvchi)" },
      { status: 403 }
    );
  }
  return user;
}

export function isResponse(x: unknown): x is NextResponse {
  return x instanceof NextResponse;
}
