import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { VideoRow } from '../components/VideoCard';
import { Card, Header, LinkButton, Page, SectionTitle, cx } from '../components/ui';
import { DAY_TYPE_ICON, DAY_TYPE_LABEL } from '../data/defaults';
import { usePriorities, useSessions, useSettings, useTraffic, useVideos } from '../hooks/useData';
import { addDays, diffDays, formatDate, startOfWeek, today } from '../logic/dates';
import { PHASES, phaseTimeline } from '../logic/phases';
import { recommendWeek } from '../logic/recommender';

export default function Plan() {
  const settings = useSettings();
  const videos = useVideos();
  const sessions = useSessions();
  const traffic = useTraffic();
  const priorities = usePriorities();
  const t = today();
  const [weekStart, setWeekStart] = useState(startOfWeek(t));
  const [open, setOpen] = useState<string | null>(t);

  const week = useMemo(
    () => (settings && sessions && traffic ? recommendWeek(weekStart, { settings, videos, history: sessions, traffic, priorities }) : []),
    [settings, videos, sessions, traffic, priorities, weekStart],
  );
  if (!settings || !sessions) return null;
  const done = new Set(sessions.map((s) => s.date));

  const blocks = settings.eventDate ? phaseTimeline(settings.eventDate, t) : [];
  const span = blocks.length ? diffDays(blocks[0].start, blocks[blocks.length - 1].end) + 1 : 1;
  const todayPos = blocks.length ? Math.min(100, Math.max(0, (diffDays(blocks[0].start, t) / span) * 100)) : 0;

  return (
    <>
      <Header title="Plan" />
      <Page>
        {!settings.eventDate ? (
          <Card>
            <p className="text-sm text-muted">Set your HYROX date to get a periodised plan counted back from race day.</p>
            <LinkButton to="/settings" className="w-full mt-3">Set event date</LinkButton>
          </Card>
        ) : (
          <Card>
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs uppercase tracking-widest text-muted">{settings.eventName || 'HYROX'} · {settings.division}</div>
                <div className="text-xl font-bold">{formatDate(settings.eventDate, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black tabular">{Math.max(0, diffDays(t, settings.eventDate))}</div>
                <div className="text-[11px] text-muted">days to go</div>
              </div>
            </div>
            <div className="relative mt-4">
              <div className="flex h-4 rounded-full overflow-hidden gap-[2px]">
                {blocks.map((b) => (
                  <div key={b.phase} title={PHASES[b.phase].label} style={{ flex: diffDays(b.start, b.end) + 1, background: PHASES[b.phase].color }} />
                ))}
              </div>
              <div className="absolute -top-1 h-6 w-0.5 bg-white rounded" style={{ left: `${todayPos}%` }} aria-label="Today" />
            </div>
            <ol className="mt-4 space-y-2">
              {blocks.map((b) => {
                const current = t >= b.start && t <= b.end;
                return (
                  <li key={b.phase} className={cx('flex gap-3 rounded-xl p-2', current && 'bg-card2 border border-line')}>
                    <span className="w-3 h-3 rounded-full mt-1.5 shrink-0" style={{ background: PHASES[b.phase].color }} />
                    <div className="flex-1">
                      <div className="flex justify-between gap-2">
                        <span className="font-semibold">{PHASES[b.phase].label}{current && <span className="text-accent text-xs ml-2">NOW</span>}</span>
                        <span className="text-xs text-muted tabular">
                          {formatDate(b.start, { day: 'numeric', month: 'short' })}
                          {b.start !== b.end && `: ${formatDate(b.end, { day: 'numeric', month: 'short' })}`}
                        </span>
                      </div>
                      {(current || b.phase === 'taper') && <p className="text-xs text-muted mt-0.5">{PHASES[b.phase].summary}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        )}

        <SectionTitle
          right={
            <div className="flex gap-1">
              <button className="w-10 h-10 rounded-full bg-card2 border border-line" onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label="Previous week">‹</button>
              <button className="px-3 h-10 rounded-full bg-card2 border border-line text-xs" onClick={() => setWeekStart(startOfWeek(t))}>This week</button>
              <button className="w-10 h-10 rounded-full bg-card2 border border-line" onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label="Next week">›</button>
            </div>
          }
        >
          Week of {formatDate(weekStart, { day: 'numeric', month: 'short' })}
        </SectionTitle>

        <div className="space-y-2">
          {week.map((d) => {
            const isOpen = open === d.date;
            const mins = d.slots.reduce((a, s) => a + (s.video?.durationMin ?? 0), 0);
            return (
              <Card key={d.date} className={cx('p-0 overflow-hidden', d.date === t && 'border-accent/60')}>
                <button className="w-full flex items-center gap-3 px-4 min-h-16 text-left" onClick={() => setOpen(isOpen ? null : d.date)}>
                  <div className="w-12 text-center">
                    <div className="text-[11px] text-muted uppercase">{formatDate(d.date, { weekday: 'short' })}</div>
                    <div className="text-lg font-bold tabular">{formatDate(d.date, { day: 'numeric' })}</div>
                  </div>
                  <span className="text-2xl" aria-hidden>{d.isRaceDay ? '🏁' : DAY_TYPE_ICON[d.dayType]}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{d.isRaceDay ? 'RACE DAY' : d.phase.phase === 'recovery' ? 'Recovery' : DAY_TYPE_LABEL[d.dayType]}</div>
                    <div className="text-xs text-muted flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: d.phase.profile.color }} />
                      {d.phase.profile.label} · {d.isRaceDay ? 'race routine' : `${mins} min mobility`}
                    </div>
                  </div>
                  {done.has(d.date) && <span className="text-accent text-xl">✓</span>}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 space-y-3 border-t border-line pt-3">
                    {d.isRaceDay ? (
                      <LinkButton to="/race" className="w-full">Race-day mode</LinkButton>
                    ) : (
                      d.slots.map((s) => (
                        <div key={s.template.key}>
                          <div className="text-xs uppercase tracking-widest text-accent mb-1">{s.template.label}</div>
                          {s.video && <VideoRow video={s.video} to={`/play/${encodeURIComponent(s.video.id)}?slot=${s.template.key}&date=${d.date}`} />}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
        <p className="text-xs text-muted">Future days use your current check-in status. Change your training week in <Link to="/settings" className="underline">Settings</Link>.</p>
      </Page>
    </>
  );
}
