import type { Video } from '../types';

const ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** Extract an 11-character YouTube video ID from a pasted link or bare ID. Returns null if none found. */
export function extractYouTubeId(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  if (ID_RE.test(s)) return s;
  let url: URL;
  try {
    url = new URL(s.startsWith('http') ? s : `https://${s}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\.|^music\./, '');
  let candidate: string | null = null;
  if (host === 'youtu.be') {
    candidate = url.pathname.split('/')[1] ?? null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') candidate = url.searchParams.get('v');
    else {
      const m = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/);
      if (m) candidate = m[1];
    }
  }
  return candidate && ID_RE.test(candidate) ? candidate : null;
}

/** A placeholder has no real link yet. */
export const isPlaceholder = (v: Pick<Video, 'url' | 'id'>) =>
  v.url.trim().toUpperCase().startsWith('TODO') || extractYouTubeId(v.url) === null;

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** Search link used for placeholders so you can find the real video quickly. */
export const searchUrl = (v: Pick<Video, 'title' | 'channel'>) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${v.channel.replace(/\(.*\)/, '')} ${v.title}`)}`;

/** Merge the editable seed file with videos added in the app. App videos with `replaces` hide that seed entry. */
export function mergeVideos(seed: Video[], custom: Video[]): Video[] {
  const replaced = new Set(custom.map((c) => c.replaces).filter(Boolean) as string[]);
  const customIds = new Set(custom.map((c) => c.id));
  return [
    ...seed.filter((v) => !replaced.has(v.id) && !customIds.has(v.id)),
    ...custom.map((c) => ({ ...c, custom: true })),
  ];
}
