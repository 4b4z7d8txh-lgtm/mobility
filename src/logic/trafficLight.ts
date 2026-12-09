import type { BodyArea, CheckIn, Light, Niggle } from '../types';
import { addDays, diffDays } from './dates';

export interface AreaStatus {
  area: BodyArea;
  light: Light;
  severity: number;
  /** Consecutive days (ending at the latest check-in) this area has been logged. */
  streak: number;
  reasons: string[];
}

export interface TrafficResult {
  overall: Light;
  areas: AreaStatus[];
  redAreas: BodyArea[];
  amberAreas: BodyArea[];
  reasons: string[];
  /** Date of the check-in the result is based on, if any. */
  basedOn: string | null;
  /** True if there is no check-in for `date`. */
  needsCheckIn: boolean;
}

export const RED_SEVERITY = 6;
export const AMBER_MIN = 3;
export const AMBER_STREAK_DAYS = 3;
/** Amber signals expire after this many days without a new check-in. Red never expires on its own. */
export const AMBER_STALE_DAYS = 2;
export const HIGH_SORENESS = 7;

const hasRedFlag = (n: Niggle) =>
  !!(n.flags.sharp || n.flags.worsening || n.flags.swelling || n.flags.pinsNeedles);

const flagText = (n: Niggle) =>
  [
    n.flags.sharp && 'sharp pain',
    n.flags.worsening && 'worsening',
    n.flags.swelling && 'swelling',
    n.flags.pinsNeedles && 'pins and needles',
  ].filter(Boolean) as string[];

/**
 * Evaluate the injury traffic light for `date` from all check-ins.
 *
 * Rules:
 *  - RED  : severity ≥ 6, any red flag (sharp, worsening, swelling, pins and needles),
 *           or severity rising on 3 consecutive check-in days. Red persists until a newer check-in clears it.
 *  - AMBER: severity 3–5, or the same area logged on 3+ consecutive days.
 *           Overall soreness ≥ 7 also makes the day amber.
 *  - GREEN: otherwise.
 */
export function evaluateTrafficLight(checkins: CheckIn[], date: string): TrafficResult {
  const past = checkins.filter((c) => c.date <= date).sort((a, b) => (a.date < b.date ? -1 : 1));
  const latest = past[past.length - 1];
  const base: TrafficResult = {
    overall: 'green',
    areas: [],
    redAreas: [],
    amberAreas: [],
    reasons: [],
    basedOn: latest?.date ?? null,
    needsCheckIn: !latest || latest.date !== date,
  };
  if (!latest) return base;

  const age = diffDays(latest.date, date);
  const byDate = new Map(past.map((c) => [c.date, c]));
  const severityOn = (d: string, area: BodyArea) =>
    byDate.get(d)?.niggles.find((n) => n.area === area)?.severity;

  const areas: AreaStatus[] = [];
  for (const n of latest.niggles) {
    // Consecutive-day streak ending at the latest check-in.
    let streak = 0;
    const sev: number[] = [];
    for (let d = latest.date; ; d = addDays(d, -1)) {
      const s = severityOn(d, n.area);
      if (s === undefined || s <= 0) break;
      streak++;
      sev.unshift(s);
    }
    const rising = sev.length >= 3 && sev[sev.length - 1] > sev[sev.length - 2] && sev[sev.length - 2] > sev[sev.length - 3];

    const reasons: string[] = [];
    let light: Light = 'green';
    if (n.severity >= RED_SEVERITY) reasons.push(`pain ${n.severity}/10`);
    reasons.push(...flagText(n));
    if (rising) reasons.push('getting worse 3 days running');
    if (reasons.length) light = 'red';
    else if (age <= AMBER_STALE_DAYS) {
      if (n.severity >= AMBER_MIN) reasons.push(`niggle ${n.severity}/10`);
      if (streak >= AMBER_STREAK_DAYS && n.severity > 0) reasons.push(`${streak} days in a row`);
      if (reasons.length) light = 'amber';
    }
    if (n.severity > 0 || hasRedFlag(n)) areas.push({ area: n.area, light, severity: n.severity, streak, reasons });
  }

  const redAreas = areas.filter((a) => a.light === 'red').map((a) => a.area);
  const amberAreas = areas.filter((a) => a.light === 'amber').map((a) => a.area);
  const reasons: string[] = [];
  let overall: Light = 'green';
  if (redAreas.length) overall = 'red';
  else if (amberAreas.length) overall = 'amber';
  if (age <= AMBER_STALE_DAYS && latest.soreness >= HIGH_SORENESS) {
    reasons.push(`high overall soreness (${latest.soreness}/10)`);
    if (overall === 'green') overall = 'amber';
  }
  return { ...base, overall, areas, redAreas, amberAreas, reasons };
}

export const LIGHT_COPY: Record<Light, { title: string; body: string }> = {
  green: { title: 'Green: train as planned', body: 'No warning signs logged. Do your planned session.' },
  amber: {
    title: 'Amber: go gentler',
    body: 'Gentler videos have been swapped in for the flagged areas. Reduce load on that area and keep checking in.',
  },
  red: {
    title: 'Red: rest that area and see a physio',
    body: 'Sharp, worsening or high pain, swelling, or pins and needles are warning signs. Skip intense work for that area and get it assessed by a physiotherapist or doctor. Seek urgent care for severe pain, numbness or loss of function.',
  },
};
