import type { BodyArea } from '../types';

export interface Station {
  id: string;
  name: string;
  order: number; // 0 = the runs
  work: string;
  demands: string[];
  atRisk: { area: BodyArea; why: string }[];
  /** Quick written prep drills (no video needed). */
  prepDrills: string[];
  prepTags: string[];
  recoveryTags: string[];
}

export const STATIONS: Station[] = [
  {
    id: 'running',
    name: 'Running (8 × 1 km)',
    order: 0,
    work: '8 km total, one 1 km run before each station, on tired legs',
    demands: ['Aerobic engine', 'Running economy under fatigue', 'Calf and Achilles stiffness/tolerance', 'Hip extension'],
    atRisk: [
      { area: 'calves', why: 'Repeated loading after sled work and lunges; most common HYROX niggle' },
      { area: 'achilles', why: 'High volume plus fatigue and roxzone turns' },
      { area: 'knees', why: 'Quads fatigued by lunges and wall balls change running mechanics' },
      { area: 'hip-flexors', why: 'Long stride on tired legs, especially after sleds' },
    ],
    prepDrills: ['Ankle rocks 2 × 10 / side', 'Calf raises (bent and straight knee) 2 × 12', 'A-skips 2 × 15 m', 'Leg swings 10 / side each direction'],
    prepTags: ['pre-run', 'activation', 'ankles', 'calves'],
    recoveryTags: ['post-run', 'calves', 'recovery'],
  },
  {
    id: 'skierg',
    name: 'SkiErg',
    order: 1,
    work: '1000 m',
    demands: ['Lats and triceps pull-down', 'Hip hinge', 'Core bracing', 'Overhead reach at the top of the stroke'],
    atRisk: [
      { area: 'shoulders', why: 'Repeated overhead reach under fatigue' },
      { area: 'lower-back', why: 'Rounding through the hinge instead of hips' },
      { area: 't-spine', why: 'Stiff upper back limits the reach and pulls the shoulders forward' },
    ],
    prepDrills: ['Band pull-aparts 2 × 15', 'Open books 6 / side', 'Hip hinge with dowel 2 × 10', 'Lat stretch on rack 30 s / side'],
    prepTags: ['shoulders', 't-spine', 'pre-lift'],
    recoveryTags: ['shoulders', 't-spine', 'recovery'],
  },
  {
    id: 'sled-push',
    name: 'Sled Push',
    order: 2,
    work: '4 × 12.5 m (50 m total)',
    demands: ['Quad and calf drive', 'Ankle dorsiflexion', 'Bracing through a forward lean', 'Hip extension'],
    atRisk: [
      { area: 'calves', why: 'Very high calf/Achilles load in a forward lean' },
      { area: 'achilles', why: 'Deep dorsiflexion with force' },
      { area: 'knees', why: 'Quad dominant pushing' },
      { area: 'lower-back', why: 'Losing brace when the sled stalls' },
    ],
    prepDrills: ['Knee-to-wall ankle rocks 10 / side', 'Wall-drive marches 2 × 20 s', 'Couch stretch 45 s / side', 'Dead bug 2 × 8 / side'],
    prepTags: ['ankles', 'calves', 'station-prep', 'activation'],
    recoveryTags: ['calves', 'post-run', 'recovery'],
  },
  {
    id: 'sled-pull',
    name: 'Sled Pull',
    order: 3,
    work: '4 × 12.5 m (50 m total), hand over hand',
    demands: ['Grip and upper back', 'Hip hinge and quad-dominant sit-back', 'Biceps', 'Isometric core'],
    atRisk: [
      { area: 'lower-back', why: 'Pulling with a rounded back as grip and legs fatigue' },
      { area: 'wrists', why: 'Grip and forearms take a beating' },
      { area: 'shoulders', why: 'Repeated rope pulls' },
    ],
    prepDrills: ['Cat-cow 8 reps', 'Bird dog 2 × 6 / side', 'Glute bridge 2 × 12', 'Wrist circles and forearm stretch 30 s'],
    prepTags: ['lower-back', 'station-prep', 'hips'],
    recoveryTags: ['lower-back', 'recovery'],
  },
  {
    id: 'burpee-broad-jump',
    name: 'Burpee Broad Jumps',
    order: 4,
    work: '80 m',
    demands: ['Repeated landing and jumping', 'Hip and ankle extension', 'Push-up strength', 'Hip mobility to get the feet forward'],
    atRisk: [
      { area: 'knees', why: 'Repeated landings when tired' },
      { area: 'lower-back', why: 'Sagging in the drop and jump-up' },
      { area: 'wrists', why: 'Many hand impacts' },
      { area: 'achilles', why: 'Explosive take-offs' },
    ],
    prepDrills: ['World’s greatest stretch 4 / side', 'Pogo hops 2 × 15', 'Squat to stand 8 reps', 'Inchworms 5 reps'],
    prepTags: ['hips', 'dynamic-warmup', 'activation'],
    recoveryTags: ['hips', 'recovery', 'full-body'],
  },
  {
    id: 'rowing',
    name: 'Rowing',
    order: 5,
    work: '1000 m',
    demands: ['Leg drive', 'Hip hinge', 'Deep hip flexion at the catch', 'Upper back finish'],
    atRisk: [
      { area: 'lower-back', why: 'Rounding at the catch when hamstrings are tight' },
      { area: 'hamstrings', why: 'Tight hamstrings limit the catch' },
      { area: 'hips', why: 'Deep flexion at the catch' },
    ],
    prepDrills: ['Deep squat pry 30 s', 'Hamstring floss 8 / side', 'Thoracic extension over foam roller 8', 'Band rows 2 × 15'],
    prepTags: ['hamstrings', 'hips', 'pre-lift'],
    recoveryTags: ['hamstrings', 'lower-back', 'recovery'],
  },
  {
    id: 'farmers-carry',
    name: 'Farmers Carry',
    order: 6,
    work: '200 m',
    demands: ['Grip endurance', 'Trunk stiffness', 'Upper traps', 'Fast, stable walking'],
    atRisk: [
      { area: 'wrists', why: 'Grip fatigue and forearm load' },
      { area: 'neck', why: 'Upper traps work hard and stiffen up' },
      { area: 'lower-back', why: 'Side-bending under the load' },
    ],
    prepDrills: ['Suitcase hold 20 s / side', 'Scap shrugs and rolls 10', 'Neck side-bends 5 / side', 'Wrist flexor stretch 30 s'],
    prepTags: ['shoulders', 'activation', 'station-prep'],
    recoveryTags: ['shoulders', 'recovery'],
  },
  {
    id: 'sandbag-lunges',
    name: 'Sandbag Lunges',
    order: 7,
    work: '100 m, bag on shoulders',
    demands: ['Quad and glute endurance', 'Knee flexion under load', 'Hip flexor length on the back leg', 'Balance'],
    atRisk: [
      { area: 'knees', why: 'Back knee touches the floor every rep; high quad load' },
      { area: 'hip-flexors', why: 'Stretched under load on the trailing leg' },
      { area: 'adductors', why: 'Stabilising every step' },
    ],
    prepDrills: ['Couch stretch 45 s / side', 'Split-squat iso 20 s / side', 'Spanish squat or wall sit 30 s', 'Lateral lunges 5 / side'],
    prepTags: ['knees', 'hip-flexors', 'station-prep'],
    recoveryTags: ['knees', 'hips', 'recovery'],
  },
  {
    id: 'wall-balls',
    name: 'Wall Balls',
    order: 8,
    work: '100 reps',
    demands: ['Deep squat', 'Overhead throw', 'Thoracic extension', 'Calf/quad endurance at the end of the race'],
    atRisk: [
      { area: 'shoulders', why: 'Overhead volume with fatigue' },
      { area: 'knees', why: 'Squat volume on already-cooked quads' },
      { area: 'ankles', why: 'Limited dorsiflexion pushes knees and torso forward' },
      { area: 't-spine', why: 'Stiff upper back makes the throw a lower-back movement' },
    ],
    prepDrills: ['Goblet squat pry 30 s', 'Wall slides 2 × 10', 'Thread the needle 5 / side', 'Air squats with overhead reach 10'],
    prepTags: ['shoulders', 't-spine', 'ankles', 'station-prep'],
    recoveryTags: ['shoulders', 'knees', 'recovery'],
  },
];
