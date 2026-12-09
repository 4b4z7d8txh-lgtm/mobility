import { useEffect, useMemo, useState } from 'react';
import { BodyMap, severityFill } from '../components/BodyMap';
import { TrafficBanner } from '../components/TrafficBanner';
import { Button, Card, Header, NumberPad, Page, SectionTitle, Segmented, Sheet, cx, severityColor } from '../components/ui';
import { areaLabel } from '../data/bodyAreas';
import { db } from '../db/db';
import { useCheckins, useTraffic } from '../hooks/useData';
import { addDays, formatDate, today } from '../logic/dates';
import type { BodyArea, CheckIn, Niggle, NiggleFlags } from '../types';

const FLAGS: { key: keyof NiggleFlags; label: string }[] = [
  { key: 'sharp', label: 'Sharp pain' },
  { key: 'worsening', label: 'Getting worse' },
  { key: 'swelling', label: 'Swelling' },
  { key: 'pinsNeedles', label: 'Pins & needles / numbness' },
];

function NiggleEditor({ niggle, onSave, onRemove, onClose }: { niggle: Niggle; onSave: (n: Niggle) => void; onRemove: () => void; onClose: () => void }) {
  const [n, setN] = useState(niggle);
  const red = n.severity >= 6 || Object.values(n.flags).some(Boolean);
  return (
    <Sheet open onClose={onClose} title={areaLabel(n.area)}>
      <div>
        <div className="text-sm text-muted mb-2">How bad is it? (0 = nothing, 10 = worst)</div>
        <NumberPad value={n.severity} onChange={(severity) => setN({ ...n, severity })} colorFor={severityColor} />
      </div>
      <div>
        <div className="text-sm text-muted mb-2">Any of these? (each one is a red flag)</div>
        <div className="grid grid-cols-2 gap-2">
          {FLAGS.map((f) => (
            <button
              key={f.key}
              onClick={() => setN({ ...n, flags: { ...n.flags, [f.key]: !n.flags[f.key] } })}
              className={cx('min-h-14 rounded-xl border text-sm px-2', n.flags[f.key] ? 'bg-bad/20 border-bad text-red-200 font-semibold' : 'bg-card2 border-line text-zinc-300')}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {red && <p className="text-sm text-red-300">This will turn the traffic light red: rest this area and see a physio.</p>}
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <Button variant="danger" onClick={onRemove}>Remove</Button>
        <Button onClick={() => onSave(n)}>Done</Button>
      </div>
    </Sheet>
  );
}

function NiggleHistory({ checkins }: { checkins: CheckIn[] }) {
  const [range, setRange] = useState<7 | 14 | 28>(14);
  const end = today();
  const days = Array.from({ length: range }, (_, i) => addDays(end, i - range + 1));
  const byDate = new Map(checkins.map((c) => [c.date, c]));
  const areas = useMemo(() => {
    const s = new Set<BodyArea>();
    checkins.filter((c) => c.date >= days[0]).forEach((c) => c.niggles.forEach((n) => n.severity > 0 && s.add(n.area)));
    return [...s];
  }, [checkins, days]);
  const [tip, setTip] = useState<string | null>(null);
  return (
    <Card>
      <div className="flex items-center justify-between mb-3 gap-2">
        <div className="font-semibold">Niggles over time</div>
        <div className="w-44"><Segmented options={[7, 14, 28] as const} value={range} onChange={setRange} labels={(v) => `${v}d`} /></div>
      </div>
      {areas.length === 0 ? (
        <p className="text-sm text-muted">No niggles logged in this period. 👍</p>
      ) : (
        <div className="space-y-1.5">
          {areas.map((a) => (
            <div key={a} className="flex items-center gap-2">
              <div className="w-24 text-xs text-zinc-300 truncate shrink-0">{areaLabel(a)}</div>
              <div className="flex-1 grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${range}, 1fr)` }}>
                {days.map((d) => {
                  const sev = byDate.get(d)?.niggles.find((n) => n.area === a)?.severity;
                  const label = `${areaLabel(a)}, ${formatDate(d)}: ${sev === undefined ? 'none' : `${sev}/10`}`;
                  return (
                    <button
                      key={d}
                      aria-label={label}
                      onClick={() => setTip(label)}
                      className="h-6 rounded-[3px]"
                      style={{ background: sev ? severityFill(sev) : '#1d2129' }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
          <div className="flex gap-2 text-[10px] text-muted mt-1">
            <div className="w-24 shrink-0" />
            <div className="flex-1 flex justify-between">
              <span>{formatDate(days[0], { day: 'numeric', month: 'short' })}</span>
              <span>Today</span>
            </div>
          </div>
          <div className="flex gap-3 text-[11px] text-muted pt-1">
            <span className="flex items-center gap-1"><i className="w-3 h-3 rounded-sm inline-block" style={{ background: severityFill(1) }} />1–2 minor</span>
            <span className="flex items-center gap-1"><i className="w-3 h-3 rounded-sm inline-block" style={{ background: severityFill(3) }} />3–5 amber</span>
            <span className="flex items-center gap-1"><i className="w-3 h-3 rounded-sm inline-block" style={{ background: severityFill(6) }} />6+ red</span>
          </div>
          {tip && <p className="text-xs text-zinc-300 pt-1">{tip}</p>}
        </div>
      )}
    </Card>
  );
}

export default function CheckInScreen() {
  const date = today();
  const checkins = useCheckins();
  const traffic = useTraffic(date);
  const [soreness, setSoreness] = useState(2);
  const [niggles, setNiggles] = useState<Niggle[]>([]);
  const [editing, setEditing] = useState<Niggle | null>(null);
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!checkins || loaded) return;
    const existing = checkins.find((c) => c.date === date);
    // Carry yesterday's niggles forward so you only update what changed.
    const prev = existing ?? checkins.filter((c) => c.date === addDays(date, -1))[0];
    if (prev) {
      setSoreness(prev.soreness);
      setNiggles(prev.niggles.map((n) => ({ ...n, flags: { ...n.flags } })));
    }
    setSaved(!!existing);
    setLoaded(true);
  }, [checkins, date, loaded]);

  const values = Object.fromEntries(niggles.map((n) => [n.area, n.severity])) as Partial<Record<BodyArea, number>>;
  const select = (area: BodyArea) => setEditing(niggles.find((n) => n.area === area) ?? { area, severity: 3, flags: {} });
  const upsert = (n: Niggle) => {
    setNiggles((cur) => [...cur.filter((x) => x.area !== n.area), n]);
    setEditing(null);
    setSaved(false);
  };
  const remove = (area: BodyArea) => {
    setNiggles((cur) => cur.filter((x) => x.area !== area));
    setEditing(null);
    setSaved(false);
  };
  const save = async () => {
    await db.checkins.put({ date, soreness, niggles: niggles.filter((n) => n.severity > 0 || Object.values(n.flags).some(Boolean)) });
    setSaved(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Header title="Daily check-in" />
      <Page>
        {saved && traffic && <TrafficBanner t={traffic} />}
        <Card>
          <div className="flex items-baseline justify-between">
            <div className="font-semibold">Overall soreness</div>
            <div className="text-3xl font-black tabular">{soreness}<span className="text-base text-muted">/10</span></div>
          </div>
          <input type="range" min={0} max={10} value={soreness} onChange={(e) => { setSoreness(+e.target.value); setSaved(false); }} className="w-full h-10 mt-2" aria-label="Overall soreness" />
          <div className="flex justify-between text-[11px] text-muted"><span>Fresh</span><span>Very sore</span></div>
        </Card>

        <Card>
          <div className="font-semibold mb-1">Any niggles?</div>
          <p className="text-sm text-muted mb-3">Tap where it hurts. Tap again to change or remove it.</p>
          <BodyMap values={values} onSelect={select} />
          {niggles.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {niggles.map((n) => (
                <button key={n.area} onClick={() => setEditing(n)} className="flex items-center gap-2 rounded-full bg-card2 border border-line pl-1.5 pr-3 min-h-10 text-sm">
                  <span className={cx('w-7 h-7 rounded-full grid place-items-center text-xs font-bold', severityColor(n.severity))}>{n.severity}</span>
                  {areaLabel(n.area)}
                  {Object.values(n.flags).some(Boolean) && <span className="text-red-400">⚑</span>}
                </button>
              ))}
            </div>
          )}
        </Card>

        <Button className="w-full sticky bottom-20" onClick={save}>{saved ? '✓ Saved. Update' : 'Save check-in'}</Button>

        <SectionTitle>History</SectionTitle>
        {checkins && <NiggleHistory checkins={checkins} />}
      </Page>
      {editing && <NiggleEditor niggle={editing} onSave={upsert} onRemove={() => remove(editing.area)} onClose={() => setEditing(null)} />}
    </>
  );
}
