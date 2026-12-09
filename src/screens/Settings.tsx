import { useRef, useState } from 'react';
import { DisclaimerText } from '../components/Disclaimer';
import { EventFields, MinutesPicker, ScheduleEditor } from '../components/SettingsForms';
import { Button, Card, Header, Page, SectionTitle, Sheet } from '../components/ui';
import { db, saveSettings } from '../db/db';
import { downloadJSON, exportAll, importAll } from '../db/backup';
import { useSettings } from '../hooks/useData';
import { today } from '../logic/dates';
import type { Settings } from '../types';

export default function SettingsScreen() {
  const s = useSettings();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  if (!s) return null;
  const set = (p: Partial<Settings>) => saveSettings(p);

  const doExport = async () => {
    downloadJSON(await exportAll(), `hyrox-mobility-backup-${today()}.json`);
    setMsg('Backup downloaded.');
  };
  const doImport = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      if (!confirm('Replace ALL data on this device with this backup?')) return;
      await importAll(data);
      setMsg('Backup restored.');
    } catch (e) {
      setMsg(`Import failed: ${(e as Error).message}`);
    }
  };
  const reset = async () => {
    if (!confirm('Delete all sessions, check-ins, screens, your videos and settings on this device?')) return;
    await db.delete();
    location.reload();
  };

  return (
    <>
      <Header title="Settings" back />
      <Page>
        <SectionTitle>Race</SectionTitle>
        <Card><EventFields s={s} set={set} /></Card>
        <SectionTitle>Mobility time</SectionTitle>
        <Card><MinutesPicker s={s} set={set} /></Card>
        <SectionTitle>Training week</SectionTitle>
        <ScheduleEditor s={s} set={set} />
        <SectionTitle>Timer</SectionTitle>
        <Card className="space-y-1">
          {(['sound', 'vibration'] as const).map((k) => (
            <label key={k} className="flex items-center justify-between min-h-12">
              <span>{k === 'sound' ? 'Beeps' : 'Vibration (Android)'}</span>
              <input type="checkbox" className="w-6 h-6 accent-[var(--color-accent)]" checked={s[k]} onChange={(e) => set({ [k]: e.target.checked })} />
            </label>
          ))}
        </Card>
        <SectionTitle>Backup</SectionTitle>
        <Card className="space-y-3">
          <p className="text-sm text-muted">All data stays on this device. Export a backup regularly, and before clearing your browser or switching phones.</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={doExport}>Export JSON</Button>
            <Button variant="secondary" onClick={() => file.current?.click()}>Import JSON</Button>
          </div>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} />
          {msg && <p className="text-sm text-accent">{msg}</p>}
        </Card>
        <SectionTitle>About</SectionTitle>
        <Card className="space-y-3">
          <Button variant="secondary" className="w-full" onClick={() => setShowDisclaimer(true)}>Safety disclaimer</Button>
          <Button variant="danger" className="w-full" onClick={reset}>Delete all data</Button>
        </Card>
      </Page>
      <Sheet open={showDisclaimer} onClose={() => setShowDisclaimer(false)} title="Safety">
        <DisclaimerText />
      </Sheet>
    </>
  );
}
