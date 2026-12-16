import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    const al = (request.headers.get("accept-language") || "").toLowerCase();
    const lang = al.startsWith("ru") ? "ru" : al.startsWith("it") || !al ? "it" : "en";
    return NextResponse.redirect(new URL(`/${lang}`, request.url));
  }

  // Admin: refresh the Supabase session cookie and send anonymous visitors to the login page.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  if (!data.user && pathname !== "/admin/login") {
    return NextResponse.redirect(new URL(`/admin/login?next=${encodeURIComponent(pathname)}`, request.url));
  }
  return response;
}

export const config = { matcher: ["/", "/admin/:path*"] };
