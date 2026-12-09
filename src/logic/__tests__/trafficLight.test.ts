import { describe, expect, it } from 'vitest';
import type { CheckIn, Niggle } from '../../types';
import { evaluateTrafficLight } from '../trafficLight';

const n = (area: Niggle['area'], severity: number, flags: Niggle['flags'] = {}): Niggle => ({ area, severity, flags });
const ci = (date: string, niggles: Niggle[] = [], soreness = 2): CheckIn => ({ date, soreness, niggles });

describe('evaluateTrafficLight', () => {
  it('is green with no niggles', () => {
    const r = evaluateTrafficLight([ci('2026-12-09')], '2026-12-09');
    expect(r.overall).toBe('green');
    expect(r.needsCheckIn).toBe(false);
  });

  it('asks for a check-in when none exists today', () => {
    expect(evaluateTrafficLight([], '2026-12-09')).toMatchObject({ overall: 'green', needsCheckIn: true });
  });

  it('is green for a minor niggle (1–2) on a single day', () => {
    expect(evaluateTrafficLight([ci('2026-12-09', [n('calves', 2)])], '2026-12-09').overall).toBe('green');
  });

  it('is amber for a niggle of 3–5', () => {
    const r = evaluateTrafficLight([ci('2026-12-09', [n('knees', 4)])], '2026-12-09');
    expect(r.overall).toBe('amber');
    expect(r.amberAreas).toEqual(['knees']);
  });

  it('is amber when the same area is logged 3 days running, even at low severity', () => {
    const c = [ci('2026-12-07', [n('calves', 2)]), ci('2026-12-08', [n('calves', 1)]), ci('2026-12-09', [n('calves', 2)])];
    const r = evaluateTrafficLight(c, '2026-12-09');
    expect(r.overall).toBe('amber');
    expect(r.areas[0].streak).toBe(3);
  });

  it('does not count a broken streak', () => {
    const c = [ci('2026-12-06', [n('calves', 2)]), ci('2026-12-08', [n('calves', 1)]), ci('2026-12-09', [n('calves', 2)])];
    expect(evaluateTrafficLight(c, '2026-12-09').overall).toBe('green');
  });

  it('is red for pain 6+', () => {
    const r = evaluateTrafficLight([ci('2026-12-09', [n('achilles', 6)])], '2026-12-09');
    expect(r.overall).toBe('red');
    expect(r.redAreas).toEqual(['achilles']);
  });

  it.each([['sharp'], ['worsening'], ['swelling'], ['pinsNeedles']] as const)('is red for the "%s" flag even at low severity', (flag) => {
    const r = evaluateTrafficLight([ci('2026-12-09', [n('lower-back', 2, { [flag]: true })])], '2026-12-09');
    expect(r.overall).toBe('red');
  });

  it('is red when severity rises 3 check-ins in a row', () => {
    const c = [ci('2026-12-07', [n('knees', 1)]), ci('2026-12-08', [n('knees', 2)]), ci('2026-12-09', [n('knees', 3)])];
    expect(evaluateTrafficLight(c, '2026-12-09').overall).toBe('red');
  });

  it('red beats amber in another area', () => {
    const r = evaluateTrafficLight([ci('2026-12-09', [n('knees', 4), n('calves', 7)])], '2026-12-09');
    expect(r.overall).toBe('red');
    expect(r.amberAreas).toEqual(['knees']);
    expect(r.redAreas).toEqual(['calves']);
  });

  it('red persists until a newer check-in clears it', () => {
    const c = [ci('2026-12-01', [n('calves', 7)])];
    expect(evaluateTrafficLight(c, '2026-12-09').overall).toBe('red');
    expect(evaluateTrafficLight([...c, ci('2026-12-09')], '2026-12-09').overall).toBe('green');
  });

  it('amber expires after 2 days without a check-in', () => {
    const c = [ci('2026-12-05', [n('knees', 4)])];
    expect(evaluateTrafficLight(c, '2026-12-07').overall).toBe('amber');
    expect(evaluateTrafficLight(c, '2026-12-08').overall).toBe('green');
  });

  it('high overall soreness makes the day amber', () => {
    const r = evaluateTrafficLight([ci('2026-12-09', [], 8)], '2026-12-09');
    expect(r.overall).toBe('amber');
    expect(r.amberAreas).toEqual([]);
  });

  it('ignores check-ins after the evaluated date', () => {
    expect(evaluateTrafficLight([ci('2026-12-10', [n('calves', 9)])], '2026-12-09').overall).toBe('green');
  });
});
