import { NextResponse } from "next/server";
import { currentLock, isSitePassword, LOCK_COOKIE, lockPage, lockToken } from "@/lib/site-lock";

/** The password form of a closed site (lib/site-lock.ts). */
export async function POST(req: Request) {
  const f = await req.formData();
  const asked = String(f.get("next") || "/");
  const next = /^\/(?:[a-z0-9_-]+\/?)*$/i.test(asked) ? asked : "/";
  const lock = await currentLock();
  if (lock.locked && !isSitePassword(lock, f.get("password"))) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return lockPage(next, true);
  }
  // A page that moves on, as in api/admin/login: Next may rewrite Location to its bind host.
  const res = new NextResponse(`<!doctype html><meta http-equiv="refresh" content="0;url=${next}"><a href="${next}">Continua</a>`, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
  if (lock.locked) res.cookies.set(LOCK_COOKIE, lockToken(lock), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 90 * 86400 });
  return res;
}
