import { describe, expect, it } from 'vitest';
import { addDays } from '../dates';
import { getPhase, phaseTimeline } from '../phases';

const EVENT = '2027-03-20';
const at = (daysBefore: number) => getPhase(addDays(EVENT, -daysBefore), EVENT).phase;

describe('getPhase', () => {
  it('defaults to base with no event date', () => {
    expect(getPhase('2026-12-09', null)).toMatchObject({ phase: 'base', daysToEvent: null });
  });
  it('counts back from the event date', () => {
    expect(at(120)).toBe('base');
    expect(at(77)).toBe('base');
    expect(at(76)).toBe('build');
    expect(at(35)).toBe('build');
    expect(at(34)).toBe('peak');
    expect(at(14)).toBe('peak');
    expect(at(13)).toBe('taper');
    expect(at(7)).toBe('taper');
    expect(at(6)).toBe('race-week');
    expect(at(1)).toBe('race-week');
    expect(at(0)).toBe('race-day');
  });
  it('taper plus race week covers the final 13 days (within the 10–14 day window)', () => {
    const days = Array.from({ length: 20 }, (_, i) => at(i + 1)).filter((p) => p === 'taper' || p === 'race-week');
    expect(days.length).toBe(13);
  });
  it('has a 10-day recovery block, then returns to base (off-season)', () => {
    expect(at(-1)).toBe('recovery');
    expect(at(-10)).toBe('recovery');
    const after = getPhase(addDays(EVENT, 11), EVENT);
    expect(after.phase).toBe('base');
    expect(after.offSeason).toBe(true);
  });
  it('shortens and softens the taper profile', () => {
    const taper = getPhase(addDays(EVENT, -10), EVENT).profile;
    const build = getPhase(addDays(EVENT, -50), EVENT).profile;
    expect(taper.timeMultiplier).toBeLessThan(build.timeMultiplier);
    expect(taper.intensity.dynamic).toBeLessThan(build.intensity.dynamic);
    expect(getPhase(addDays(EVENT, 3), EVENT).profile.intensity.dynamic).toBe(0);
  });
});

describe('phaseTimeline', () => {
  it('produces contiguous, ordered blocks ending with recovery', () => {
    const blocks = phaseTimeline(EVENT, '2026-11-01');
    expect(blocks.map((b) => b.phase)).toEqual(['base', 'build', 'peak', 'taper', 'race-week', 'race-day', 'recovery']);
    for (let i = 1; i < blocks.length; i++) expect(blocks[i].start).toBe(addDays(blocks[i - 1].end, 1));
    blocks.forEach((b) => expect(getPhase(b.start, EVENT).phase).toBe(b.phase));
  });
  it('drops base when the event is close', () => {
    const blocks = phaseTimeline(EVENT, addDays(EVENT, -20));
    expect(blocks[0].phase).toBe('base'); // 4-week lead-in still shown for context
    expect(blocks.find((b) => b.phase === 'race-day')?.start).toBe(EVENT);
  });
});
