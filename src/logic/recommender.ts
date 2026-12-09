import type { BodyArea, CompletedSession, DayType, Intensity, Settings, Video } from '../types';
import { addDays, diffDays, weekdayIndex } from './dates';
import { getPhase, type PhaseInfo } from './phases';
import type { Priority } from './screen';
import type { TrafficResult } from './trafficLight';
import { isPlaceholder } from './youtube';

export interface SlotTemplate {
  key: 'pre' | 'post' | 'main';
  label: string;
  hint: string;
  tags: string[]; // any-of; earlier tags are a better match
  areas: BodyArea[];
  share: number;
  prefer: Intensity;
}

const pre = (label: string, hint: string, tags: string[], areas: BodyArea[], share: number): SlotTemplate => ({
  key: 'pre', label, hint, tags, areas, share, prefer: 'dynamic',
});
const post = (label: string, hint: string, tags: string[], areas: BodyArea[], share: number): SlotTemplate => ({
  key: 'post', label, hint, tags, areas, share, prefer: 'gentle',
});

export const DAY_TEMPLATES: Record<DayType, SlotTemplate[]> = {
  strength: [
    pre('Pre-lift warm-up', 'Dynamic hips, T-spine and shoulders before you lift', ['pre-lift', 'dynamic-warmup', 'warm-up'], ['hips', 't-spine', 'shoulders'], 0.6),
    post('Cool-down', 'Short cool-down straight after the session', ['post-lift', 'cool-down'], ['hips', 'lower-back', 'shoulders'], 0.4),
  ],
  intervals: [
    pre('Pre-run prep', 'Dynamic ankles, calves and hip flexors before the intervals', ['pre-run', 'dynamic-warmup', 'activation'], ['ankles', 'calves', 'hip-flexors'], 0.45),
    post('Post-run', 'Calves and hamstrings after the run', ['post-run', 'cool-down'], ['calves', 'hamstrings', 'achilles'], 0.55),
  ],
  rest: [
    { key: 'main', label: 'Recovery session', hint: 'Longer session aimed at your priority areas', tags: ['recovery', 'resilience', 'full-body'], areas: ['hips', 't-spine', 'hamstrings'], share: 1, prefer: 'gentle' },
  ],
  hyrox: [
    pre('Station prep', 'Shoulders, lower back, knees and hips for the stations', ['station-prep', 'dynamic-warmup', 'pre-lift', 'warm-up'], ['shoulders', 'lower-back', 'knees', 'hips'], 0.6),
    post('Post-session cool-down', 'Bring everything down after the session', ['cool-down', 'post-run', 'post-lift', 'recovery'], ['calves', 'hips', 'quads', 'lower-back'], 0.4),
  ],
  'long-run': [
    pre('Pre-run activation', 'Short activation, just enough to get going', ['pre-run', 'activation', 'warm-up'], ['ankles', 'calves', 'hips'], 0.3),
    post('Post-run recovery', 'Longer recovery for calves, hamstrings and hips', ['post-run', 'recovery', 'cool-down'], ['calves', 'hamstrings', 'hips', 'quads'], 0.7),
  ],
  'easy-run': [
    pre('Pre-run prep', 'Quick ankles and hips before an easy run', ['pre-run', 'activation', 'warm-up'], ['ankles', 'calves', 'hips'], 0.4),
    post('Post-run', 'Calves and hamstrings', ['post-run', 'cool-down'], ['calves', 'hamstrings'], 0.6),
  ],
};

const RECOVERY_TEMPLATE: SlotTemplate[] = [
  { key: 'main', label: 'Post-race recovery', hint: 'Gentle movement only. No deep or aggressive stretching yet.', tags: ['recovery', 'cool-down', 'bedtime'], areas: ['calves', 'quads', 'hips', 'lower-back'], share: 1, prefer: 'gentle' },
];

export interface SlotPlan {
  template: SlotTemplate;
  targetMin: number;
  video: Video | null;
  alternatives: Video[];
  /** Areas from the traffic light that affected this slot. */
  affected: BodyArea[];
  chosenByUser: boolean;
}

export interface DayRecommendation {
  date: string;
  phase: PhaseInfo;
  dayType: DayType;
  isRaceDay: boolean;
  totalTargetMin: number;
  slots: SlotPlan[];
  hiddenCount: number;
}

export interface RecommendInput {
  date: string;
  settings: Settings;
  videos: Video[];
  history: CompletedSession[];
  traffic: TrafficResult;
  priorities: Priority[];
  /** slotKey → chosen video id for this date */
  choices?: Record<string, string>;
}

/** Small stable pseudo-random value so equal scores rotate day to day. */
const jitter = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

export interface ScoreContext {
  template: SlotTemplate;
  targetMin: number;
  phase: PhaseInfo;
  traffic: TrafficResult;
  priorities: Priority[];
  recentIds: Set<string>;
  date: string;
}

/** Returns null if the video must not be offered (traffic-light or phase exclusion), else a score. */
export function scoreVideo(v: Video, c: ScoreContext): number | null {
  const { traffic, template, phase } = c;
  const touches = (areas: BodyArea[]) => v.bodyAreas.some((a) => areas.includes(a));

  // Red-flag rules always override the plan.
  if (touches(traffic.redAreas) && v.intensity !== 'gentle') return null;
  if (traffic.overall === 'red' && v.intensity === 'dynamic') return null;
  if (touches(traffic.amberAreas) && v.intensity === 'dynamic') return null;

  const iw = phase.profile.intensity[v.intensity];
  if (iw === 0) return null;

  const tagIdx = template.tags.findIndex((t) => v.tags.includes(t));
  let score = iw * 2;
  if (tagIdx >= 0) score += 2 + (template.tags.length - tagIdx) * 0.3;
  score += template.tags.filter((t) => v.tags.includes(t)).length * 0.3;
  if (v.intensity === template.prefer) score += 1;
  score += v.bodyAreas.filter((a) => template.areas.includes(a)).length * 0.5;
  for (const p of c.priorities) if (v.bodyAreas.includes(p.area)) score += p.weight * 1.5;
  for (const [tag, boost] of Object.entries(phase.profile.tagBoosts)) if (v.tags.includes(tag)) score += boost;

  // Amber: favour gentle work for the flagged area, penalise moderate.
  if (touches(traffic.amberAreas)) score += v.intensity === 'gentle' ? 1 : -1;
  if (traffic.overall !== 'green' && v.intensity === 'gentle') score += 0.5;

  // Fit to available time.
  const ratio = v.durationMin / Math.max(c.targetMin, 1);
  score -= Math.abs(1 - ratio) * 3;
  if (ratio > 1.3) score -= (ratio - 1.3) * 6; // running over your time is worse than finishing early

  if (c.recentIds.has(v.id)) score -= 1.5;
  if (!isPlaceholder(v)) score += 0.75;
  return score + jitter(c.date + v.id) * 0.4;
}

export function slotCandidates(videos: Video[], c: ScoreContext): Video[] {
  const matching = videos.filter((v) => c.template.tags.some((t) => v.tags.includes(t)));
  const pool = matching.length ? matching : videos.filter((v) => v.bodyAreas.some((a) => c.template.areas.includes(a)));
  return pool
    .map((v) => ({ v, s: scoreVideo(v, c) }))
    .filter((x): x is { v: Video; s: number } => x.s !== null)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.v);
}

export function dayMinutes(settings: Settings, dayType: DayType, phase: PhaseInfo, date: string): number {
  const plan = settings.schedule[weekdayIndex(date)];
  const base = plan.minutes ?? settings.minutesPerDay;
  let m = base * phase.profile.timeMultiplier;
  if (phase.phase === 'recovery') {
    const daysAfter = phase.daysToEvent === null ? 99 : -phase.daysToEvent;
    m = daysAfter <= 2 ? Math.min(base, 10) : base;
  } else if (dayType === 'rest') m = Math.min(Math.max(base * 1.5, base), 30) * phase.profile.timeMultiplier;
  return Math.max(5, Math.round(m));
}

/** Build today's (or any day's) mobility plan. */
export function recommendDay(input: RecommendInput): DayRecommendation {
  const { date, settings, videos, history, traffic, priorities, choices = {} } = input;
  const phase = getPhase(date, settings.eventDate);
  const dayType = settings.schedule[weekdayIndex(date)].type;
  const isRaceDay = phase.phase === 'race-day';
  const total = dayMinutes(settings, dayType, phase, date);

  let templates = phase.phase === 'recovery' ? RECOVERY_TEMPLATE : DAY_TEMPLATES[dayType];
  // Short days (under 12 min): just the most important slot, so you're not doing two 4-minute fragments.
  if (total < 12 && templates.length > 1) {
    const top = [...templates].sort((a, b) => b.share - a.share)[0];
    templates = [{ ...top, share: 1 }];
  }
  // Rest-day sessions are aimed at the priority areas from the mobility screen.
  if (dayType === 'rest' && priorities.length && phase.phase !== 'recovery') {
    templates = templates.map((t) => ({ ...t, areas: priorities.map((p) => p.area) }));
  }

  const recentIds = new Set(
    history.filter((h) => h.videoId && diffDays(h.date, date) <= 3 && h.date < date).map((h) => h.videoId!),
  );

  let hiddenCount = 0;
  const used = new Set<string>();
  const slots: SlotPlan[] = templates.map((template) => {
    const targetMin = Math.max(4, Math.round(total * template.share));
    const ctx: ScoreContext = { template, targetMin, phase, traffic, priorities, recentIds, date };
    const all = slotCandidates(videos, ctx);
    const relevant = videos.filter((v) => template.tags.some((t) => v.tags.includes(t)));
    hiddenCount += relevant.filter((v) => scoreVideo(v, ctx) === null).length;
    const choiceId = choices[template.key];
    const chosen = choiceId ? all.find((v) => v.id === choiceId) : undefined;
    const video = chosen ?? all.find((v) => !used.has(v.id)) ?? all[0] ?? null;
    if (video) used.add(video.id);
    const affected = [...traffic.redAreas, ...traffic.amberAreas].filter((a) => template.areas.includes(a) || video?.bodyAreas.includes(a));
    return {
      template,
      targetMin,
      video,
      alternatives: all.filter((v) => v.id !== video?.id).slice(0, 8),
      affected,
      chosenByUser: !!chosen,
    };
  });

  return { date, phase, dayType, isRaceDay, totalTargetMin: total, slots, hiddenCount };
}

/** Plan a whole week (for the Plan screen) without history/choices. */
export function recommendWeek(start: string, base: Omit<RecommendInput, 'date' | 'choices'>) {
  return Array.from({ length: 7 }, (_, i) => recommendDay({ ...base, date: addDays(start, i) }));
}
