import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Thumb } from '../components/VideoCard';
import { Button, Chip, Header, Page, Segmented } from '../components/ui';
import { BODY_AREAS } from '../data/bodyAreas';
import { ALL_TAGS } from '../data/tags';
import { db } from '../db/db';
import { useVideos } from '../hooks/useData';
import { extractYouTubeId, watchUrl } from '../logic/youtube';
import type { BodyArea, Intensity, Video } from '../types';

const field = 'w-full min-h-14 rounded-xl bg-card2 border border-line px-4';

export default function AddVideo() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const editId = params.get('id');
  const videos = useVideos();
  const channels = useMemo(() => [...new Set(videos.map((v) => v.channel))], [videos]);

  const [link, setLink] = useState('');
  const [title, setTitle] = useState('');
  const [channel, setChannel] = useState('');
  const [duration, setDuration] = useState(10);
  const [areas, setAreas] = useState<BodyArea[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [intensity, setIntensity] = useState<Intensity>('moderate');
  const [original, setOriginal] = useState<Video | null>(null);

  useEffect(() => {
    if (!editId) return;
    db.customVideos.get(editId).then((v) => {
      if (!v) return;
      setOriginal(v);
      setLink(v.url);
      setTitle(v.title);
      setChannel(v.channel);
      setDuration(v.durationMin);
      setAreas(v.bodyAreas);
      setTags(v.tags);
      setIntensity(v.intensity);
    });
  }, [editId]);

  const id = extractYouTubeId(link);
  const toggle = <T,>(arr: T[], x: T) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);
  const valid = id && title.trim() && channel.trim() && tags.length > 0 && areas.length > 0;

  const save = async () => {
    if (!valid) return;
    const v: Video = {
      id: id!,
      url: watchUrl(id!),
      title: title.trim(),
      channel: channel.trim(),
      durationMin: duration,
      bodyAreas: areas,
      tags,
      intensity,
      custom: true,
      replaces: original?.replaces,
    };
    if (original && original.id !== v.id) await db.customVideos.delete(original.id);
    await db.customVideos.put(v);
    nav('/library', { replace: true });
  };

  return (
    <>
      <Header title={editId ? 'Edit video' : 'Add video'} back="/library" />
      <Page>
        <label className="block">
          <span className="text-sm text-muted">YouTube link</span>
          <input inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/…" className={`${field} mt-1`} />
        </label>
        {link && !id && <p className="text-sm text-red-300">Couldn’t find a video ID in that link.</p>}
        {id && (
          <div className="flex items-center gap-3">
            <Thumb video={{ id, url: watchUrl(id), title, channel, durationMin: duration, bodyAreas: [], tags: [], intensity }} className="w-32 h-18" />
            <div className="text-sm text-muted">Video ID <code className="text-zinc-200">{id}</code></div>
          </div>
        )}
        <label className="block">
          <span className="text-sm text-muted">Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={`${field} mt-1`} placeholder="e.g. 10 min hip mobility" />
        </label>
        <label className="block">
          <span className="text-sm text-muted">Channel (credited on every play)</span>
          <input list="channels" value={channel} onChange={(e) => setChannel(e.target.value)} className={`${field} mt-1`} />
          <datalist id="channels">{channels.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <div>
          <span className="text-sm text-muted">Length: <b className="text-zinc-100">{duration} min</b></span>
          <input type="range" min={1} max={60} value={duration} onChange={(e) => setDuration(+e.target.value)} className="w-full h-10" />
        </div>
        <div>
          <span className="text-sm text-muted">Intensity</span>
          <div className="mt-1"><Segmented options={['gentle', 'moderate', 'dynamic'] as const} value={intensity} onChange={setIntensity} /></div>
        </div>
        <div>
          <span className="text-sm text-muted">Body areas</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {BODY_AREAS.map((a) => <Chip key={a.key} active={areas.includes(a.key)} onClick={() => setAreas(toggle(areas, a.key))}>{a.label}</Chip>)}
          </div>
        </div>
        <div>
          <span className="text-sm text-muted">Tags (when to use it)</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {[...new Set([...ALL_TAGS, ...tags])].map((t) => <Chip key={t} active={tags.includes(t)} onClick={() => setTags(toggle(tags, t))}>#{t}</Chip>)}
          </div>
          <div className="flex gap-2 mt-2">
            <input value={customTag} onChange={(e) => setCustomTag(e.target.value)} placeholder="Custom tag" className="flex-1 min-h-11 rounded-xl bg-card2 border border-line px-3" />
            <Button size="md" variant="secondary" onClick={() => { const t = customTag.trim().toLowerCase().replace(/\s+/g, '-'); if (t) setTags([...new Set([...tags, t])]); setCustomTag(''); }}>Add</Button>
          </div>
        </div>
        <Button className="w-full" disabled={!valid} onClick={save}>Save video</Button>
        {!valid && <p className="text-xs text-muted text-center">Needs a link, title, channel, at least one body area and one tag.</p>}
      </Page>
    </>
  );
}
