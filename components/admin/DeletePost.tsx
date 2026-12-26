"use client";
import { useState } from "react";

/** Two taps to delete an article: there is no way back. */
export function DeletePost({ action }: { action: () => Promise<void> }) {
  const [sure, setSure] = useState(false);
  if (!sure) return <button type="button" className="btn min-h-11 text-g-red" onClick={() => setSure(true)}>Elimina articolo</button>;
  return (
    <form action={action} className="card flex flex-wrap items-center gap-3 p-4">
      <p className="font-medium">Eliminare per sempre? Per nasconderlo basta togliere «Pubblicato».</p>
      <button className="btn min-h-11 bg-g-red text-white">Sì, elimina</button>
      <button type="button" className="btn-ghost min-h-11" onClick={() => setSure(false)}>No</button>
    </form>
  );
}
