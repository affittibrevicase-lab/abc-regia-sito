import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "abc_sito_admin"; // validated for real in lib/admin-auth.ts

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/") {
    const al = (request.headers.get("accept-language") || "").toLowerCase();
    const lang = al.startsWith("ru") ? "ru" : al.startsWith("it") || !al ? "it" : "en";
    return NextResponse.redirect(new URL(`/${lang}`, request.url));
  }
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !request.cookies.get(COOKIE)) {
    return NextResponse.redirect(new URL(`/admin/login?next=${encodeURIComponent(pathname)}`, request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/admin/:path*"] };
