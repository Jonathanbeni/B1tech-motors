import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/compte";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

const TYPES: EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

/**
 * Arrivée depuis un lien reçu par e-mail (confirmation d'inscription, mot de passe oublié).
 * Accepte les deux formats de lien de Supabase :
 *  - ?code=…                 (modèles d'e-mail par défaut)
 *  - ?token_hash=…&type=…    (modèles personnalisés, fonctionne aussi depuis un autre navigateur)
 * Ouvre la session puis redirige vers la page demandée (paramètre next).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = safeNext(params.get("next"));
  const fail = new URL("/compte/connexion?erreur=lien", request.url);

  if (!supabaseConfigured || params.get("error")) return NextResponse.redirect(fail);

  const supabase = await createClient();
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;

  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type && TYPES.includes(type)) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  }

  return NextResponse.redirect(ok ? new URL(next, request.url) : fail);
}
