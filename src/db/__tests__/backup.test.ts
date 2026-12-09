import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../data/defaults';
import { exportAll, importAll } from '../backup';
import { MobilityDB } from '../db';

describe('backup', () => {
  it('round-trips all tables', async () => {
    const a = new MobilityDB('a');
    await a.settings.put({ ...DEFAULT_SETTINGS, eventDate: '2027-03-20' });
    await a.checkins.put({ date: '2026-12-09', soreness: 3, niggles: [{ area: 'knees', severity: 4, flags: {} }] });
    await a.sessions.add({ date: '2026-12-09', completedAt: 'x', slot: 'pre', title: 't', minutes: 10, phase: 'base', dayType: 'rest' });
    const dump = JSON.parse(JSON.stringify(await exportAll(a)));

    const b = new MobilityDB('b');
    await b.sessions.add({ date: '2020-01-01', completedAt: 'old', slot: 'x', title: 'old', minutes: 1, phase: 'base', dayType: 'rest' });
    await importAll(dump, b);
    expect((await b.settings.get('main'))?.eventDate).toBe('2027-03-20');
    expect(await b.sessions.count()).toBe(1);
    expect((await b.checkins.get('2026-12-09'))?.niggles[0].area).toBe('knees');
  });

  it('rejects files that are not backups', async () => {
    await expect(importAll({ foo: 1 }, new MobilityDB('c'))).rejects.toThrow(/Not a HYROX Mobility backup/);
  });
});
