import { useCallback, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { IntervalTimer } from '../components/IntervalTimer';
import { SetLink } from '../components/SetLink';
import { Credit } from '../components/VideoCard';
import { YouTubePlayer } from '../components/YouTubePlayer';
import { Button, Card, Header, IntensityBadge, Page, Sheet, cx } from '../components/ui';
import { areaLabel } from '../data/bodyAreas';
import { db } from '../db/db';
import { useSettings, useVideos } from '../hooks/useData';
import { useWakeLock } from '../hooks/useWakeLock';
import { today, weekdayIndex } from '../logic/dates';
import { getPhase } from '../logic/phases';
import { isPlaceholder, searchUrl } from '../logic/youtube';

const FEEL = ['😣', '😕', '😐', '🙂', '💪'];

export default function Player() {
  const { videoId = '' } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const settings = useSettings();
  const videos = useVideos();
  const video = videos.find((v) => v.id === videoId);
  const slot = params.get('slot') ?? 'extra';
  const date = params.get('date') ?? today();

  const [videoPlaying, setVideoPlaying] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [keepOn, setKeepOn] = useState(true);
  const [showTimer, setShowTimer] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [rating, setRating] = useState(4);
  const [notes, setNotes] = useState('');
  const onTimer = useCallback((r: boolean) => setTimerRunning(r), []);
  const wake = useWakeLock(keepOn || videoPlaying || timerRunning);

  if (!video || !settings)
    return (
      <>
        <Header title="Video" back />
        <Page><p className="text-muted">Video not found. It may have been removed from videos.json.</p></Page>
      </>
    );

  const placeholder = isPlaceholder(video);
  const mins = minutes ?? video.durationMin;

  const save = async () => {
    const phase = getPhase(date, settings.eventDate).phase;
    await db.sessions.add({
      date,
      completedAt: new Date().toISOString(),
      slot,
      title: video.title,
      videoId: video.id,
      minutes: mins,
      rating,
      notes: notes.trim() || undefined,
      phase,
      dayType: settings.schedule[weekdayIndex(date)].type,
    });
    nav('/', { replace: true });
  };

  return (
    <>
      <Header
        title={video.title}
        back
        right={
          wake.supported ? (
            <button onClick={() => setKeepOn(!keepOn)} className={cx('text-xs rounded-full px-3 min-h-9 border', wake.held ? 'border-accent text-accent' : 'border-line text-muted')}>
              {wake.held ? '☀ Screen on' : '☾ Screen can sleep'}
            </button>
          ) : null
        }
      />
      <Page>
        {placeholder ? (
          <Card className="border-dashed space-y-3">
            <div className="font-semibold">This video hasn’t been added yet</div>
            <p className="text-sm text-muted">
              Look for a “{video.title}” follow-along from {video.channel}. Copy its link and paste it below. It’s saved on this device and used from now on.
            </p>
            <a href={searchUrl(video)} target="_blank" rel="noreferrer" className="flex items-center justify-center min-h-14 rounded-xl bg-card2 border border-line text-accent">
              Search YouTube ↗
            </a>
            <SetLink video={video} onSaved={(id) => nav(`/play/${id}?${params.toString()}`, { replace: true })} />
            <p className="text-xs text-muted">No video right now? Use the timer below for your own holds.</p>
          </Card>
        ) : (
          <YouTubePlayer videoId={video.id} onPlayingChange={setVideoPlaying} onEnded={() => setFinishing(true)} />
        )}

        <Credit video={video} />
        <div className="flex flex-wrap gap-2 items-center text-sm text-muted">
          <span>{video.durationMin} min</span>
          <IntensityBadge intensity={video.intensity} />
          {video.bodyAreas.map((a) => (
            <span key={a} className="rounded-full bg-card2 px-2 py-0.5 text-xs">{areaLabel(a)}</span>
          ))}
        </div>

        <Card>
          <button onClick={() => setShowTimer(!showTimer)} className="w-full flex items-center justify-between min-h-11">
            <span className="font-semibold">⏱ Interval timer</span>
            <span className="text-muted text-sm">{showTimer ? 'Hide' : 'Hold / switch / rest'}</span>
          </button>
          {showTimer && (
            <div className="mt-3">
              <IntervalTimer sound={settings.sound} vibration={settings.vibration} onRunningChange={onTimer} />
            </div>
          )}
        </Card>

        <Button className="w-full" onClick={() => setFinishing(true)}>✓ Mark complete</Button>
      </Page>

      <Sheet open={finishing} onClose={() => setFinishing(false)} title="Nice work">
        <div>
          <div className="text-sm text-muted mb-2">How did you feel?</div>
          <div className="grid grid-cols-5 gap-2">
            {FEEL.map((f, i) => (
              <button key={i} onClick={() => setRating(i + 1)} className={cx('min-h-14 rounded-xl text-2xl border', rating === i + 1 ? 'bg-accent/20 border-accent' : 'bg-card2 border-line')} aria-label={`Felt ${i + 1} of 5`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-sm text-muted mb-2">Minutes done</div>
          <div className="flex items-center gap-3">
            <button className="w-14 h-14 rounded-xl bg-card2 border border-line text-2xl" onClick={() => setMinutes(Math.max(1, mins - 1))}>−</button>
            <span className="flex-1 text-center text-3xl font-black tabular">{mins}</span>
            <button className="w-14 h-14 rounded-xl bg-card2 border border-line text-2xl" onClick={() => setMinutes(mins + 1)}>+</button>
          </div>
        </div>
        <textarea placeholder="Notes (optional): what felt tight, what helped…" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full min-h-24 rounded-xl bg-card2 border border-line p-3" />
        <Button className="w-full" onClick={save}>Save session</Button>
      </Sheet>
    </>
  );
}
