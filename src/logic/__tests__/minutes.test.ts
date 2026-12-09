import { describe, expect, it } from 'vitest';
import seed from '../../data/videos.json';
import { DEFAULT_SETTINGS } from '../../data/defaults';
import type { Video } from '../../types';
import { recommendWeek } from '../recommender';
import { evaluateTrafficLight } from '../trafficLight';

describe('time budget', () => {
  it.each([10, 15, 20, 30])('keeps a normal week close to %i min/day', (minutesPerDay) => {
    const settings = { ...DEFAULT_SETTINGS, minutesPerDay, eventDate: '2027-03-20' };
    const week = recommendWeek('2026-12-07', { settings, videos: seed.videos as Video[], history: [], traffic: evaluateTrafficLight([], '2026-12-07'), priorities: [] });
    for (const d of week) {
      const total = d.slots.reduce((a, s) => a + (s.video?.durationMin ?? 0), 0);
      expect(total).toBeLessThanOrEqual(Math.max(d.totalTargetMin * 1.35, d.totalTargetMin + 4));
    }
  });
});
