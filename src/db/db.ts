import Dexie, { type EntityTable } from 'dexie';
import { DEFAULT_SETTINGS } from '../data/defaults';
import type { CheckIn, CompletedSession, ScreenResult, Settings, SlotChoice, Video } from '../types';

export class MobilityDB extends Dexie {
  settings!: EntityTable<Settings, 'key'>;
  customVideos!: EntityTable<Video, 'id'>;
  sessions!: EntityTable<CompletedSession, 'id'>;
  checkins!: EntityTable<CheckIn, 'date'>;
  screens!: EntityTable<ScreenResult, 'id'>;
  choices!: EntityTable<SlotChoice, 'key'>;

  constructor(name = 'hyrox-mobility') {
    super(name);
    this.version(1).stores({
      settings: 'key',
      customVideos: 'id',
      sessions: '++id, date',
      checkins: 'date',
      screens: '++id, date',
      choices: 'key',
    });
  }
}

export const db = new MobilityDB();

export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...((await db.settings.get('main')) ?? {}) };
}

export async function saveSettings(patch: Partial<Settings>) {
  const cur = await getSettings();
  await db.settings.put({ ...cur, ...patch, key: 'main' });
}
