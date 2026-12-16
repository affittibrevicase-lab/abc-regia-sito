"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Same login as the management portal: 6-digit code sent by email (Supabase OTP). */
export function LoginForm({ next, url, anonKey }: { next: string; url: string; anonKey: string }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [msg, setMsg] = useState<string | null>(null);
  const supabase = createClient(url, anonKey);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (error) setMsg(`Errore: ${error.message}`);
    else setStep("code");
  }
  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
    if (error) setMsg(`Codice non valido o scaduto (${error.message})`);
    else window.location.href = next.startsWith("/admin") ? next : "/admin";
  }

  return step === "email" ? (
    <form onSubmit={sendCode} className="mt-4 grid gap-3">
      <input className="input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button className="btn-primary">Invia codice</button>
      {msg && <p className="text-sm text-g-red">{msg}</p>}
    </form>
  ) : (
    <form onSubmit={verify} className="mt-4 grid gap-3">
      <p className="text-sm text-muted">Abbiamo inviato un codice a {email}.</p>
      <input className="input text-center text-2xl tracking-widest" inputMode="numeric" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value)} />
      <button className="btn-primary">Entra</button>
      {msg && <p className="text-sm text-g-red">{msg}</p>}
    </form>
  );
}
