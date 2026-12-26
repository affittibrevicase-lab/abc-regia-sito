import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { COOKIE, isValidToken } from "@/lib/admin-session";
import { serviceClient } from "@/lib/supabase/admin";

/** Receives one already-resized JPEG from the admin panel and stores it in the public bucket "sito-foto": a photo of an apartment (listing_id) or of an article (for=blog). */
export async function POST(req: Request) {
  if (!isValidToken((await cookies()).get(COOKIE)?.value)) return Response.json({ ok: false }, { status: 401 });
  const f = await req.formData();
  const listingId = String(f.get("listing_id") || "");
  const blog = f.get("for") === "blog";
  const slug = blog ? "blog" : String(f.get("slug") || "casa").replace(/[^a-z0-9-]/g, "");
  const file = f.get("file");
  if (!(file instanceof Blob) || file.size > 6_000_000 || (!listingId && !blog)) return Response.json({ ok: false, error: "file" }, { status: 400 });
  const db = serviceClient();
  const path = `${slug}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await db.storage.from("sito-foto").upload(path, file, { contentType: "image/jpeg" });
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  const url = db.storage.from("sito-foto").getPublicUrl(path).data.publicUrl;
  if (blog) return Response.json({ ok: true, url });
  const { count } = await db.from("sito_photos").select("id", { count: "exact", head: true }).eq("listing_id", listingId);
  const { error: e2 } = await db.from("sito_photos").insert({ listing_id: listingId, url, storage_path: path, sort_order: count ?? 0 });
  if (e2) return Response.json({ ok: false, error: e2.message }, { status: 500 });
  revalidatePath(`/admin/case/${listingId}`);
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
