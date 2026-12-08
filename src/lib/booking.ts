/**
 * Calcul des créneaux de rendez-vous disponibles.
 * Fonctions « pures » (sans base de données) : faciles à tester et à relire.
 * Toutes les heures sont celles de la France (Europe/Paris), changement d'heure compris.
 */

export const TZ = "Europe/Paris";

export const bookingConfig = {
  /** Durée d'un créneau, en minutes */
  slotMinutes: 120,
  /** Nombre de jours proposés à l'avance */
  daysAhead: 21,
  /** Délai minimum avant un rendez-vous, en heures */
  minNoticeHours: 20,
};

export type Rule = { weekday: number; active: boolean; start_time: string; end_time: string };
export type Busy = { debut: string; fin: string };
export type Slot = { start: string; end: string; label: string; endLabel: string };
export type Day = { date: string; label: string; slots: Slot[] };

/** Décalage (en minutes) entre Paris et UTC à un instant donné */
function parisOffsetMinutes(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(at);
  const n = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"));
  return Math.round((asUtc - Math.floor(at.getTime() / 60000) * 60000) / 60000);
}

/** « 2026-12-15 » + « 09:30 » (heure de Paris) → instant exact */
export function parisToUtc(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  let at = new Date(guess - parisOffsetMinutes(new Date(guess)) * 60000);
  // Second passage : corrige les jours de changement d'heure
  at = new Date(guess - parisOffsetMinutes(at) * 60000);
  return at;
}

/** Date du jour à Paris, au format AAAA-MM-JJ */
export function parisDate(at: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Jour de la semaine ISO : 1 = lundi … 7 = dimanche */
export function isoWeekday(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return w === 0 ? 7 : w;
}

const toMinutes = (t: string) => {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};
const toTime = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export const formatDay = (date: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${date}T12:00:00Z`),
  );

export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(
    new Date(iso),
  );

/**
 * Liste des jours et créneaux libres.
 * - suit les horaires de chaque jour de la semaine (`rules`)
 * - saute les jours fermés (`blocked`)
 * - retire les créneaux qui chevauchent un rendez-vous existant (`busy`)
 * - respecte un délai minimum avant le rendez-vous
 */
export function buildDays({
  now,
  rules,
  blocked,
  busy,
  config = bookingConfig,
}: {
  now: Date;
  rules: Rule[];
  blocked: string[];
  busy: Busy[];
  config?: typeof bookingConfig;
}): Day[] {
  const earliest = now.getTime() + config.minNoticeHours * 3600_000;
  const blockedSet = new Set(blocked);
  const busyRanges = busy.map((b) => [new Date(b.debut).getTime(), new Date(b.fin).getTime()] as const);
  const today = parisDate(now);
  const days: Day[] = [];

  for (let i = 0; i <= config.daysAhead; i++) {
    const date = addDays(today, i);
    if (blockedSet.has(date)) continue;
    const rule = rules.find((r) => r.weekday === isoWeekday(date));
    if (!rule?.active) continue;

    const slots: Slot[] = [];
    const end = toMinutes(rule.end_time);
    for (let t = toMinutes(rule.start_time); t + config.slotMinutes <= end; t += config.slotMinutes) {
      const label = toTime(t);
      const s = parisToUtc(date, label).getTime();
      const e = parisToUtc(date, toTime(t + config.slotMinutes)).getTime();
      if (s < earliest) continue;
      if (busyRanges.some(([bs, be]) => s < be && e > bs)) continue;
      slots.push({ start: new Date(s).toISOString(), end: new Date(e).toISOString(), label, endLabel: toTime(t + config.slotMinutes) });
    }
    if (slots.length) days.push({ date, label: formatDay(date), slots });
  }
  return days;
}
