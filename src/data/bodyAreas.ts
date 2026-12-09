import type { BodyArea } from '../types';

export const BODY_AREAS: { key: BodyArea; label: string }[] = [
  { key: 'neck', label: 'Neck' },
  { key: 'shoulders', label: 'Shoulders' },
  { key: 't-spine', label: 'Upper back / T-spine' },
  { key: 'lower-back', label: 'Lower back' },
  { key: 'hips', label: 'Hips & glutes' },
  { key: 'hip-flexors', label: 'Hip flexors' },
  { key: 'adductors', label: 'Groin / adductors' },
  { key: 'quads', label: 'Quads' },
  { key: 'hamstrings', label: 'Hamstrings' },
  { key: 'knees', label: 'Knees' },
  { key: 'calves', label: 'Calves' },
  { key: 'achilles', label: 'Achilles' },
  { key: 'ankles', label: 'Ankles & feet' },
  { key: 'wrists', label: 'Wrists & elbows' },
];

export const areaLabel = (a: BodyArea | string) =>
  BODY_AREAS.find((b) => b.key === a)?.label ?? a;
