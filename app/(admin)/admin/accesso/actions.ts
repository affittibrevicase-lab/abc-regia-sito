"use server";
import { revalidatePath } from "next/cache";
import type { SaveResult } from "@/components/admin/SaveForm";
import { requireAdmin } from "@/lib/admin-auth";
import { writeLock } from "@/lib/site-lock";

export async function saveLock(f: FormData): Promise<SaveResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Demo: collega Supabase per salvare le modifiche." };
  const locked = f.get("locked") === "on";
  const password = String(f.get("password") ?? "").trim();
  if (locked && password.length < 8) return { ok: false, error: "La password deve avere almeno 8 caratteri." };
  try {
    await writeLock({ locked, password, owners_open: f.get("owners_open") === "on" });
  } catch (e) {
    console.error("site lock save", e);
    return { ok: false, error: "Non salvato. Riprova." };
  }
  revalidatePath("/admin/accesso");
  return { ok: true };
}
