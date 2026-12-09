import { describe, expect, it } from 'vitest';
import seed from '../../data/videos.json';
import { DEFAULT_SETTINGS } from '../../data/defaults';
import type { CheckIn, Settings, Video } from '../../types';
import { recommendDay } from '../recommender';
import { evaluateTrafficLight } from '../trafficLight';

const videos = seed.videos as Video[];
const settings: Settings = { ...DEFAULT_SETTINGS, eventDate: '2027-03-20', onboarded: true };
const green = evaluateTrafficLight([], '2026-12-07');
const base = { settings, videos, history: [], traffic: green, priorities: [] };

describe('recommendDay', () => {
  it('gives a strength day a pre-lift warm-up and a cool-down', () => {
    const r = recommendDay({ ...base, date: '2026-12-07' }); // Monday
    expect(r.dayType).toBe('strength');
    expect(r.slots.map((s) => s.template.key)).toEqual(['pre', 'post']);
    expect(r.slots[0].video?.tags).toEqual(expect.arrayContaining(['pre-lift']));
    expect(r.slots.every((s) => s.video)).toBe(true);
  });

  it('gives a rest day one longer recovery session', () => {
    const r = recommendDay({ ...base, date: '2026-12-09' }); // Wednesday
    expect(r.dayType).toBe('rest');
    expect(r.slots).toHaveLength(1);
    expect(r.totalTargetMin).toBeGreaterThan(settings.minutesPerDay);
  });

  it('never offers non-gentle videos for a red area', () => {
    const c: CheckIn[] = [{ date: '2026-12-08', soreness: 3, niggles: [{ area: 'calves', severity: 7, flags: {} }] }];
    const traffic = evaluateTrafficLight(c, '2026-12-08');
    const r = recommendDay({ ...base, traffic, date: '2026-12-08' }); // Tuesday interval run
    for (const s of r.slots)
      for (const v of [s.video!, ...s.alternatives]) {
        if (v.bodyAreas.includes('calves')) expect(v.intensity).toBe('gentle');
        expect(v.intensity).not.toBe('dynamic');
      }
    expect(r.hiddenCount).toBeGreaterThan(0);
  });

  it('removes dynamic work for an amber area', () => {
    const c: CheckIn[] = [{ date: '2026-12-07', soreness: 3, niggles: [{ area: 'hips', severity: 4, flags: {} }] }];
    const traffic = evaluateTrafficLight(c, '2026-12-07');
    const r = recommendDay({ ...base, traffic, date: '2026-12-07' });
    for (const s of r.slots)
      for (const v of [s.video!, ...s.alternatives])
        if (v.bodyAreas.includes('hips')) expect(v.intensity).not.toBe('dynamic');
  });

  it('uses only gentle work in post-race recovery', () => {
    const r = recommendDay({ ...base, date: '2027-03-22' });
    expect(r.phase.phase).toBe('recovery');
    for (const s of r.slots) for (const v of [s.video!, ...s.alternatives]) expect(v.intensity).not.toBe('dynamic');
  });

  it('keeps a user swap', () => {
    const first = recommendDay({ ...base, date: '2026-12-07' });
    const alt = first.slots[0].alternatives[0];
    const r = recommendDay({ ...base, date: '2026-12-07', choices: { pre: alt.id } });
    expect(r.slots[0].video?.id).toBe(alt.id);
    expect(r.slots[0].chosenByUser).toBe(true);
  });

  it('weights priority areas from the mobility screen', () => {
    const r = recommendDay({ ...base, date: '2026-12-09', priorities: [{ area: 'ankles', score: 1, weight: 1 }] });
    expect(r.slots[0].template.areas).toEqual(['ankles']);
  });
});
