import "server-only";
import { addDays, bookingConfig, buildDays, parisDate, type Busy, type Day, type Rule } from "./booking";
import { createAdminClient } from "./supabase/server";

/**
 * Lit les horaires, les jours fermés et les rendez-vous déjà pris,
 * puis calcule les créneaux libres. Utilise la clé secrète (côté serveur uniquement) :
 * aucune donnée personnelle n'est renvoyée au navigateur, seulement des horaires.
 */
export async function getFreeDays(now = new Date()): Promise<{ days: Day[]; error?: string }> {
  const db = createAdminClient();
  const from = parisDate(now);
  const to = addDays(from, bookingConfig.daysAhead + 1);

  const [rules, blocked, busy] = await Promise.all([
    db.from("availability_rules").select("weekday, active, start_time, end_time"),
    db.from("blocked_days").select("day").gte("day", from).lte("day", to),
    db
      .from("appointments")
      .select("debut, fin")
      .in("statut", ["demande", "confirme"])
      .gte("fin", now.toISOString())
      .lte("debut", `${to}T23:59:59Z`),
  ]);

  const error = rules.error?.message ?? blocked.error?.message ?? busy.error?.message;
  if (error) return { days: [], error };

  return {
    days: buildDays({
      now,
      rules: (rules.data ?? []) as Rule[],
      blocked: (blocked.data ?? []).map((b) => b.day as string),
      busy: (busy.data ?? []) as Busy[],
    }),
  };
}
