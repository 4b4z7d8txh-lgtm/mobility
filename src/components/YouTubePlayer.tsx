import { useEffect, useRef, useState } from 'react';

/* Minimal typings for the official YouTube IFrame Player API. */
interface YTPlayer {
  destroy(): void;
  pauseVideo(): void;
}
interface YTNamespace {
  Player: new (
    el: HTMLElement,
    opts: {
      host?: string;
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: { onStateChange?: (e: { data: number }) => void; onError?: (e: { data: number }) => void };
    },
  ) => YTPlayer;
  PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
}
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

function loadApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT!);
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => {
      apiPromise = null;
      reject(new Error('Could not load YouTube'));
    };
    document.head.appendChild(s);
  });
  return apiPromise;
}

/**
 * Embeds a video with the official IFrame Player API, served from youtube-nocookie.com.
 * Nothing is downloaded or cached by the app.
 */
export function YouTubePlayer({ videoId, onPlayingChange, onEnded }: { videoId: string; onPlayingChange?: (playing: boolean) => void; onEnded?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const cb = useRef({ onPlayingChange, onEnded });
  cb.current = { onPlayingChange, onEnded };

  useEffect(() => {
    let player: YTPlayer | null = null;
    let cancelled = false;
    setError(null);
    if (!navigator.onLine) {
      setError('You are offline. Videos need a connection. You can still use the timer.');
      return;
    }
    loadApi()
      .then((YT) => {
        if (cancelled || !host.current) return;
        const el = document.createElement('div');
        host.current.replaceChildren(el);
        player = new YT.Player(el, {
          host: 'https://www.youtube-nocookie.com',
          videoId,
          width: '100%',
          height: '100%',
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin },
          events: {
            onStateChange: (e) => {
              cb.current.onPlayingChange?.(e.data === YT.PlayerState.PLAYING);
              if (e.data === YT.PlayerState.ENDED) cb.current.onEnded?.();
            },
            onError: () => setError('This video can’t be played here. Try “Watch on YouTube”.'),
          },
        });
      })
      .catch(() => setError('Could not reach YouTube. Check your connection.'));
    return () => {
      cancelled = true;
      try {
        player?.destroy();
      } catch {
        /* ignore */
      }
    };
  }, [videoId]);

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-line">
      <div ref={host} className="absolute inset-0 [&>iframe]:w-full [&>iframe]:h-full" />
      {error && <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted bg-card">{error}</div>}
    </div>
  );
}
