import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IntervalTimer } from '../components/IntervalTimer';
import { VideoRow } from '../components/VideoCard';
import { Button, Header, Page, SectionTitle } from '../components/ui';
import { RACE_ROUTINES } from '../data/raceDay';
import { db } from '../db/db';
import { useSettings, useVideos } from '../hooks/useData';
import { useWakeLock } from '../hooks/useWakeLock';
import { today } from '../logic/dates';
import { getPhase } from '../logic/phases';

export default function RoutinePlayer() {
  const { id } = useParams();
  const nav = useNavigate();
  const settings = useSettings();
  const videos = useVideos();
  const routine = RACE_ROUTINES.find((r) => r.id === id);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const onRun = useCallback((r: boolean) => setRunning(r), []);
  const wake = useWakeLock(true);
  if (!routine || !settings) return null;

  const minutes = Math.round(routine.steps.reduce((a, s) => a + s.seconds, 0) / 60);
  const suggestions = videos
    .filter((v) => v.tags.some((t) => routine.videoTags.includes(t)) && (routine.id === 'warmup' || v.intensity !== 'dynamic'))
    .slice(0, 3);

  const save = async () => {
    const date = today();
    await db.sessions.add({
      date,
      completedAt: new Date().toISOString(),
      slot: `race-${routine.id}`,
      title: routine.title,
      minutes,
      phase: getPhase(date, settings.eventDate).phase,
      dayType: 'race',
    });
    nav(-1);
  };

  return (
    <>
      <Header title={routine.title} back right={wake.held ? <span className="text-xs text-accent">☀ Screen on</span> : null} />
      <Page>
        <p className="text-sm text-muted">{routine.when}. {routine.summary}</p>
        <IntervalTimer steps={routine.steps} sound={settings.sound} vibration={settings.vibration} onRunningChange={onRun} onFinish={() => setDone(true)} />
        {!running && (
          <Button className="w-full" variant={done ? 'primary' : 'secondary'} onClick={save}>✓ Mark complete</Button>
        )}
        {suggestions.length > 0 && !running && (
          <>
            <SectionTitle>Optional follow-along videos</SectionTitle>
            <div className="space-y-4">
              {suggestions.map((v) => <VideoRow key={v.id} video={v} to={`/play/${encodeURIComponent(v.id)}?slot=race-${routine.id}`} />)}
            </div>
          </>
        )}
      </Page>
    </>
  );
}
