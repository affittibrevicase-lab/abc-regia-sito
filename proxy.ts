import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, isValidToken } from "@/lib/admin-session";
import { isOwnerPath } from "@/lib/owners";
import { currentLock, hasLockToken, LOCK_COOKIE, lockPage } from "@/lib/site-lock";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (/^\/admin(\/|$)/.test(pathname)) {
    // The cookie is validated for real in lib/admin-auth.ts.
    if (pathname !== "/admin/login" && !request.cookies.get(COOKIE)) {
      return NextResponse.redirect(new URL(`/admin/login?next=${encodeURIComponent(pathname)}`, request.url));
    }
    return NextResponse.next();
  }
  const inside = await mayEnter(request);
  const ownersOnly = !inside && !!(await currentLock()).owners_open;
  if (!inside && !(ownersOnly && (pathname === "/" || isOwnerPath(pathname)))) return lockPage(pathname, false);
  if (pathname === "/") {
    const al = (request.headers.get("accept-language") || "").toLowerCase();
    const lang = al.startsWith("ru") ? "ru" : al.startsWith("it") || !al ? "it" : "en";
    return NextResponse.redirect(new URL(ownersOnly ? `/${lang}/proprietari` : `/${lang}`, request.url));
  }
  return NextResponse.next();
}

async function mayEnter(request: NextRequest) {
  // The container's health check and the photo warm-up. Requests from outside always carry the site's domain.
  if (/^(127\.0\.0\.1|localhost):\d+$/.test(request.headers.get("host") ?? "") && process.env.NODE_ENV === "production") return true;
  const lock = await currentLock();
  return !lock.locked || hasLockToken(lock, request.cookies.get(LOCK_COOKIE)?.value) || isValidToken(request.cookies.get(COOKIE)?.value);
}

// Always open: scripts and styles, the logo and icon of the login page, the calendars for the portals, and routes with their own check.
export const config = { matcher: ["/((?!_next/static/|favicon\\.ico$|logo-abc\\.webp$|api/ical/|api/cron/|api/admin/|api/accesso$).*)"] };
