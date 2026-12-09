import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import seed from '../data/videos.json';
import { DEFAULT_SETTINGS } from '../data/defaults';
import { db } from '../db/db';
import { today as todayISO } from '../logic/dates';
import { recommendDay } from '../logic/recommender';
import { priorityAreas } from '../logic/screen';
import { evaluateTrafficLight } from '../logic/trafficLight';
import { mergeVideos } from '../logic/youtube';
import type { Settings, Video } from '../types';

export const SEED_VIDEOS = seed.videos as Video[];

export function useSettings(): Settings | undefined {
  return useLiveQuery(async () => ({ ...DEFAULT_SETTINGS, ...((await db.settings.get('main')) ?? {}) }), []);
}

export function useVideos(): Video[] {
  const custom = useLiveQuery(() => db.customVideos.toArray(), []) ?? [];
  return useMemo(() => mergeVideos(SEED_VIDEOS, custom), [custom]);
}

export const useCheckins = () => useLiveQuery(() => db.checkins.orderBy('date').toArray(), []);
export const useSessions = () => useLiveQuery(() => db.sessions.orderBy('date').toArray(), []);
export const useScreens = () => useLiveQuery(() => db.screens.orderBy('date').toArray(), []);

export function useTraffic(date = todayISO()) {
  const checkins = useCheckins();
  return useMemo(() => (checkins ? evaluateTrafficLight(checkins, date) : undefined), [checkins, date]);
}

export function usePriorities() {
  const screens = useScreens();
  return useMemo(() => priorityAreas(screens?.[screens.length - 1]), [screens]);
}

/** The full recommendation for a date, reactive to all data. */
export function useDayPlan(date = todayISO()) {
  const settings = useSettings();
  const videos = useVideos();
  const sessions = useSessions();
  const traffic = useTraffic(date);
  const priorities = usePriorities();
  const choicesRows = useLiveQuery(() => db.choices.where('key').startsWith(`${date}|`).toArray(), [date]);
  return useMemo(() => {
    if (!settings || !sessions || !traffic || !choicesRows) return undefined;
    const choices = Object.fromEntries(choicesRows.map((c) => [c.key.split('|')[1], c.videoId]));
    const plan = recommendDay({ date, settings, videos, history: sessions, traffic, priorities, choices });
    return { plan, settings, traffic, priorities, sessions: sessions.filter((s) => s.date === date) };
  }, [settings, videos, sessions, traffic, priorities, choicesRows, date]);
}
