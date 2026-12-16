export default async function Login({ searchParams }: PageProps<"/admin/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/admin";
  return (
    <div className="mx-auto mt-10 max-w-sm">
      <form method="post" action="/api/admin/login" className="card grid gap-3 p-6">
        <h1 className="text-xl font-semibold">Accesso al pannello</h1>
        <input type="hidden" name="next" value={next} />
        <input name="user" required autoComplete="username" placeholder="Utente" className="input" defaultValue="admin" />
        <input name="password" type="password" required autoComplete="current-password" placeholder="Password" className="input" />
        {sp.error && <p className="text-sm text-g-red">Utente o password errati.</p>}
        <button className="btn-primary">Entra</button>
      </form>
    </div>
  );
}
