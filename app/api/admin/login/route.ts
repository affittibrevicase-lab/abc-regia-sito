import { NextResponse } from "next/server";
import { COOKIE, checkCredentials, makeToken } from "@/lib/admin-session";

// Tiny HTML hop instead of an HTTP redirect: Next may rewrite Location to its bind host (0.0.0.0).
const go = (_req: Request, to: string) =>
  new NextResponse(`<!doctype html><meta http-equiv="refresh" content="0;url=${to}"><a href="${to}">Continua</a>`, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function POST(req: Request) {
  const f = await req.formData();
  const next = String(f.get("next") || "/admin");
  const target = /^\/admin[a-z0-9/_-]*$/i.test(next) ? next : "/admin";
  if (!checkCredentials(f.get("user"), f.get("password"))) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return go(req, "/admin/login?error=1");
  }
  const res = go(req, target);
  res.cookies.set(COOKIE, makeToken(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 30 * 86400 });
  return res;
}
