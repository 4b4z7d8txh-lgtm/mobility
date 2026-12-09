export interface RoutineStep {
  name: string;
  seconds: number;
  cue?: string;
}

export interface Routine {
  id: string;
  title: string;
  when: string;
  summary: string;
  steps: RoutineStep[];
  /** Tags used to suggest an optional follow-along video. */
  videoTags: string[];
}

const s = (name: string, seconds: number, cue?: string): RoutineStep => ({ name, seconds, cue });

export const RACE_ROUTINES: Routine[] = [
  {
    id: 'morning',
    title: 'Morning-of routine',
    when: 'After waking, 3–4 h before your wave',
    summary: 'Wake the body up gently. No long static stretches, nothing new.',
    videoTags: ['morning', 'race-day'],
    steps: [
      s('Easy breathing, lying down', 60, 'Nose in 4 s, out 6 s'),
      s('Cat-cow', 45, 'Slow, whole spine'),
      s('Open book – left', 30),
      s('Open book – right', 30),
      s('Hip circles on all fours', 45),
      s('Glute bridge', 45, '10 slow reps'),
      s('Bodyweight squat to stand', 45, '8 reps, heels down'),
      s('Ankle rocks', 45, 'Knee over toes, both sides'),
      s('Arm circles and swings', 45),
      s('Easy walk / march on the spot', 60),
    ],
  },
  {
    id: 'warmup',
    title: 'Pre-race warm-up (≈18 min)',
    when: 'Start 30–40 min before your wave',
    summary: 'Raise, mobilise, activate, then prime. Finish 5–10 min before the start.',
    videoTags: ['dynamic-warmup', 'pre-run'],
    steps: [
      s('Easy jog or bike', 240, 'Conversational pace'),
      s('Leg swings – front/back', 40, '10 per leg'),
      s('Leg swings – side to side', 40, '10 per leg'),
      s('World’s greatest stretch', 60, '3 per side'),
      s('Ankle rocks + calf raises', 60),
      s('Walking lunges with reach', 60, 'Sandbag rehearsal, no load'),
      s('Inchworm to push-up', 60, '4–5 reps'),
      s('Band pull-aparts / arm swings', 45),
      s('Glute bridge march', 45),
      s('Squat to overhead reach', 45, 'Wall-ball pattern'),
      s('A-skips', 45),
      s('Pogo hops', 30, 'Light and quick'),
      s('Strides × 3', 120, 'Build to race pace, walk back'),
      s('Walk, breathe, get to the start pen', 90),
    ],
  },
  {
    id: 'waiting',
    title: 'Between waves / waiting',
    when: 'If you are stuck waiting more than 10 min after warming up',
    summary: 'A 4-minute top-up to stay warm without tiring yourself.',
    videoTags: ['activation'],
    steps: [
      s('March on the spot / easy jog', 60),
      s('Leg swings', 40),
      s('Air squats', 30, '8 reps'),
      s('Calf raises', 30, '15 reps'),
      s('Arm swings', 20),
      s('Pogo hops', 20),
      s('Calm breathing', 40, 'Long exhale'),
    ],
  },
  {
    id: 'cooldown',
    title: 'Post-race cool-down',
    when: 'Within 30 min of finishing (after you have drunk something)',
    summary: 'Walk first, then gentle stretches only. No deep stretching on damaged muscles.',
    videoTags: ['cool-down', 'post-run'],
    steps: [
      s('Easy walk', 300, 'Let the heart rate come down'),
      s('Standing calf stretch – left', 30, 'Gentle'),
      s('Standing calf stretch – right', 30, 'Gentle'),
      s('Standing quad stretch – left', 30),
      s('Standing quad stretch – right', 30),
      s('Hamstring stretch (soft knee) – left', 30),
      s('Hamstring stretch (soft knee) – right', 30),
      s('Chest / doorway stretch', 30),
      s('Child’s pose', 60),
      s('Legs up the wall or lying breathing', 120),
    ],
  },
];

export interface RecoveryDay {
  day: number;
  title: string;
  items: string[];
  minutes: number;
}

export const RECOVERY_WEEK: RecoveryDay[] = [
  { day: 1, title: 'Rest and refuel', minutes: 10, items: ['20–30 min easy walk', '10 min gentle mobility (no deep stretching)', 'Protein at every meal, hydrate, early night', 'Log a check-in: note anything sharp or swollen'] },
  { day: 2, title: 'Easy movement', minutes: 10, items: ['30 min walk or easy spin', 'Gentle recovery video (calves, hips, lower back)', 'Optional: easy foam rolling on calves and quads'] },
  { day: 3, title: 'Mobility focus', minutes: 15, items: ['Recovery / yoga session 15 min', 'Optional 20 min easy bike or swim', 'Still no running if calves or Achilles are sore'] },
  { day: 4, title: 'Light flush', minutes: 15, items: ['20–30 min easy bike, row or swim', 'Recovery video aimed at your sorest area'] },
  { day: 5, title: 'Test the legs', minutes: 15, items: ['Optional 20 min very easy run if pain-free (check-in green)', 'Post-run calves/hamstrings video'] },
  { day: 6, title: 'Light strength', minutes: 15, items: ['Light full-body strength, 50–60% effort', 'Pre-lift warm-up and cool-down'] },
  { day: 7, title: 'Review and retest', minutes: 20, items: ['Longer recovery session', 'Repeat the mobility screen', 'Review niggles: any area still amber → book a physio'] },
];
