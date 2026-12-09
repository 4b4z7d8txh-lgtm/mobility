import type { Intensity, Phase } from '../types';
import { addDays, diffDays } from './dates';

export interface PhaseProfile {
  phase: Phase;
  label: string;
  color: string; // tailwind-compatible hex
  summary: string;
  /** Multiplies the minutes available for mobility. */
  timeMultiplier: number;
  /** Preference weight for each intensity (0 = excluded). */
  intensity: Record<Intensity, number>;
  /** Extra score for videos carrying these tags. */
  tagBoosts: Record<string, number>;
}

export const PHASES: Record<Phase, PhaseProfile> = {
  base: {
    phase: 'base',
    label: 'Base',
    color: '#38bdf8',
    summary: 'Build range of motion. Longer, steadier sessions aimed at your priority areas.',
    timeMultiplier: 1,
    intensity: { gentle: 1, moderate: 1.2, dynamic: 0.9 },
    tagBoosts: { resilience: 0.6, 'full-body': 0.4, hips: 0.3 },
  },
  build: {
    phase: 'build',
    label: 'Build',
    color: '#a3e635',
    summary: 'More dynamic prep and tendon/joint resilience as training load rises.',
    timeMultiplier: 1,
    intensity: { gentle: 0.9, moderate: 1.1, dynamic: 1.3 },
    tagBoosts: { resilience: 1, 'dynamic-warmup': 0.8, 'station-prep': 0.6, activation: 0.5 },
  },
  peak: {
    phase: 'peak',
    label: 'Peak',
    color: '#facc15',
    summary: 'Race-specific prep. Keep it sharp: dynamic warm-ups and quick recovery.',
    timeMultiplier: 0.9,
    intensity: { gentle: 1, moderate: 1, dynamic: 1.2 },
    tagBoosts: { 'station-prep': 1, 'dynamic-warmup': 0.6, recovery: 0.4 },
  },
  taper: {
    phase: 'taper',
    label: 'Taper',
    color: '#fb923c',
    summary: 'Gentler and shorter. Nothing new: keep moving, stay loose, sleep well.',
    timeMultiplier: 0.7,
    intensity: { gentle: 1.4, moderate: 0.8, dynamic: 0.4 },
    tagBoosts: { recovery: 0.8, bedtime: 0.4 },
  },
  'race-week': {
    phase: 'race-week',
    label: 'Race week',
    color: '#f472b6',
    summary: 'Short, familiar, gentle sessions only. Rehearse your race-day warm-up once.',
    timeMultiplier: 0.6,
    intensity: { gentle: 1.5, moderate: 0.6, dynamic: 0.2 },
    tagBoosts: { recovery: 0.6, 'race-day': 1, morning: 0.3 },
  },
  'race-day': {
    phase: 'race-day',
    label: 'Race day',
    color: '#ef4444',
    summary: 'Follow the race-day routine: morning mobility, warm-up, between-wave reset, cool-down.',
    timeMultiplier: 1,
    intensity: { gentle: 1, moderate: 1, dynamic: 1.2 },
    tagBoosts: { 'race-day': 2 },
  },
  recovery: {
    phase: 'recovery',
    label: 'Recovery',
    color: '#a78bfa',
    summary: 'Gentle movement to recover from the race. No intense stretching for the first days.',
    timeMultiplier: 1,
    intensity: { gentle: 1.6, moderate: 0.5, dynamic: 0 },
    tagBoosts: { recovery: 1, bedtime: 0.5, 'cool-down': 0.5 },
  },
};

export const PHASE_ORDER: Phase[] = ['base', 'build', 'peak', 'taper', 'race-week', 'race-day', 'recovery'];

/** Lengths (in days) of the phases counted back from race day. */
export const PHASE_LENGTHS = {
  raceWeek: 6, // race day −6 … −1
  taper: 7, // −13 … −7  → taper + race week = final 13 days
  peak: 21, // −34 … −14
  build: 42, // −76 … −35
  recovery: 10, // +1 … +10
};

export interface PhaseInfo {
  phase: Phase;
  profile: PhaseProfile;
  /** Days until the event (negative after it). null when no event date. */
  daysToEvent: number | null;
  /** True once the recovery window after the event has finished. */
  offSeason: boolean;
}

/** Work out the training phase for `date`, counted back from `eventDate`. */
export function getPhase(date: string, eventDate: string | null): PhaseInfo {
  if (!eventDate) return { phase: 'base', profile: PHASES.base, daysToEvent: null, offSeason: false };
  const d = diffDays(date, eventDate);
  const L = PHASE_LENGTHS;
  let phase: Phase;
  let offSeason = false;
  if (d < 0) {
    if (-d <= L.recovery) phase = 'recovery';
    else {
      phase = 'base';
      offSeason = true;
    }
  } else if (d === 0) phase = 'race-day';
  else if (d <= L.raceWeek) phase = 'race-week';
  else if (d <= L.raceWeek + L.taper) phase = 'taper';
  else if (d <= L.raceWeek + L.taper + L.peak) phase = 'peak';
  else if (d <= L.raceWeek + L.taper + L.peak + L.build) phase = 'build';
  else phase = 'base';
  return { phase, profile: PHASES[phase], daysToEvent: d, offSeason };
}

export interface PhaseBlock {
  phase: Phase;
  start: string;
  end: string;
}

/** Timeline of phase blocks for the plan view. Base starts at `from` (or 4 weeks before Build if later). */
export function phaseTimeline(eventDate: string, from: string): PhaseBlock[] {
  const L = PHASE_LENGTHS;
  const buildStart = addDays(eventDate, -(L.raceWeek + L.taper + L.peak + L.build));
  const baseStart = from < buildStart ? from : addDays(buildStart, -28);
  const blocks: PhaseBlock[] = [
    { phase: 'base', start: baseStart, end: addDays(buildStart, -1) },
    { phase: 'build', start: buildStart, end: addDays(eventDate, -(L.raceWeek + L.taper + L.peak + 1)) },
    { phase: 'peak', start: addDays(eventDate, -(L.raceWeek + L.taper + L.peak)), end: addDays(eventDate, -(L.raceWeek + L.taper + 1)) },
    { phase: 'taper', start: addDays(eventDate, -(L.raceWeek + L.taper)), end: addDays(eventDate, -(L.raceWeek + 1)) },
    { phase: 'race-week', start: addDays(eventDate, -L.raceWeek), end: addDays(eventDate, -1) },
    { phase: 'race-day', start: eventDate, end: eventDate },
    { phase: 'recovery', start: addDays(eventDate, 1), end: addDays(eventDate, L.recovery) },
  ];
  return blocks.filter((b) => b.start <= b.end);
}
