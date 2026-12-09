import { DAY_NAMES, DAY_TYPE_ICON, DAY_TYPE_LABEL, MINUTE_OPTIONS, TIME_LABEL } from '../data/defaults';
import type { DayType, Division, Level, Settings, TimeOfDay, Weekday } from '../types';
import { Chip, Segmented } from './ui';

const DIVISIONS: Division[] = ['Open', 'Pro', 'Doubles', 'Relay'];
const LEVELS: { v: Level; label: string }[] = [
  { v: 'first-race', label: 'First race' },
  { v: 'intermediate', label: '1–3 races' },
  { v: 'experienced', label: 'Experienced' },
];
const DAY_TYPES: DayType[] = ['strength', 'intervals', 'hyrox', 'long-run', 'easy-run', 'rest'];
const TIMES: TimeOfDay[] = ['morning', 'midday', 'evening'];

type Patch = (p: Partial<Settings>) => void;

const labelCls = 'block text-sm text-muted mb-2';
const inputCls = 'w-full min-h-14 rounded-xl bg-card2 border border-line px-4 text-lg';

export function EventFields({ s, set }: { s: Settings; set: Patch }) {
  return (
    <div className="space-y-5">
      <label className="block">
        <span className={labelCls}>HYROX event date</span>
        <input type="date" className={inputCls} value={s.eventDate ?? ''} onChange={(e) => set({ eventDate: e.target.value || null })} />
      </label>
      <label className="block">
        <span className={labelCls}>Event name (optional)</span>
        <input className={inputCls} placeholder="e.g. HYROX London" value={s.eventName ?? ''} onChange={(e) => set({ eventName: e.target.value })} />
      </label>
      <div>
        <span className={labelCls}>Division</span>
        <Segmented options={DIVISIONS} value={s.division} onChange={(division) => set({ division })} />
      </div>
      <div>
        <span className={labelCls}>Experience</span>
        <Segmented options={LEVELS.map((l) => l.v)} value={s.level} onChange={(level) => set({ level })} labels={(v) => LEVELS.find((l) => l.v === v)!.label} />
      </div>
    </div>
  );
}

export function MinutesPicker({ s, set }: { s: Settings; set: Patch }) {
  return (
    <div>
      <span className={labelCls}>Minutes for mobility per day</span>
      <Segmented options={MINUTE_OPTIONS} value={s.minutesPerDay} onChange={(minutesPerDay) => set({ minutesPerDay })} labels={(v) => `${v}`} />
      <p className="text-xs text-muted mt-2">Rest days get a longer session automatically; the taper shortens everything.</p>
    </div>
  );
}

export function ScheduleEditor({ s, set }: { s: Settings; set: Patch }) {
  const update = (d: Weekday, patch: Partial<Settings['schedule'][Weekday]>) =>
    set({ schedule: { ...s.schedule, [d]: { ...s.schedule[d], ...patch } } });
  return (
    <div className="space-y-3">
      {DAY_NAMES.map((name, i) => {
        const d = i as Weekday;
        const plan = s.schedule[d];
        return (
          <details key={d} className="rounded-2xl bg-card2 border border-line group">
            <summary className="list-none flex items-center gap-3 px-4 min-h-14 cursor-pointer">
              <span className="w-10 text-muted text-sm">{name.slice(0, 3)}</span>
              <span className="text-xl" aria-hidden>{DAY_TYPE_ICON[plan.type]}</span>
              <span className="flex-1 font-semibold">{DAY_TYPE_LABEL[plan.type]}</span>
              <span className="text-xs text-muted">{plan.type !== 'rest' && TIME_LABEL[plan.time]}{plan.minutes ? ` · ${plan.minutes}′` : ''}</span>
              <span className="text-muted group-open:rotate-90 transition">›</span>
            </summary>
            <div className="px-4 pb-4 space-y-3">
              <div className="flex flex-wrap gap-2">
                {DAY_TYPES.map((t) => (
                  <Chip key={t} active={plan.type === t} onClick={() => update(d, { type: t })}>
                    {DAY_TYPE_ICON[t]} {DAY_TYPE_LABEL[t]}
                  </Chip>
                ))}
              </div>
              {plan.type !== 'rest' && (
                <Segmented options={TIMES} value={plan.time} onChange={(time) => update(d, { time })} labels={(v) => TIME_LABEL[v]} />
              )}
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs text-muted mr-1">Mobility minutes:</span>
                <Chip active={!plan.minutes} onClick={() => update(d, { minutes: undefined })}>Default</Chip>
                {MINUTE_OPTIONS.map((m) => (
                  <Chip key={m} active={plan.minutes === m} onClick={() => update(d, { minutes: m })}>{m}</Chip>
                ))}
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}
