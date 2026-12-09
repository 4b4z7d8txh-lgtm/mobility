import type { CompletedSession, Phase } from '../types';
import { addDays, diffDays, startOfWeek } from './dates';
import { getPhase } from './phases';

/** Consecutive days with at least one session, ending today (or yesterday if today isn't done yet). */
export function currentStreak(sessions: CompletedSession[], todayDate: string): number {
  const days = new Set(sessions.map((s) => s.date));
  let d = days.has(todayDate) ? todayDate : addDays(todayDate, -1);
  let n = 0;
  while (days.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function longestStreak(sessions: CompletedSession[]): number {
  const days = [...new Set(sessions.map((s) => s.date))].sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && diffDays(days[i - 1], days[i]) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

export interface WeekStat {
  week: string; // Monday
  sessions: number;
  minutes: number;
}

export function weeklyStats(sessions: CompletedSession[], todayDate: string, weeks = 8): WeekStat[] {
  const thisWeek = startOfWeek(todayDate);
  const out: WeekStat[] = Array.from({ length: weeks }, (_, i) => ({
    week: addDays(thisWeek, -7 * (weeks - 1 - i)),
    sessions: 0,
    minutes: 0,
  }));
  for (const s of sessions) {
    const w = out.find((x) => x.week === startOfWeek(s.date));
    if (w) {
      w.sessions++;
      w.minutes += s.minutes;
    }
  }
  return out;
}

/** Minutes per day for the heatmap. */
export function dailyMinutes(sessions: CompletedSession[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const s of sessions) m.set(s.date, (m.get(s.date) ?? 0) + s.minutes);
  return m;
}

/** % of elapsed days in each phase with at least one completed session. */
export function phaseCompletion(
  sessions: CompletedSession[],
  eventDate: string | null,
  todayDate: string,
  since: string,
): { phase: Phase; days: number; done: number; pct: number }[] {
  const done = new Set(sessions.map((s) => s.date));
  const acc = new Map<Phase, { days: number; done: number }>();
  for (let d = since; d <= todayDate; d = addDays(d, 1)) {
    const p = getPhase(d, eventDate).phase;
    const cur = acc.get(p) ?? { days: 0, done: 0 };
    cur.days++;
    if (done.has(d)) cur.done++;
    acc.set(p, cur);
  }
  return [...acc.entries()].map(([phase, v]) => ({ phase, ...v, pct: v.days ? Math.round((v.done / v.days) * 100) : 0 }));
}
