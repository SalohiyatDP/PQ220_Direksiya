// Sessiya (JWT) bilan ishlash. Bu fayl edge (middleware) va server muhitida ham ishlaydi.
// Shu sababli bu yerda faqat "jose" ishlatiladi (bcrypt/prisma import qilinmaydi).
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "pq220_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 kun (sekundlarda)

export type Role = "ADMIN" | "VIEWER";

export interface SessionPayload {
  sub: string; // foydalanuvchi id
  username: string;
  name: string;
  role: Role;
}

function getKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getKey());
}

export async function verifySession(
  token?: string | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey());
    return {
      sub: String(payload.sub),
      username: String(payload.username),
      name: String(payload.name),
      role: (payload.role as Role) || "VIEWER",
    };
  } catch {
    return null;
  }
}
