"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const MAX = 900;

/** Shrinks the logo in the browser (PNG, transparency kept) and uploads it. */
export function LogoUploader({ src, custom, demo }: { src: string; custom: boolean; demo: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "error">("idle");
  const router = useRouter();

  async function send(body: FormData) {
    const res = await fetch("/api/admin/logo", { method: "POST", body });
    if (!(await res.json().catch(() => null))?.ok) throw new Error();
    router.refresh();
  }
  async function run(job: () => Promise<void>) {
    setState("busy");
    try {
      await job();
      setState("ok");
    } catch {
      setState("error");
    }
  }
  async function upload(file: File) {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();
    const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * k);
    canvas.height = Math.round(img.naturalHeight * k);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(img.src);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    if (!blob) throw new Error();
    const f = new FormData();
    f.set("file", blob, "logo.png");
    f.set("w", String(canvas.width));
    f.set("h", String(canvas.height));
    await send(f);
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Logo attuale" className="h-24 w-auto" />
      <label className={`btn-primary min-h-11 cursor-pointer ${demo ? "opacity-50" : ""}`}>
        {state === "busy" ? "Carico…" : "Cambia logo"}
        <input type="file" accept="image/png,image/webp,image/jpeg,image/svg+xml" className="hidden" disabled={demo || state === "busy"} onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) run(() => upload(file));
        }} />
      </label>
      {custom && <button type="button" className="btn-ghost min-h-11" disabled={state === "busy"} onClick={() => run(() => send(new FormData()))}>Torna al logo di prima</button>}
      <p role="status" className={`text-sm font-medium ${state === "error" ? "text-g-red" : "text-g-green"}`}>
        {state === "ok" && "✓ Salvato"}
        {state === "error" && "Non riuscito. Prova con un file PNG."}
      </p>
    </div>
  );
}
