import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { YouTubePlayer } from '../components/YouTubePlayer';
import { Button, Card, cx } from '../components/ui';
import { SCREEN_TESTS, scoreMeasured, type ScreenTest } from '../data/screenTests';
import { db, saveSettings } from '../db/db';
import { useSettings } from '../hooks/useData';
import { today } from '../logic/dates';
import { extractYouTubeId } from '../logic/youtube';
import type { ScreenResult } from '../types';

type Side = 'left' | 'right' | 'value';
type Raw = Partial<Record<Side, number>>;

function scoreOf(test: ScreenTest, raw: Raw): number | null {
  const conv = (v: number | undefined) => (v === undefined ? undefined : test.measure === 'score' ? v : scoreMeasured(v, test.thresholds!));
  const parts = test.bilateral ? [conv(raw.left), conv(raw.right)] : [conv(raw.value)];
  if (parts.some((p) => p === undefined)) return null;
  return Math.min(...(parts as number[]));
}

function RubricPicker({ test, value, onChange }: { test: ScreenTest; value?: number; onChange: (n: number) => void }) {
  return (
    <div className="space-y-2">
      {test.rubric.map((r, i) => (
        <button
          key={i}
          onClick={() => onChange(i + 1)}
          className={cx('w-full flex items-center gap-3 text-left rounded-xl border min-h-14 px-3 py-2', value === i + 1 ? 'bg-accent/15 border-accent' : 'bg-card2 border-line')}
        >
          <span className={cx('w-8 h-8 rounded-full grid place-items-center font-black shrink-0', value === i + 1 ? 'bg-accent text-ink' : 'bg-line')}>{i + 1}</span>
          <span className="text-sm">{r}</span>
        </button>
      ))}
    </div>
  );
}

function Measure({ test, value, onChange }: { test: ScreenTest; value?: number; onChange: (n: number) => void }) {
  const step = test.measure === 'cm' ? 0.5 : 1;
  const v = value ?? 0;
  return (
    <div className="flex items-center gap-3">
      <button className="w-16 h-16 rounded-xl bg-card2 border border-line text-2xl" onClick={() => onChange(Math.max(0, +(v - step).toFixed(1)))}>−</button>
      <input
        type="number"
        inputMode="decimal"
        value={value ?? ''}
        placeholder="0"
        onChange={(e) => onChange(Math.max(0, +e.target.value))}
        className="flex-1 min-w-0 h-16 rounded-xl bg-card2 border border-line text-center text-3xl font-black tabular"
      />
      <span className="text-muted w-6">{test.unit}</span>
      <button className="w-16 h-16 rounded-xl bg-card2 border border-line text-2xl" onClick={() => onChange(+(v + step).toFixed(1))}>+</button>
    </div>
  );
}

export default function ScreenWizard() {
  const nav = useNavigate();
  const settings = useSettings();
  const [i, setI] = useState(0);
  const [raw, setRaw] = useState<Record<string, Raw>>({});
  const [demoInput, setDemoInput] = useState('');
  const test = SCREEN_TESTS[i];
  const r = raw[test.id] ?? {};
  const set = (side: Side, n: number) => setRaw({ ...raw, [test.id]: { ...r, [side]: n } });
  const score = scoreOf(test, r);
  const demoId = extractYouTubeId(settings?.screenDemos?.[test.id] ?? test.demoVideo ?? '');

  const finish = async () => {
    const results: ScreenResult['results'] = {};
    for (const t of SCREEN_TESTS) {
      const rr = raw[t.id];
      const s = rr && scoreOf(t, rr);
      if (!s) continue;
      results[t.id] = t.bilateral ? { left: rr.left, right: rr.right, score: s } : { value: rr.value, score: s };
    }
    await db.screens.add({ date: today(), results });
    nav('/screen', { replace: true });
  };

  const saveDemo = async () => {
    const id = extractYouTubeId(demoInput);
    if (!id || !settings) return;
    await saveSettings({ screenDemos: { ...(settings.screenDemos ?? {}), [test.id]: `https://www.youtube.com/watch?v=${id}` } });
    setDemoInput('');
  };

  const input = (side: Side) =>
    test.measure === 'score' ? <RubricPicker test={test} value={r[side]} onChange={(n) => set(side, n)} /> : <Measure test={test} value={r[side]} onChange={(n) => set(side, n)} />;

  return (
    <div className="min-h-screen max-w-xl mx-auto px-4 pt-safe pb-32">
      <div className="flex items-center gap-2 h-14">
        <button onClick={() => nav('/screen')} className="w-11 h-11 -ml-2 rounded-full text-xl active:bg-card2" aria-label="Close">✕</button>
        <div className="flex-1 flex gap-1">
          {SCREEN_TESTS.map((t, k) => (
            <div key={t.id} className={cx('h-1.5 flex-1 rounded-full', k < i ? 'bg-accent' : k === i ? 'bg-accent/60' : 'bg-line')} />
          ))}
        </div>
        <span className="text-xs text-muted tabular w-10 text-right">{i + 1}/{SCREEN_TESTS.length}</span>
      </div>

      <h1 className="text-2xl font-black mt-2">{test.name}</h1>
      <ol className="mt-3 space-y-1.5 text-[15px] text-zinc-300 list-decimal pl-5">
        {test.instructions.map((s) => <li key={s}>{s}</li>)}
      </ol>

      <div className="mt-4">
        {demoId ? (
          <YouTubePlayer videoId={demoId} />
        ) : (
          <details className="rounded-xl border border-dashed border-line p-3 text-sm text-muted">
            <summary className="cursor-pointer">Demo video (optional): add a link</summary>
            <div className="flex gap-2 mt-2">
              <input value={demoInput} onChange={(e) => setDemoInput(e.target.value)} placeholder="Paste YouTube link" className="flex-1 min-h-12 rounded-xl bg-card2 border border-line px-3" />
              <Button size="md" onClick={saveDemo} disabled={!extractYouTubeId(demoInput)}>Save</Button>
            </div>
          </details>
        )}
      </div>

      <div className="mt-5 space-y-5">
        {test.bilateral ? (
          <>
            <Card><div className="font-semibold mb-3">Left</div>{input('left')}</Card>
            <Card><div className="font-semibold mb-3">Right</div>{input('right')}</Card>
          </>
        ) : (
          <Card>{input('value')}</Card>
        )}
        {score !== null && test.measure !== 'score' && <p className="text-center text-muted">Score: <b className="text-zinc-100">{score}/5</b> ({test.rubric[score - 1]})</p>}
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-ink/95 border-t border-line pb-safe">
        <div className="max-w-xl mx-auto px-4 pt-3 grid grid-cols-[auto_auto_1fr] gap-2">
          <Button variant="ghost" onClick={() => setI(i - 1)} disabled={i === 0}>Back</Button>
          <Button variant="secondary" onClick={() => (i < SCREEN_TESTS.length - 1 ? setI(i + 1) : finish())}>Skip</Button>
          {i < SCREEN_TESTS.length - 1 ? (
            <Button onClick={() => setI(i + 1)} disabled={score === null}>Next</Button>
          ) : (
            <Button onClick={finish} disabled={score === null && Object.keys(raw).length === 0}>Finish</Button>
          )}
        </div>
      </div>
    </div>
  );
}
