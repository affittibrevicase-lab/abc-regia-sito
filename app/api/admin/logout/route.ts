import { NextResponse } from "next/server";
import { COOKIE } from "@/lib/admin-session";

// Tiny HTML hop instead of an HTTP redirect: Next may rewrite Location to its bind host (0.0.0.0).
const go = (_req: Request, to: string) =>
  new NextResponse(`<!doctype html><meta http-equiv="refresh" content="0;url=${to}"><a href="${to}">Continua</a>`, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function POST(req: Request) {
  const res = go(req, "/admin/login");
  res.cookies.delete(COOKIE);
  return res;
}
