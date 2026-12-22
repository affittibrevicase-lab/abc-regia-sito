import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { COOKIE, isValidToken } from "@/lib/admin-session";
import { updateSiteConfig } from "@/lib/admin-config";
import { serviceClient } from "@/lib/supabase/admin";

/** Saves the logo sent by the admin panel; without a file, goes back to the built-in one. */
export async function POST(req: Request) {
  if (!isValidToken((await cookies()).get(COOKIE)?.value)) return Response.json({ ok: false }, { status: 401 });
  const f = await req.formData();
  const file = f.get("file");
  const db = serviceClient();
  let logo = null;
  if (file instanceof Blob) {
    const w = Number(f.get("w"));
    const h = Number(f.get("h"));
    if (file.type !== "image/png" || file.size > 4_000_000 || !(w > 0) || !(h > 0)) return Response.json({ ok: false }, { status: 400 });
    const path = `logo/${Date.now()}.png`;
    const { error } = await db.storage.from("sito-foto").upload(path, file, { contentType: "image/png" });
    if (error) return Response.json({ ok: false }, { status: 500 });
    logo = { url: db.storage.from("sito-foto").getPublicUrl(path).data.publicUrl, w, h };
  }
  try {
    await updateSiteConfig(db, (s) => ({ ...s, logo }));
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
