import { db, type MobilityDB } from './db';

export const BACKUP_APP = 'hyrox-mobility';
export const BACKUP_VERSION = 1;

const TABLES = ['settings', 'customVideos', 'sessions', 'checkins', 'screens', 'choices'] as const;
type TableName = (typeof TABLES)[number];

export interface Backup {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  data: Record<TableName, unknown[]>;
}

export async function exportAll(database: MobilityDB = db): Promise<Backup> {
  const data = {} as Backup['data'];
  for (const t of TABLES) data[t] = await database.table(t).toArray();
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data };
}

export function validateBackup(x: unknown): asserts x is Backup {
  const b = x as Backup;
  if (!b || b.app !== BACKUP_APP || typeof b.data !== 'object') throw new Error('Not a HYROX Mobility backup file.');
  if (b.version > BACKUP_VERSION) throw new Error('This backup was made by a newer version of the app.');
  for (const t of TABLES) if (b.data[t] && !Array.isArray(b.data[t])) throw new Error(`Invalid data for "${t}".`);
}

/** Replace all local data with the backup contents. */
export async function importAll(x: unknown, database: MobilityDB = db) {
  validateBackup(x);
  await database.transaction('rw', TABLES.map((t) => database.table(t)), async () => {
    for (const t of TABLES) {
      await database.table(t).clear();
      const rows = x.data[t] ?? [];
      if (rows.length) await database.table(t).bulkPut(rows);
    }
  });
}

export function downloadJSON(obj: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
