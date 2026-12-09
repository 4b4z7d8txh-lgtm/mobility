export type Intensity = 'gentle' | 'moderate' | 'dynamic';

export type BodyArea =
  | 'neck'
  | 'shoulders'
  | 't-spine'
  | 'lower-back'
  | 'hips'
  | 'hip-flexors'
  | 'adductors'
  | 'quads'
  | 'hamstrings'
  | 'knees'
  | 'calves'
  | 'achilles'
  | 'ankles'
  | 'wrists';

export interface Video {
  /** YouTube video ID for real videos; a "todo-…" slug for placeholders. */
  id: string;
  title: string;
  channel: string;
  /** Full YouTube URL, or "TODO: add URL" for placeholders. */
  url: string;
  durationMin: number;
  bodyAreas: BodyArea[];
  tags: string[];
  intensity: Intensity;
  /** Set on videos added in the app. */
  custom?: boolean;
  /** A custom video can replace a seed placeholder (e.g. after you paste its real URL). */
  replaces?: string;
  notes?: string;
}

export type DayType = 'strength' | 'intervals' | 'rest' | 'hyrox' | 'long-run' | 'easy-run';
export type TimeOfDay = 'morning' | 'midday' | 'evening';
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Monday

export interface DayPlan {
  type: DayType;
  time: TimeOfDay;
  /** Optional per-day override of minutes available for mobility. */
  minutes?: number;
}

export type Division = 'Open' | 'Pro' | 'Doubles' | 'Relay';
export type Level = 'first-race' | 'intermediate' | 'experienced';

export interface Settings {
  key: 'main';
  eventDate: string | null; // YYYY-MM-DD
  eventName?: string;
  division: Division;
  level: Level;
  schedule: Record<Weekday, DayPlan>;
  minutesPerDay: number;
  disclaimerAccepted: boolean;
  onboarded: boolean;
  sound: boolean;
  vibration: boolean;
  /** testId → YouTube link for the optional demo video of each mobility-screen test. */
  screenDemos?: Record<string, string>;
}

export type Phase =
  | 'base'
  | 'build'
  | 'peak'
  | 'taper'
  | 'race-week'
  | 'race-day'
  | 'recovery';

export interface CompletedSession {
  id?: number;
  date: string; // YYYY-MM-DD
  completedAt: string; // ISO
  slot: string;
  title: string;
  videoId?: string;
  minutes: number;
  rating?: number; // 1–5 felt
  notes?: string;
  phase: Phase;
  dayType: DayType | 'race';
}

export interface NiggleFlags {
  sharp?: boolean;
  worsening?: boolean;
  swelling?: boolean;
  pinsNeedles?: boolean;
}

export interface Niggle {
  area: BodyArea;
  severity: number; // 0–10
  flags: NiggleFlags;
}

export interface CheckIn {
  date: string; // YYYY-MM-DD (primary key)
  soreness: number; // 0–10
  niggles: Niggle[];
  note?: string;
}

export interface ScreenResult {
  id?: number;
  date: string;
  /** testId → per-test result */
  results: Record<string, { left?: number; right?: number; value?: number; score: number }>;
}

/** A user's chosen swap for a slot on a date. */
export interface SlotChoice {
  key: string; // `${date}|${slotKey}`
  videoId: string;
}

export type Light = 'green' | 'amber' | 'red';
