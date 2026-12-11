import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createJsClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

/** Vrai quand les clés Supabase sont renseignées dans .env.local */
export const supabaseConfigured = Boolean(url && publishableKey && secretKey);

/**
 * Client lié à l'utilisateur connecté (lit la session dans les cookies).
 * Les règles RLS de la base s'appliquent : il ne voit que ce qu'il a le droit de voir.
 */
export async function createClient() {
  const cookieStore = await cookies();
  // Supabase lit l'heure (expiration de la session) : à faire au moment de la visite, jamais pendant le pré-rendu
  await io();
  return createServerClient(url!, publishableKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(toSet) {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Appelé depuis un Server Component : sans effet, le proxy rafraîchit la session.
        }
      },
    },
  });
}

/**
 * Client « serveur » avec la clé secrète : contourne RLS.
 * À utiliser UNIQUEMENT côté serveur, pour des opérations contrôlées (ex. enregistrer un devis).
 */
export function createAdminClient() {
  return createJsClient(url!, secretKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
