import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SetLink } from '../components/SetLink';
import { Credit, VideoRow } from '../components/VideoCard';
import { Button, Chip, Header, IntensityBadge, LinkButton, Page, Sheet } from '../components/ui';
import { areaLabel } from '../data/bodyAreas';
import { ALL_TAGS } from '../data/tags';
import { db } from '../db/db';
import { useVideos } from '../hooks/useData';
import { isPlaceholder } from '../logic/youtube';
import type { Video } from '../types';

function VideoDetail({ video, onClose }: { video: Video; onClose: () => void }) {
  const nav = useNavigate();
  const placeholder = isPlaceholder(video);
  return (
    <Sheet open onClose={onClose} title={video.title}>
      <Credit video={video} />
      <div className="flex flex-wrap gap-2 items-center text-sm">
        <span className="text-muted">{video.durationMin} min</span>
        <IntensityBadge intensity={video.intensity} />
        {video.bodyAreas.map((a) => <span key={a} className="rounded-full bg-card2 px-2 py-0.5 text-xs">{areaLabel(a)}</span>)}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {video.tags.map((t) => <span key={t} className="text-xs text-muted border border-line rounded-full px-2 py-0.5">#{t}</span>)}
      </div>
      {!placeholder && <LinkButton to={`/play/${encodeURIComponent(video.id)}`} className="w-full">▶ Play</LinkButton>}
      <div>
        <div className="text-sm font-semibold mb-2">{placeholder ? 'Add the YouTube link' : 'Change link'}</div>
        <SetLink video={video} onSaved={onClose} />
      </div>
      {video.custom && (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => nav(`/add?id=${encodeURIComponent(video.id)}`)}>Edit tags</Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (!confirm(video.replaces ? 'Remove your link and go back to the placeholder?' : 'Delete this video?')) return;
              await db.customVideos.delete(video.id);
              onClose();
            }}
          >
            {video.replaces ? 'Revert' : 'Delete'}
          </Button>
        </div>
      )}
    </Sheet>
  );
}

export default function Library() {
  const videos = useVideos();
  const [q, setQ] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [channel, setChannel] = useState<string | null>(null);
  const [needsLink, setNeedsLink] = useState(false);
  const [sel, setSel] = useState<Video | null>(null);
  const channels = useMemo(() => [...new Set(videos.map((v) => v.channel))], [videos]);
  const placeholders = videos.filter(isPlaceholder).length;

  const list = videos.filter(
    (v) =>
      (!q || `${v.title} ${v.channel} ${v.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())) &&
      (!tag || v.tags.includes(tag)) &&
      (!channel || v.channel === channel) &&
      (!needsLink || isPlaceholder(v)),
  );

  return (
    <>
      <Header title="Video library" back="/more" right={<Link to="/add" className="rounded-full bg-accent text-ink font-bold px-4 min-h-10 grid place-items-center text-sm">+ Add</Link>} />
      <Page>
        <p className="text-sm text-muted">
          {videos.length} videos · {placeholders} still need a link. Seed list lives in <code className="text-zinc-300">src/data/videos.json</code>; videos you add here are saved on this device.
        </p>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full min-h-12 rounded-xl bg-card2 border border-line px-4" />
        <div className="flex gap-2 scroll-x -mx-4 px-4">
          <Chip active={needsLink} onClick={() => setNeedsLink(!needsLink)}>Needs link</Chip>
          {channels.map((c) => (
            <Chip key={c} active={channel === c} onClick={() => setChannel(channel === c ? null : c)}>{c.replace(/\s*\(.*\)/, '')}</Chip>
          ))}
        </div>
        <div className="flex gap-2 scroll-x -mx-4 px-4">
          {ALL_TAGS.map((t) => <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>#{t}</Chip>)}
        </div>
        <div className="space-y-4 pt-2">
          {list.map((v) => <VideoRow key={v.id} video={v} onClick={() => setSel(v)} />)}
          {list.length === 0 && <p className="text-muted text-sm">No videos match.</p>}
        </div>
      </Page>
      {sel && <VideoDetail video={sel} onClose={() => setSel(null)} />}
    </>
  );
}
