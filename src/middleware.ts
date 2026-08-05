import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);

  const isLoginPage = pathname === "/login" || pathname.startsWith("/login/");
  // Ommaviy (loginsiz ochiq) sahifalar: statistika bosh sahifasi va
  // har bir loyihaning ommaviy statistika sahifasi.
  const isPublicContent =
    pathname === "/" || /^\/projects\/\d+\/stats$/.test(pathname);

  // Kirmagan foydalanuvchini himoyalangan sahifalardan login sahifasiga yo'naltirish
  if (!session && !isLoginPage && !isPublicContent) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // Kirgan foydalanuvchi login sahifasiga kirsa - bosh sahifaga
  if (session && isLoginPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // API, statik fayllar va kengaytmali fayllarni tekshiruvdan chiqaramiz
  // (API route'lar avtorizatsiyani o'zi tekshiradi).
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
