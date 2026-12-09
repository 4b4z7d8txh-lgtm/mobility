import { SCREEN_TESTS } from '../data/screenTests';
import type { BodyArea, ScreenResult } from '../types';

export interface Priority {
  area: BodyArea;
  score: number; // average 1–5
  /** 0–1, higher = needs more work */
  weight: number;
}

/** Per-area average score from a screen result. */
export function areaScores(result: ScreenResult): Partial<Record<BodyArea, number>> {
  const sums = new Map<BodyArea, { t: number; n: number }>();
  for (const test of SCREEN_TESTS) {
    const r = result.results[test.id];
    if (!r) continue;
    for (const a of test.areas) {
      const cur = sums.get(a) ?? { t: 0, n: 0 };
      cur.t += r.score;
      cur.n += 1;
      sums.set(a, cur);
    }
  }
  const out: Partial<Record<BodyArea, number>> = {};
  sums.forEach((v, k) => (out[k] = v.t / v.n));
  return out;
}

/** Areas scoring 3 or below, worst first (max 3). These weight the recommendations. */
export function priorityAreas(result: ScreenResult | undefined, max = 3): Priority[] {
  if (!result) return [];
  return Object.entries(areaScores(result))
    .map(([area, score]) => ({ area: area as BodyArea, score: score!, weight: (5 - score!) / 4 }))
    .filter((p) => p.score <= 3)
    .sort((a, b) => a.score - b.score)
    .slice(0, max);
}

/** Left/right differences worth flagging (≥ 2 score points). */
export function asymmetries(result: ScreenResult) {
  return SCREEN_TESTS.filter((t) => t.bilateral)
    .map((t) => ({ test: t, r: result.results[t.id] }))
    .filter(({ r }) => r && r.left !== undefined && r.right !== undefined)
    .map(({ test, r }) => ({ test, left: r!.left!, right: r!.right! }))
    .filter(({ test, left, right }) =>
      test.measure === 'score' ? Math.abs(left - right) >= 2 : Math.abs(left - right) >= (test.measure === 'cm' ? 2 : 10),
    );
}
