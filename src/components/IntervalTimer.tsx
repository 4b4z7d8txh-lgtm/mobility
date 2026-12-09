import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RoutineStep } from '../data/raceDay';
import { beep, unlockAudio, vibrate } from '../hooks/feedback';
import { Button, cx } from './ui';

export interface Segment {
  label: string;
  seconds: number;
  kind: 'ready' | 'work' | 'switch' | 'rest';
  cue?: string;
}

export interface IntervalConfig {
  hold: number;
  rest: number;
  rounds: number;
  sides: boolean;
  switchSec: number;
}

export const PRESETS: { name: string; cfg: IntervalConfig }[] = [
  { name: '30 s × 3', cfg: { hold: 30, rest: 10, rounds: 3, sides: false, switchSec: 5 } },
  { name: '45 s / side × 2', cfg: { hold: 45, rest: 10, rounds: 2, sides: true, switchSec: 5 } },
  { name: '60 s / side', cfg: { hold: 60, rest: 0, rounds: 1, sides: true, switchSec: 5 } },
  { name: '2 min holds × 3', cfg: { hold: 120, rest: 15, rounds: 3, sides: false, switchSec: 5 } },
];

export function buildSegments(cfg: IntervalConfig): Segment[] {
  const out: Segment[] = [{ label: 'Get ready', seconds: 5, kind: 'ready' }];
  for (let r = 1; r <= cfg.rounds; r++) {
    const tag = cfg.rounds > 1 ? ` · ${r}/${cfg.rounds}` : '';
    if (cfg.sides) {
      out.push({ label: `Left side${tag}`, seconds: cfg.hold, kind: 'work' });
      out.push({ label: 'Switch sides', seconds: cfg.switchSec, kind: 'switch' });
      out.push({ label: `Right side${tag}`, seconds: cfg.hold, kind: 'work' });
    } else out.push({ label: `Hold${tag}`, seconds: cfg.hold, kind: 'work' });
    if (r < cfg.rounds && cfg.rest > 0) out.push({ label: 'Rest', seconds: cfg.rest, kind: 'rest' });
  }
  return out;
}

export const routineSegments = (steps: RoutineStep[]): Segment[] => [
  { label: 'Get ready', seconds: 5, kind: 'ready' },
  ...steps.map((s) => ({ label: s.name, seconds: s.seconds, kind: 'work' as const, cue: s.cue })),
];

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;

function Stepper({ label, value, onChange, step, min, max, unit }: { label: string; value: number; onChange: (n: number) => void; step: number; min: number; max: number; unit?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-muted">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" className="w-11 h-11 rounded-xl bg-card2 border border-line text-xl" onClick={() => onChange(Math.max(min, value - step))}>−</button>
        <span className="w-16 text-center font-bold tabular">{value}{unit}</span>
        <button type="button" className="w-11 h-11 rounded-xl bg-card2 border border-line text-xl" onClick={() => onChange(Math.min(max, value + step))}>+</button>
      </div>
    </div>
  );
}

export function IntervalTimer({
  steps, sound = true, vibration = true, onRunningChange, onFinish,
}: { steps?: RoutineStep[]; sound?: boolean; vibration?: boolean; onRunningChange?: (running: boolean) => void; onFinish?: () => void }) {
  const [cfg, setCfg] = useState<IntervalConfig>(PRESETS[1].cfg);
  const segments = useMemo(() => (steps ? routineSegments(steps) : buildSegments(cfg)), [steps, cfg]);
  const total = segments.reduce((a, s) => a + s.seconds, 0);

  const [idx, setIdx] = useState(0);
  const [remaining, setRemaining] = useState(segments[0].seconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const endsAt = useRef(0);
  const lastBeep = useRef<number | null>(null);

  const reset = useCallback(() => {
    setRunning(false);
    setFinished(false);
    setIdx(0);
    setRemaining(segments[0].seconds);
  }, [segments]);

  useEffect(reset, [reset]);
  useEffect(() => onRunningChange?.(running), [running, onRunningChange]);

  const cue = useCallback(
    (kind: 'tick' | 'change' | 'done') => {
      if (sound) kind === 'tick' ? beep(660, 90) : kind === 'change' ? beep(990, 300) : (beep(990, 200), setTimeout(() => beep(1320, 450), 250));
      if (vibration) vibrate(kind === 'tick' ? 40 : kind === 'change' ? [180] : [200, 100, 200, 100, 400]);
    },
    [sound, vibration],
  );

  const goTo = useCallback(
    (i: number) => {
      if (i >= segments.length) {
        setRunning(false);
        setFinished(true);
        setRemaining(0);
        cue('done');
        onFinish?.();
        return;
      }
      setIdx(i);
      setRemaining(segments[i].seconds);
      endsAt.current = Date.now() + segments[i].seconds * 1000;
      lastBeep.current = null;
      cue('change');
    },
    [segments, cue, onFinish],
  );

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      const left = Math.ceil((endsAt.current - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 3 && left > 0 && lastBeep.current !== left) {
        lastBeep.current = left;
        cue('tick');
      }
      if (left <= 0) goTo(idx + 1);
    }, 200);
    return () => clearInterval(t);
  }, [running, idx, goTo, cue]);

  const start = () => {
    unlockAudio();
    if (finished) {
      setFinished(false);
      setIdx(0);
      endsAt.current = Date.now() + segments[0].seconds * 1000;
      setRemaining(segments[0].seconds);
    } else endsAt.current = Date.now() + remaining * 1000;
    setRunning(true);
  };

  const seg = segments[idx];
  const next = segments[idx + 1];
  const elapsed = segments.slice(0, idx).reduce((a, s) => a + s.seconds, 0) + (seg.seconds - Math.max(remaining, 0));
  const color = seg.kind === 'work' ? 'text-accent' : seg.kind === 'rest' ? 'text-sky-300' : 'text-amber-300';

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-card2 border border-line p-5 text-center">
        <div className={cx('text-sm font-semibold uppercase tracking-widest', color)}>{finished ? 'Done' : seg.label}</div>
        <div className="text-7xl font-black tabular my-2">{fmt(Math.max(remaining, 0))}</div>
        {seg.cue && !finished && <div className="text-sm text-zinc-300">{seg.cue}</div>}
        <div className="text-xs text-muted mt-2 h-4">{!finished && next ? `Next: ${next.label}` : ''}</div>
        <div className="h-1.5 bg-line rounded-full mt-3 overflow-hidden">
          <div className="h-full bg-accent transition-all" style={{ width: `${Math.min(100, (elapsed / total) * 100)}%` }} />
        </div>
        <div className="text-xs text-muted mt-1 tabular">{fmt(elapsed)} / {fmt(total)}</div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Button variant="secondary" onClick={reset}>Reset</Button>
        {running ? <Button onClick={() => setRunning(false)}>Pause</Button> : <Button onClick={start}>{finished ? 'Again' : idx === 0 && remaining === segments[0].seconds ? 'Start' : 'Resume'}</Button>}
        <Button variant="secondary" onClick={() => goTo(idx + 1)} disabled={finished}>Skip</Button>
      </div>

      {!steps && !running && (
        <div className="space-y-3">
          <div className="flex gap-2 scroll-x -mx-1 px-1">
            {PRESETS.map((p) => (
              <button key={p.name} type="button" onClick={() => setCfg(p.cfg)} className="min-h-10 px-3 rounded-full bg-card2 border border-line text-sm whitespace-nowrap">{p.name}</button>
            ))}
          </div>
          <Stepper label="Hold" value={cfg.hold} step={5} min={5} max={300} unit="s" onChange={(hold) => setCfg({ ...cfg, hold })} />
          <Stepper label="Rest" value={cfg.rest} step={5} min={0} max={120} unit="s" onChange={(rest) => setCfg({ ...cfg, rest })} />
          <Stepper label="Rounds" value={cfg.rounds} step={1} min={1} max={10} onChange={(rounds) => setCfg({ ...cfg, rounds })} />
          <label className="flex items-center justify-between min-h-11">
            <span className="text-sm text-muted">Both sides (switch-side cue)</span>
            <input type="checkbox" className="w-6 h-6 accent-[var(--color-accent)]" checked={cfg.sides} onChange={(e) => setCfg({ ...cfg, sides: e.target.checked })} />
          </label>
        </div>
      )}
      {steps && !running && (
        <ol className="space-y-1 text-sm">
          {steps.map((s, i) => (
            <li key={i} className={cx('flex justify-between rounded-lg px-3 py-2', i + 1 === idx ? 'bg-accent/15 text-accent' : 'text-zinc-300')}>
              <span>{s.name}</span>
              <span className="tabular text-muted">{fmt(s.seconds)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
