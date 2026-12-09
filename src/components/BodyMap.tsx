import { useState } from 'react';
import { areaLabel } from '../data/bodyAreas';
import type { BodyArea } from '../types';
import { Segmented } from './ui';

type Shape =
  | { t: 'rect'; x: number; y: number; w: number; h: number; r?: number }
  | { t: 'ellipse'; cx: number; cy: number; rx: number; ry: number };

interface Zone {
  area: BodyArea;
  shapes: Shape[];
}

const mirror = (s: Shape): Shape =>
  s.t === 'rect' ? { ...s, x: 200 - s.x - s.w } : { ...s, cx: 200 - s.cx };
const pair = (s: Shape): Shape[] => [s, mirror(s)];

/** Static silhouette parts (not tappable). */
const BASE_FRONT: Shape[] = [
  { t: 'ellipse', cx: 100, cy: 30, rx: 19, ry: 22 },
  { t: 'rect', x: 72, y: 64, w: 56, h: 74, r: 14 },
  { t: 'rect', x: 74, y: 134, w: 52, h: 46, r: 14 },
  ...pair({ t: 'rect', x: 48, y: 82, w: 15, h: 62, r: 7 }),
  ...pair({ t: 'rect', x: 44, y: 142, w: 13, h: 54, r: 6 }),
  ...pair({ t: 'rect', x: 74, y: 276, w: 17, h: 76, r: 8 }),
];
const BASE_BACK = BASE_FRONT;

const FRONT: Zone[] = [
  { area: 'neck', shapes: [{ t: 'rect', x: 89, y: 50, w: 22, h: 14, r: 4 }] },
  { area: 'shoulders', shapes: pair({ t: 'ellipse', cx: 62, cy: 76, rx: 15, ry: 13 }) },
  { area: 'hip-flexors', shapes: pair({ t: 'rect', x: 76, y: 156, w: 22, h: 24, r: 8 }) },
  { area: 'adductors', shapes: [{ t: 'rect', x: 93, y: 184, w: 14, h: 46, r: 6 }] },
  { area: 'quads', shapes: pair({ t: 'rect', x: 72, y: 184, w: 20, h: 70, r: 9 }) },
  { area: 'knees', shapes: pair({ t: 'ellipse', cx: 82, cy: 266, rx: 11, ry: 11 }) },
  { area: 'wrists', shapes: pair({ t: 'ellipse', cx: 50, cy: 204, rx: 8, ry: 8 }) },
  { area: 'ankles', shapes: pair({ t: 'ellipse', cx: 82, cy: 364, rx: 13, ry: 9 }) },
];

const BACK: Zone[] = [
  { area: 'neck', shapes: [{ t: 'rect', x: 89, y: 50, w: 22, h: 14, r: 4 }] },
  { area: 'shoulders', shapes: pair({ t: 'ellipse', cx: 62, cy: 76, rx: 15, ry: 13 }) },
  { area: 't-spine', shapes: [{ t: 'rect', x: 80, y: 66, w: 40, h: 46, r: 8 }] },
  { area: 'lower-back', shapes: [{ t: 'rect', x: 80, y: 114, w: 40, h: 28, r: 8 }] },
  { area: 'hips', shapes: pair({ t: 'rect', x: 73, y: 144, w: 26, h: 36, r: 12 }) },
  { area: 'hamstrings', shapes: pair({ t: 'rect', x: 72, y: 184, w: 20, h: 70, r: 9 }) },
  { area: 'knees', shapes: pair({ t: 'ellipse', cx: 82, cy: 264, rx: 10, ry: 9 }) },
  { area: 'calves', shapes: pair({ t: 'ellipse', cx: 82, cy: 304, rx: 11, ry: 26 }) },
  { area: 'achilles', shapes: pair({ t: 'rect', x: 78, y: 334, w: 9, h: 20, r: 4 }) },
  { area: 'ankles', shapes: pair({ t: 'ellipse', cx: 82, cy: 364, rx: 13, ry: 9 }) },
  { area: 'wrists', shapes: pair({ t: 'ellipse', cx: 50, cy: 204, rx: 8, ry: 8 }) },
];

const draw = (s: Shape, props: React.SVGProps<SVGElement>, key: string | number) =>
  s.t === 'rect' ? (
    <rect key={key} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 4} {...(props as React.SVGProps<SVGRectElement>)} />
  ) : (
    <ellipse key={key} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...(props as React.SVGProps<SVGEllipseElement>)} />
  );

export const severityFill = (n: number | undefined) =>
  n === undefined ? '#323844' : n >= 6 ? '#ef4444' : n >= 3 ? '#f59e0b' : n >= 1 ? '#d4ff3a' : '#323844';

export function BodyMap({ values, onSelect }: { values: Partial<Record<BodyArea, number>>; onSelect: (a: BodyArea) => void }) {
  const [view, setView] = useState<'Front' | 'Back'>('Front');
  const zones = view === 'Front' ? FRONT : BACK;
  const base = view === 'Front' ? BASE_FRONT : BASE_BACK;
  return (
    <div className="space-y-3">
      <Segmented options={['Front', 'Back'] as const} value={view} onChange={setView} />
      <svg viewBox="20 0 160 380" className="w-full max-h-[52vh] mx-auto block touch-manipulation" role="group" aria-label={`Body map, ${view.toLowerCase()} view`}>
        {base.map((s, i) => draw(s, { fill: '#1d2129', stroke: '#2a2f37', strokeWidth: 1 }, `b${i}`))}
        {zones.map((z) => {
          const sev = values[z.area];
          return (
            <g
              key={z.area}
              role="button"
              tabIndex={0}
              aria-label={`${areaLabel(z.area)}${sev !== undefined ? `, severity ${sev}` : ''}`}
              onClick={() => onSelect(z.area)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(z.area)}
              className="cursor-pointer outline-none"
            >
              {z.shapes.map((s, i) =>
                draw(s, { fill: severityFill(sev), stroke: '#0b0d10', strokeWidth: 2, opacity: sev !== undefined ? 0.95 : 0.85 }, i),
              )}
              {/* Larger invisible hit areas for fingers */}
              {z.shapes.map((s, i) =>
                draw(
                  s.t === 'rect' ? { ...s, x: s.x - 4, y: s.y - 4, w: s.w + 8, h: s.h + 8 } : { ...s, rx: s.rx + 5, ry: s.ry + 5 },
                  { fill: 'transparent' },
                  `h${i}`,
                ),
              )}
            </g>
          );
        })}
        <text x="100" y="378" textAnchor="middle" fontSize="9" fill="#9aa3ad">{view === 'Front' ? 'Front (facing you)' : 'Back'}</text>
      </svg>
    </div>
  );
}
