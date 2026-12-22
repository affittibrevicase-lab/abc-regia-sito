"use client";
import { useState, useTransition } from "react";

export type SaveResult = { ok: true } | { ok: false; error: string };

/** Form for a server action that says whether it worked. What was typed stays in place if saving fails. */
export function SaveForm({ action, children, button = "Salva", clear = false, className, buttonClass = "" }: {
  action: (f: FormData) => Promise<SaveResult>;
  children: React.ReactNode;
  button?: string;
  /** Empty the fields after saving, for "add new" forms. */
  clear?: boolean;
  className?: string;
  buttonClass?: string;
}) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<SaveResult | null>(null);
  return (
    <form
      className={className}
      onChange={() => setResult(null)}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        start(async () => {
          const r = await action(data).catch((err: unknown): SaveResult => {
            // Next.js signals a redirect with an error that must pass through.
            if (typeof err === "object" && err && "digest" in err && String(err.digest).startsWith("NEXT_")) throw err;
            return { ok: false, error: "Connessione non riuscita. Riprova." };
          });
          setResult(r);
          if (r?.ok && clear) form.reset();
        });
      }}
    >
      {children}
      <div className={buttonClass}>
        <button className="btn-primary min-h-11" disabled={pending}>{pending ? "Salvo…" : button}</button>
        <p role="status" className={`mt-1 min-h-5 text-sm font-medium ${result?.ok ? "text-g-green" : "text-g-red"}`}>
          {result && (result.ok ? "✓ Salvato" : result.error)}
        </p>
      </div>
    </form>
  );
}
