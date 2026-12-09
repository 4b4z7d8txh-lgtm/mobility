import { useMemo, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, Chip, Header, LinkButton, Page, SectionTitle } from '../components/ui';
import { areaLabel } from '../data/bodyAreas';
import { RETEST_DAYS, SCREEN_TESTS } from '../data/screenTests';
import { db } from '../db/db';
import { useScreens } from '../hooks/useData';
import { diffDays, formatDate, today } from '../logic/dates';
import { asymmetries, priorityAreas } from '../logic/screen';
import { CHART, tooltipStyle } from './Progress';

export default function MobilityScreen() {
  const screens = useScreens();
  const [testId, setTestId] = useState(SCREEN_TESTS[0].id);
  const latest = screens?.[screens.length - 1];
  const previous = screens && screens.length > 1 ? screens[screens.length - 2] : undefined;

  const radar = useMemo(
    () =>
      SCREEN_TESTS.map((t) => ({
        test: t.short,
        latest: latest?.results[t.id]?.score ?? 0,
        previous: previous?.results[t.id]?.score ?? 0,
      })),
    [latest, previous],
  );
  const history = useMemo(
    () => (screens ?? []).map((s) => ({ label: formatDate(s.date, { day: 'numeric', month: 'short' }), score: s.results[testId]?.score ?? null })),
    [screens, testId],
  );
  if (!screens) return null;

  const priorities = priorityAreas(latest);
  const asym = latest ? asymmetries(latest) : [];
  const daysSince = latest ? diffDays(latest.date, today()) : null;
  const due = daysSince === null || daysSince >= RETEST_DAYS;

  return (
    <>
      <Header title="Mobility screen" back="/more" />
      <Page>
        <Card className={due ? 'border-accent/50' : ''}>
          <div className="font-semibold">{latest ? (due ? 'Retest due' : `Next retest in ${RETEST_DAYS - daysSince!} days`) : '8 quick self-tests, about 10 minutes'}</div>
          <p className="text-sm text-muted mt-1">
            {latest
              ? `Last screen ${formatDate(latest.date)}. Repeat every 4 weeks to track changes.`
              : 'Squat, ankle, hip flexor, hamstring, T-spine, overhead, hip rotation and balance. Your weakest areas then get priority in your sessions.'}
          </p>
          <LinkButton to="/screen/test" className="w-full mt-3" variant={due ? 'primary' : 'secondary'}>{latest ? 'Start retest' : 'Start screen'}</LinkButton>
        </Card>

        {latest && (
          <>
            <Card>
              <div className="font-semibold mb-1">Results</div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radar} outerRadius="72%">
                    <PolarGrid stroke={CHART.grid} />
                    <PolarAngleAxis dataKey="test" tick={{ fill: '#d4d4d8', fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
                    {previous && (
                      <Radar name={`Previous (${formatDate(previous.date, { day: 'numeric', month: 'short' })})`} dataKey="previous" stroke={CHART.series2} fill={CHART.series2} fillOpacity={0.12} strokeWidth={2} strokeDasharray="4 3" />
                    )}
                    <Radar name={`Latest (${formatDate(latest.date, { day: 'numeric', month: 'short' })})`} dataKey="latest" stroke={CHART.series1} fill={CHART.series1} fillOpacity={0.3} strokeWidth={2} />
                    {previous && <Legend wrapperStyle={{ fontSize: 12 }} formatter={(v) => <span style={{ color: '#d4d4d8' }}>{v}</span>} />}
                    <Tooltip {...tooltipStyle} formatter={(v, n) => [`${v}/5`, n]} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <table className="w-full text-sm mt-2">
                <tbody>
                  {SCREEN_TESTS.map((t) => {
                    const r = latest.results[t.id];
                    return (
                      <tr key={t.id} className="border-t border-line">
                        <td className="py-2 text-zinc-300">{t.name}</td>
                        <td className="py-2 text-right tabular text-muted">
                          {r && t.bilateral && r.left !== undefined ? `L ${r.left}${t.unit ?? ''} · R ${r.right}${t.unit ?? ''}` : r?.value !== undefined ? `${r.value}${t.unit ?? ''}` : ''}
                        </td>
                        <td className="py-2 pl-3 text-right font-bold tabular w-10">{r?.score ?? '–'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>

            <SectionTitle>Priority areas</SectionTitle>
            {priorities.length ? (
              <Card>
                <ul className="space-y-2">
                  {priorities.map((p, i) => (
                    <li key={p.area} className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-accent text-ink grid place-items-center font-black text-sm">{i + 1}</span>
                      <span className="flex-1 font-semibold">{areaLabel(p.area)}</span>
                      <span className="text-muted tabular text-sm">{p.score.toFixed(1)}/5</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted mt-3">Rest-day sessions target these, and every recommendation gets a boost for them.</p>
              </Card>
            ) : (
              <p className="text-sm text-muted">No area scored 3 or below. Nice. Sessions stay balanced.</p>
            )}

            {asym.length > 0 && (
              <Card className="border-warn/40">
                <div className="font-semibold text-amber-300">Left/right differences</div>
                <ul className="text-sm mt-2 space-y-1">
                  {asym.map((a) => (
                    <li key={a.test.id}>{a.test.name}: L {a.left}{a.test.unit ?? ''} vs R {a.right}{a.test.unit ?? ''}</li>
                  ))}
                </ul>
                <p className="text-xs text-muted mt-2">Big side-to-side differences are worth spending extra time on, and mentioning to a physio.</p>
              </Card>
            )}

            <SectionTitle>History by test</SectionTitle>
            <div className="flex gap-2 scroll-x -mx-4 px-4">
              {SCREEN_TESTS.map((t) => (
                <Chip key={t.id} active={t.id === testId} onClick={() => setTestId(t.id)}>{t.short}</Chip>
              ))}
            </div>
            <Card>
              {history.length < 2 ? (
                <p className="text-sm text-muted">Retest to see how this test changes over time.</p>
              ) : (
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke={CHART.grid} />
                      <XAxis dataKey="label" tick={{ fill: CHART.axis, fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: CHART.axis, fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip {...tooltipStyle} cursor={{ stroke: CHART.grid }} formatter={(v) => [`${v}/5`, 'Score']} />
                      <Line type="monotone" dataKey="score" stroke={CHART.series1} strokeWidth={2} connectNulls dot={{ r: 4, fill: CHART.series1, stroke: '#15181d', strokeWidth: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <SectionTitle>All screens</SectionTitle>
            <div className="space-y-2">
              {[...screens].reverse().map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl bg-card border border-line px-4 min-h-12 text-sm">
                  <span>{formatDate(s.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <button className="text-muted text-xs underline" onClick={() => confirm('Delete this screen result?') && db.screens.delete(s.id!)}>Delete</button>
                </div>
              ))}
            </div>
          </>
        )}
      </Page>
    </>
  );
}
