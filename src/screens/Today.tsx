import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TrafficBanner } from '../components/TrafficBanner';
import { VideoRow } from '../components/VideoCard';
import { Card, Header, LinkButton, Page, SectionTitle, Sheet, cx } from '../components/ui';
import { areaLabel } from '../data/bodyAreas';
import { DAY_TYPE_ICON, DAY_TYPE_LABEL, TIME_LABEL } from '../data/defaults';
import { RECOVERY_WEEK } from '../data/raceDay';
import { db } from '../db/db';
import { useDayPlan } from '../hooks/useData';
import { formatDate, today, weekdayIndex } from '../logic/dates';
import type { SlotPlan } from '../logic/recommender';

function SlotCard({ slot, date, done }: { slot: SlotPlan; date: string; done: boolean }) {
  const [swap, setSwap] = useState(false);
  const v = slot.video;
  const choose = async (id: string | null) => {
    const key = `${date}|${slot.template.key}`;
    if (id) await db.choices.put({ key, videoId: id });
    else await db.choices.delete(key);
    setSwap(false);
  };
  return (
    <Card className={cx(done && 'border-accent/40')}>
      <div className="flex items-center justify-between mb-1">
        <div className="text-xs uppercase tracking-widest text-accent font-semibold">{slot.template.label}</div>
        <div className="text-xs text-muted tabular">~{slot.targetMin} min</div>
      </div>
      <p className="text-sm text-muted mb-3">{slot.template.hint}</p>
      {slot.affected.length > 0 && (
        <p className="text-xs text-amber-300 mb-3">⚠ Adjusted for: {slot.affected.map(areaLabel).join(', ')}</p>
      )}
      {v ? (
        <>
          <VideoRow video={v} done={done} />
          <div className="grid grid-cols-[1fr_auto] gap-2 mt-4">
            <LinkButton to={`/play/${encodeURIComponent(v.id)}?slot=${slot.template.key}&date=${date}`}>{done ? 'Do again' : 'Start'}</LinkButton>
            <button onClick={() => setSwap(true)} className="min-h-14 px-5 rounded-xl bg-card2 border border-line text-sm" disabled={!slot.alternatives.length}>⇄ Swap</button>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted">No suitable video. Add one tagged “{slot.template.tags[0]}” in the Library.</p>
      )}
      <Sheet open={swap} onClose={() => setSwap(false)} title={`Swap: ${slot.template.label}`}>
        <p className="text-sm text-muted">Alternatives with matching tags, best fit first.</p>
        {slot.chosenByUser && (
          <button onClick={() => choose(null)} className="text-sm text-accent underline">Back to the suggested video</button>
        )}
        <div className="space-y-4">
          {slot.alternatives.map((a) => (
            <VideoRow key={a.id} video={a} onClick={() => choose(a.id)} />
          ))}
        </div>
      </Sheet>
    </Card>
  );
}

export default function TodayScreen() {
  const date = today();
  const data = useDayPlan(date);
  if (!data) return null;
  const { plan, settings, traffic, priorities, sessions } = data;
  const { phase } = plan;
  const dayPlan = settings.schedule[weekdayIndex(date)];
  const doneSlots = new Set(sessions.map((s) => s.slot));
  const doneMin = sessions.reduce((a, s) => a + s.minutes, 0);
  const totalMin = plan.slots.reduce((a, s) => a + (s.video?.durationMin ?? 0), 0);
  const recoveryDay = phase.phase === 'recovery' && phase.daysToEvent !== null ? RECOVERY_WEEK.find((d) => d.day === Math.min(-phase.daysToEvent!, 7)) : undefined;

  return (
    <>
      <Header
        title={formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}
        right={<Link to="/settings" aria-label="Settings" className="w-11 h-11 grid place-items-center rounded-full text-xl text-muted active:bg-card2">⚙</Link>}
      />
      <Page>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="rounded-full px-3 py-1 text-xs font-bold text-ink" style={{ background: phase.profile.color }}>{phase.profile.label}</span>
          {phase.daysToEvent !== null && phase.daysToEvent > 0 && (
            <span className="text-sm text-muted"><b className="text-zinc-100 tabular">{phase.daysToEvent}</b> days to {settings.eventName || 'HYROX'}</span>
          )}
          {phase.offSeason && <span className="text-sm text-muted">Off-season: set your next race in Settings</span>}
        </div>

        {traffic && <TrafficBanner t={traffic} compact={traffic.overall === 'green'} />}

        {plan.isRaceDay ? (
          <Card className="border-bad/60 bg-bad/10">
            <div className="text-3xl">🏁</div>
            <h2 className="text-2xl font-black mt-1">Race day</h2>
            <p className="text-sm text-zinc-300 mt-1">Morning routine, warm-up, between-wave reset and cool-down, all timed.</p>
            <LinkButton to="/race" className="w-full mt-4">Open race-day mode</LinkButton>
          </Card>
        ) : (
          <Card>
            <div className="flex items-center gap-3">
              <span className="text-3xl" aria-hidden>{DAY_TYPE_ICON[plan.dayType]}</span>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-widest text-muted">Today’s training</div>
                <div className="text-xl font-bold">
                  {phase.phase === 'recovery' ? 'Post-race recovery' : DAY_TYPE_LABEL[plan.dayType]}
                  {plan.dayType !== 'rest' && phase.phase !== 'recovery' && <span className="text-muted text-base font-normal"> · {TIME_LABEL[dayPlan.time].toLowerCase()}</span>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black tabular">{totalMin}<span className="text-sm text-muted">′</span></div>
                <div className="text-[11px] text-muted">mobility</div>
              </div>
            </div>
            <p className="text-sm text-muted mt-3">{phase.profile.summary}</p>
            {doneMin > 0 && <p className="text-sm text-accent mt-2">✓ {doneMin} min done today</p>}
          </Card>
        )}

        {recoveryDay && (
          <Card>
            <SectionTitle>Recovery day {recoveryDay.day}: {recoveryDay.title}</SectionTitle>
            <ul className="mt-2 space-y-1 text-sm text-zinc-300 list-disc pl-5">
              {recoveryDay.items.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </Card>
        )}

        {!plan.isRaceDay && (
          <>
            <SectionTitle>Your sessions</SectionTitle>
            {plan.slots.map((s) => (
              <SlotCard key={s.template.key} slot={s} date={date} done={doneSlots.has(s.template.key)} />
            ))}
            {plan.hiddenCount > 0 && <p className="text-xs text-muted">{plan.hiddenCount} more intense video(s) hidden because of your check-in.</p>}
          </>
        )}

        <SectionTitle right={<Link to="/screen" className="text-xs text-accent">Screen →</Link>}>Priority areas</SectionTitle>
        {priorities.length ? (
          <div className="flex flex-wrap gap-2">
            {priorities.map((p) => (
              <span key={p.area} className="rounded-full bg-card2 border border-line px-3 py-1.5 text-sm">
                {areaLabel(p.area)} <span className="text-muted tabular">{p.score.toFixed(1)}/5</span>
              </span>
            ))}
          </div>
        ) : (
          <Link to="/screen" className="block rounded-2xl border border-dashed border-line p-4 text-sm text-muted">
            Do the 8-test mobility screen so sessions target your weakest areas →
          </Link>
        )}
      </Page>
    </>
  );
}
