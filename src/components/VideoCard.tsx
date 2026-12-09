import { Link } from 'react-router-dom';
import { isPlaceholder, searchUrl, watchUrl } from '../logic/youtube';
import type { Video } from '../types';
import { IntensityBadge, cx } from './ui';

export function Credit({ video }: { video: Video }) {
  const placeholder = isPlaceholder(video);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="text-muted">
        Video by <span className="text-zinc-200 font-medium">{video.channel}</span>
      </span>
      {placeholder ? (
        <a href={searchUrl(video)} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">
          Find on YouTube ↗
        </a>
      ) : (
        <a href={watchUrl(video.id)} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">
          Watch on YouTube ↗
        </a>
      )}
    </div>
  );
}

export function Thumb({ video, className }: { video: Video; className?: string }) {
  if (isPlaceholder(video))
    return (
      <div className={cx('rounded-xl bg-card2 border border-dashed border-line grid place-items-center text-center text-[10px] text-muted leading-tight p-1', className)}>
        add
        <br />
        link
      </div>
    );
  return (
    <img
      src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
      alt=""
      loading="lazy"
      className={cx('rounded-xl object-cover bg-card2', className)}
      onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')}
    />
  );
}

export function VideoRow({ video, to, onClick, right, done }: { video: Video; to?: string; onClick?: () => void; right?: React.ReactNode; done?: boolean }) {
  const body = (
    <div className="flex gap-3 items-center">
      <Thumb video={video} className="w-24 h-14 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="font-semibold leading-snug line-clamp-2">
          {done && <span className="text-accent mr-1">✓</span>}
          {video.title}
        </div>
        <div className="text-xs text-muted mt-1 flex items-center gap-2 flex-wrap">
          <span className="truncate max-w-[12rem]">{video.channel}</span>
          <span>· {video.durationMin} min</span>
          <IntensityBadge intensity={video.intensity} />
          {isPlaceholder(video) && <span className="text-amber-300">needs link</span>}
        </div>
      </div>
      {right}
    </div>
  );
  if (to) return <Link to={to} className="block active:opacity-80">{body}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className="block w-full text-left active:opacity-80">{body}</button>;
  return body;
}
