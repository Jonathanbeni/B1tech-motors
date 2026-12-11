import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Pages de l'espace client accessibles sans être connecté */
const CLIENT_PUBLIC = ["/compte/connexion", "/compte/inscription", "/compte/mot-de-passe-oublie"];

/**
 * Protège le back-office et l'espace client : rafraîchit la session Supabase et renvoie
 * vers la page de connexion si personne n'est connecté.
 * (Le rôle « admin » est vérifié ensuite dans les pages et par la base.)
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const path = request.nextUrl.pathname;

  if (!url || !key) {
    // Supabase pas encore configuré : on laisse la page afficher un message explicatif.
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(toSet) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const go = (pathname: string, next?: string) => {
    const target = request.nextUrl.clone();
    target.pathname = pathname;
    target.search = next ? `?next=${encodeURIComponent(next)}` : "";
    const redirect = NextResponse.redirect(target);
    // garde les cookies de session éventuellement rafraîchis
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  };

  if (path.startsWith("/admin")) {
    const isLogin = path.startsWith("/admin/connexion");
    if (!user && !isLogin) return go("/admin/connexion");
    if (user && isLogin) return go("/admin");
  } else {
    const isPublic = CLIENT_PUBLIC.some((p) => path.startsWith(p));
    if (!user && !isPublic) return go("/compte/connexion", path);
    // Déjà connecté : inutile de revoir la connexion ou l'inscription
    if (user && isPublic) return go("/compte");
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/compte/:path*"],
};
