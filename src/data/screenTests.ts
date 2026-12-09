import type { BodyArea } from '../types';

export interface ScreenTest {
  id: string;
  name: string;
  short: string; // radar-chart label
  areas: BodyArea[];
  bilateral: boolean;
  /** 'score' = self-rated 1–5 using the rubric; 'cm' / 'seconds' = measured, converted with thresholds. */
  measure: 'score' | 'cm' | 'seconds';
  unit?: string;
  /** For measured tests: minimum value for scores 2, 3, 4, 5. */
  thresholds?: [number, number, number, number];
  instructions: string[];
  rubric: [string, string, string, string, string]; // what scores 1..5 look like
  /** Optional YouTube ID or URL of a demo. Paste one in here if you find a good demo. */
  demoVideo?: string;
}

export const SCREEN_TESTS: ScreenTest[] = [
  {
    id: 'deep-squat',
    name: 'Deep squat hold',
    short: 'Squat',
    areas: ['hips', 'ankles', 'knees'],
    bilateral: false,
    measure: 'score',
    instructions: [
      'Feet about shoulder-width, toes slightly out, barefoot.',
      'Sit down as deep as you can with heels flat, arms reaching forward.',
      'Try to hold the bottom position for 30 seconds.',
    ],
    rubric: [
      'Cannot get thighs to parallel, or heels lift straight away',
      'Parallel only, heels lift or I fall backwards',
      'Below parallel but rounded back or knees cave; under 30 s',
      'Full depth, heels down, can hold 30 s with some effort',
      'Full depth, chest up, relaxed 30 s+',
    ],
  },
  {
    id: 'knee-to-wall',
    name: 'Knee-to-wall (ankle dorsiflexion)',
    short: 'Ankle',
    areas: ['ankles', 'calves', 'achilles'],
    bilateral: true,
    measure: 'cm',
    unit: 'cm',
    thresholds: [5, 8, 10, 12],
    instructions: [
      'Face a wall in a half-kneeling or lunge stance, test foot in front.',
      'Keeping the heel down, push the knee forward to touch the wall.',
      'Slide the foot back until it is the furthest distance where the knee still touches with the heel down.',
      'Measure the gap from big toe to wall in cm. Test both sides.',
    ],
    rubric: ['< 5 cm', '5–7 cm', '8–9 cm', '10–11 cm', '12 cm or more'],
  },
  {
    id: 'couch-stretch',
    name: 'Couch stretch (hip flexor / quad)',
    short: 'Hip flexor',
    areas: ['hip-flexors', 'quads'],
    bilateral: true,
    measure: 'score',
    instructions: [
      'Kneel with the back knee against a wall or sofa, shin running up it.',
      'Front foot forward, flat on the floor (like a lunge).',
      'Squeeze the glute of the back leg and try to bring your torso upright.',
    ],
    rubric: [
      'Cannot get into the position',
      'In position but hands must stay on the floor',
      'Torso halfway up, strong stretch',
      'Torso upright with glute squeezed, tight',
      'Torso fully upright, comfortable, could go further',
    ],
  },
  {
    id: 'toe-touch',
    name: 'Toe touch (hamstrings / posterior chain)',
    short: 'Hamstring',
    areas: ['hamstrings', 'lower-back'],
    bilateral: false,
    measure: 'score',
    instructions: [
      'Stand with feet together, knees straight but not locked.',
      'Slowly hinge and reach down towards your toes. No bouncing.',
    ],
    rubric: [
      'Fingertips above the knees',
      'Fingertips mid-shin',
      'Fingertips at ankles',
      'Fingertips touch toes',
      'Palms flat on the floor',
    ],
  },
  {
    id: 't-rotation',
    name: 'Thoracic rotation (seated / open book)',
    short: 'T-spine',
    areas: ['t-spine'],
    bilateral: true,
    measure: 'score',
    instructions: [
      'Sit on the floor cross-legged or on a chair, with a stick or arms crossed across your chest.',
      'Keep your hips still and rotate your upper body as far as you can.',
      'Estimate how far your shoulders turn compared with your hips.',
    ],
    rubric: ['Under 20°', 'About 20–30°', 'About 30–40°', 'About 40–50°', '50° or more, easily'],
  },
  {
    id: 'overhead-reach',
    name: 'Overhead reach against wall',
    short: 'Overhead',
    areas: ['shoulders', 't-spine'],
    bilateral: false,
    measure: 'score',
    instructions: [
      'Stand with heels, bum, upper back and head against a wall. Lower back slightly flattened.',
      'With thumbs leading and elbows straight, raise both arms overhead to touch the wall.',
      'Do not let your ribs flare or your lower back arch.',
    ],
    rubric: [
      'Hands well in front of the face',
      'Hands 15 cm or more from the wall',
      'Hands within 5–15 cm of the wall',
      'Thumbs touch the wall with some back arch',
      'Thumbs touch the wall, back stays flat',
    ],
  },
  {
    id: 'hip-rotation',
    name: 'Hip internal / external rotation (90/90)',
    short: 'Hip rotation',
    areas: ['hips', 'adductors'],
    bilateral: true,
    measure: 'score',
    instructions: [
      'Sit in a 90/90 position: front leg and back leg both bent at 90°.',
      'Sit upright and lean forward over the front shin (external rotation).',
      'Then try to lift the back knee off the floor (internal rotation).',
      'Score the side where the back leg is the test leg.',
    ],
    rubric: [
      'Cannot sit upright in 90/90',
      'Upright only with hands behind me',
      'Upright hands-free, cannot lean forward or lift the back knee',
      'Can lean forward; back knee lifts slightly',
      'Lean forward with a flat back, and back knee lifts clearly',
    ],
  },
  {
    id: 'single-leg-balance',
    name: 'Single-leg balance (eyes closed)',
    short: 'Balance',
    areas: ['ankles', 'knees', 'hips'],
    bilateral: true,
    measure: 'seconds',
    unit: 's',
    thresholds: [5, 10, 20, 30],
    instructions: [
      'Stand on one leg barefoot, hands on hips.',
      'Close your eyes and start the timer.',
      'Stop when you put the foot down, move the hands or hop. Maximum 30 s.',
    ],
    rubric: ['< 5 s', '5–9 s', '10–19 s', '20–29 s', '30 s'],
  },
];

/** Convert a measured value into a 1–5 score using thresholds. */
export function scoreMeasured(value: number, thresholds: [number, number, number, number]): number {
  let s = 1;
  for (const t of thresholds) if (value >= t) s++;
  return s;
}

export const RETEST_DAYS = 28;
