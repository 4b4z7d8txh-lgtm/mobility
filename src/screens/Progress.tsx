import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, Header, Page, SectionTitle, Segmented, Stat } from '../components/ui';
import { useScreens, useSessions, useSettings } from '../hooks/useData';
import { addDays, formatDate, startOfWeek, today } from '../logic/dates';
import { PHASES } from '../logic/phases';
import { currentStreak, dailyMinutes, longestStreak, phaseCompletion, weeklyStats } from '../logic/stats';

export const CHART = {
  series1: '#86a816',
  series2: '#4a8fe0',
  grid: '#2a2f37',
  axis: '#9aa3ad',
};
export const tooltipStyle = {
  contentStyle: { background: '#1c2027', border: '1px solid #2a2f37', borderRadius: 12, color: '#f4f4f5', fontSize: 13 },
  labelStyle: { color: '#9aa3ad' },
  cursor: { fill: 'rgba(255,255,255,0.05)' },
};

/** Sequential single-hue ramp (lime) for minutes per day. */
const HEAT = ['#1d2129', '#3a4a12', '#5b7514', '#86a816', '#c4ef3a'];
const heatStep = (m: number) => (m <= 0 ? 0 : m < 10 ? 1 : m < 20 ? 2 : m < 30 ? 3 : 4);

function Heatmap({ minutes, weeks = 16 }: { minutes: Map<string, number>; weeks?: number }) {
  const t = today();
  const start = addDays(startOfWeek(t), -7 * (weeks - 1));
  const [sel, setSel] = useState<string | null>(null);
  const cols = Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
  return (
    <div>
      <div className="flex gap-[3px]">
        <div className="grid grid-rows-7 gap-[3px] text-[9px] text-muted pr-1">
          {['M', '', 'W', '', 'F', '', 'S'].map((l, i) => <div key={i} className="h-full flex items-center">{l}</div>)}
        </div>
        {cols.map((col, i) => (
          <div key={i} className="flex-1 grid grid-rows-7 gap-[3px]">
            {col.map((d) => {
              const m = minutes.get(d) ?? 0;
              return (
                <button
                  key={d}
                  disabled={d > t}
                  aria-label={`${formatDate(d)}: ${m} min`}
                  onClick={() => setSel(`${formatDate(d)}: ${m} min`)}
                  className="aspect-square rounded-[3px] disabled:opacity-20"
                  style={{ background: HEAT[heatStep(m)] }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-2 text-[11px] text-muted">
        <span>{sel ?? 'Tap a day'}</span>
        <span className="flex items-center gap-1">
          0
          {HEAT.map((c) => <i key={c} className="w-3 h-3 rounded-sm inline-block" style={{ background: c }} />)}
          30+ min
        </span>
      </div>
    </div>
  );
}

export default function Progress() {
  const sessions = useSessions();
  const screens = useScreens();
  const settings = useSettings();
  const [metric, setMetric] = useState<'Sessions' | 'Minutes'>('Sessions');
  const t = today();

  const data = useMemo(() => {
    if (!sessions || !settings) return null;
    const weeks = weeklyStats(sessions, t, 8);
    const since = sessions.length && sessions[0].date < addDays(t, -27) ? sessions[0].date : addDays(t, -27);
    return {
      streak: currentStreak(sessions, t),
      longest: longestStreak(sessions),
      weeks: weeks.map((w) => ({ ...w, label: formatDate(w.week, { day: 'numeric', month: 'short' }) })),
      thisWeek: weeks[weeks.length - 1],
      heat: dailyMinutes(sessions),
      phases: phaseCompletion(sessions, settings.eventDate, t, since),
    };
  }, [sessions, settings, t]);

  const screenTrend = useMemo(
    () =>
      (screens ?? []).map((s) => {
        const scores = Object.values(s.results).map((r) => r.score);
        return { label: formatDate(s.date, { day: 'numeric', month: 'short' }), avg: +(scores.reduce((a, b) => a + b, 0) / (scores.length || 1)).toFixed(2) };
      }),
    [screens],
  );

  if (!data || !sessions) return null;
  const recent = [...sessions].reverse().slice(0, 8);

  return (
    <>
      <Header title="Progress" />
      <Page>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Current streak" value={data.streak} unit={data.streak === 1 ? 'day' : 'days'} />
          <Stat label="Best streak" value={data.longest} unit="days" />
          <Stat label="This week" value={data.thisWeek.sessions} unit="sessions" />
          <Stat label="This week" value={data.thisWeek.minutes} unit="min" />
        </div>

        <Card>
          <div className="flex items-center justify-between mb-3 gap-3">
            <div className="font-semibold">Per week</div>
            <div className="w-48"><Segmented options={['Sessions', 'Minutes'] as const} value={metric} onChange={setMetric} /></div>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeks} margin={{ top: 8, right: 4, left: -24, bottom: 0 }} barCategoryGap="25%">
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="label" tick={{ fill: CHART.axis, fontSize: 10 }} axisLine={false} tickLine={false} interval={1} />
                <YAxis allowDecimals={false} tick={{ fill: CHART.axis, fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} formatter={(v) => [v, metric]} />
                <Bar dataKey={metric === 'Sessions' ? 'sessions' : 'minutes'} fill={CHART.series1} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="font-semibold mb-3">Last 16 weeks</div>
          <Heatmap minutes={data.heat} />
        </Card>

        <Card>
          <div className="font-semibold mb-3">Completion by phase</div>
          <div className="space-y-3">
            {data.phases.map((p) => (
              <div key={p.phase}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2"><i className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: PHASES[p.phase].color }} />{PHASES[p.phase].label}</span>
                  <span className="tabular text-muted"><b className="text-zinc-100">{p.pct}%</b> · {p.done}/{p.days} days</span>
                </div>
                <div className="h-2 bg-card2 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${p.pct}%`, background: CHART.series1 }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex justify-between items-center mb-3">
            <div className="font-semibold">Mobility screen trend</div>
            <Link to="/screen" className="text-xs text-accent">Details →</Link>
          </div>
          {screenTrend.length < 2 ? (
            <p className="text-sm text-muted">
              {screenTrend.length === 0 ? 'No screens yet.' : `One screen so far (average ${screenTrend[0].avg}/5).`} Retest every 4 weeks to see a trend.
            </p>
          ) : (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={screenTrend} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={CHART.grid} />
                  <XAxis dataKey="label" tick={{ fill: CHART.axis, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: CHART.axis, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} cursor={{ stroke: CHART.grid }} formatter={(v) => [`${v}/5`, 'Average score']} />
                  <Line type="monotone" dataKey="avg" stroke={CHART.series1} strokeWidth={2} dot={{ r: 4, fill: CHART.series1, stroke: '#15181d', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <SectionTitle>Recent sessions</SectionTitle>
        {recent.length === 0 && <p className="text-sm text-muted">Nothing logged yet. Finish a session and tap “Mark complete”.</p>}
        <div className="space-y-2">
          {recent.map((s) => (
            <Card key={s.id} className="py-3">
              <div className="flex justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{s.title}</div>
                  <div className="text-xs text-muted">{formatDate(s.date)} · {s.minutes} min · {PHASES[s.phase].label}</div>
                </div>
                {s.rating && <div className="text-xl" aria-label={`Felt ${s.rating}/5`}>{['😣', '😕', '😐', '🙂', '💪'][s.rating - 1]}</div>}
              </div>
              {s.notes && <p className="text-sm text-zinc-300 mt-1">{s.notes}</p>}
            </Card>
          ))}
        </div>
      </Page>
    </>
  );
}
