import { LoginForm } from "@/components/admin/LoginForm";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "@/lib/supabase/env";

export default async function Login({ searchParams }: PageProps<"/admin/login">) {
  const sp = await searchParams;
  return (
    <div className="mx-auto mt-10 max-w-sm">
      <div className="card p-6">
        <h1 className="text-xl font-semibold">Accesso</h1>
        {sp.error === "forbidden" && <p className="mt-2 text-sm text-g-red">Questo account non è amministratore.</p>}
        {hasSupabase() ? <LoginForm next={typeof sp.next === "string" ? sp.next : "/admin"} url={SUPABASE_URL} anonKey={SUPABASE_ANON_KEY} /> : <p className="mt-3 text-sm text-muted">Demo: nessun accesso necessario.</p>}
      </div>
    </div>
  );
}
