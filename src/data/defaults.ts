import type { DayType, Settings, TimeOfDay } from '../types';

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DAY_TYPE_LABEL: Record<DayType, string> = {
  strength: 'Strength',
  intervals: 'Interval run',
  rest: 'Rest',
  hyrox: 'HYROX session',
  'long-run': 'Long run',
  'easy-run': 'Easy run',
};

export const DAY_TYPE_ICON: Record<DayType, string> = {
  strength: '🏋️',
  intervals: '⚡',
  rest: '🛌',
  hyrox: '🔥',
  'long-run': '🏃',
  'easy-run': '👟',
};

export const TIME_LABEL: Record<TimeOfDay, string> = {
  morning: 'Early morning',
  midday: 'Midday',
  evening: 'Evening',
};

export const MINUTE_OPTIONS = [5, 10, 15, 20, 30];

export const DEFAULT_SETTINGS: Settings = {
  key: 'main',
  eventDate: null,
  division: 'Open',
  level: 'intermediate',
  schedule: {
    0: { type: 'strength', time: 'morning' },
    1: { type: 'intervals', time: 'evening' },
    2: { type: 'rest', time: 'evening' },
    3: { type: 'hyrox', time: 'morning' },
    4: { type: 'strength', time: 'morning' },
    5: { type: 'long-run', time: 'morning' },
    6: { type: 'rest', time: 'morning' },
  },
  minutesPerDay: 15,
  disclaimerAccepted: false,
  onboarded: false,
  sound: true,
  vibration: true,
};
