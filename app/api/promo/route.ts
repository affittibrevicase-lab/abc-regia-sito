import { findPromo } from "@/lib/server-data";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const promo = await findPromo(body?.code);
  return Response.json(promo ? { ok: true, promo } : { ok: false });
}
