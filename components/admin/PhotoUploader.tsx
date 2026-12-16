"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** Resizes photos in the browser (max 2000 px, JPEG) and uploads them one by one. */
export function PhotoUploader({ listingId, slug, demo }: { listingId: string; slug: string; demo: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const router = useRouter();

  async function resize(file: File): Promise<Blob> {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return new Promise((res) => canvas.toBlob((b) => res(b!), "image/jpeg", 0.82));
  }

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
        fd.set("file", await resize(list[i]), "foto.jpg");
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
