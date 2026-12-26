"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { resizePhoto } from "@/lib/resize-photo";

/** Resizes photos in the browser (max 2000 px, JPEG) and uploads them one by one. */
export function PhotoUploader({ listingId, slug, demo }: { listingId: string; slug: string; demo: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const router = useRouter();

  async function onFiles(files: FileList | null) {
    if (!files?.length || demo) return;
    const list = Array.from(files);
    const failed: string[] = [];
    for (let i = 0; i < list.length; i++) {
      setBusy(`${i + 1}/${list.length}`);
      try {
        const fd = new FormData();
        fd.set("listing_id", listingId);
        fd.set("slug", slug);
        fd.set("file", await resizePhoto(list[i]), "foto.jpg");
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        if (!(await res.json().catch(() => null))?.ok) failed.push(list[i].name);
      } catch {
        failed.push(list[i].name);
      }
    }
    setBusy(null);
    if (failed.length) alert(`Non caricate: ${failed.join(", ")}`);
    router.refresh();
  }

  return (
    <label className={`btn-primary cursor-pointer ${demo ? "opacity-50" : ""}`}>
      {busy ? `Caricamento ${busy}…` : "＋ Carica foto dal computer"}
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" disabled={demo || !!busy} onChange={(e) => onFiles(e.target.files)} />
    </label>
  );
}
