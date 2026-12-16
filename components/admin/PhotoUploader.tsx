"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { addUploadedPhotos } from "@/app/(admin)/admin/actions";

/** Uploads photos to the public bucket "sito-foto", resizing them in the browser to max 2000 px. */
export function PhotoUploader({ listingId, slug, demo, url, anonKey }: { listingId: string; slug: string; demo: boolean; url: string; anonKey: string }) {
  const [busy, setBusy] = useState<string | null>(null);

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
    const supabase = createClient(url, anonKey);
    const done: { url: string; path: string }[] = [];
    let i = 0;
    for (const file of Array.from(files)) {
      i++;
      setBusy(`${i}/${files.length}`);
      try {
        const blob = await resize(file);
        const path = `${slug}/${Date.now()}-${i}.jpg`;
        const { error } = await supabase.storage.from("sito-foto").upload(path, blob, { contentType: "image/jpeg" });
        if (error) throw error;
        done.push({ url: supabase.storage.from("sito-foto").getPublicUrl(path).data.publicUrl, path });
      } catch (e) {
        alert(`${file.name}: ${e instanceof Error ? e.message : e}`);
      }
    }
    await addUploadedPhotos(listingId, done);
    setBusy(null);
  }

  return (
    <label className={`btn-primary cursor-pointer ${demo ? "opacity-50" : ""}`}>
      {busy ? `Caricamento ${busy}…` : "＋ Carica foto dal computer"}
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" disabled={demo || !!busy} onChange={(e) => onFiles(e.target.files)} />
    </label>
  );
}
