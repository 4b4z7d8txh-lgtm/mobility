import { useState } from 'react';
import { db } from '../db/db';
import { extractYouTubeId, watchUrl } from '../logic/youtube';
import type { Video } from '../types';
import { Button } from './ui';

/** Paste a real YouTube link into a placeholder (saved locally, replaces the seed entry). */
export function SetLink({ video, onSaved }: { video: Video; onSaved?: (newId: string) => void }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const save = async () => {
    const id = extractYouTubeId(text);
    if (!id) return setErr('That doesn’t look like a YouTube link.');
    const replaces = video.replaces ?? (video.custom ? undefined : video.id);
    if (video.custom) await db.customVideos.delete(video.id);
    await db.customVideos.put({ ...video, id, url: watchUrl(id), replaces, custom: true });
    setText('');
    setErr('');
    onSaved?.(id);
  };
  return (
    <div className="space-y-2">
      <input
        inputMode="url"
        placeholder="Paste YouTube link"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full min-h-14 rounded-xl bg-card2 border border-line px-4"
      />
      {err && <p className="text-sm text-red-300">{err}</p>}
      <Button className="w-full" onClick={save} disabled={!text.trim()}>Save link</Button>
    </div>
  );
}
