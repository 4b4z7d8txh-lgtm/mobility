import { Link } from 'react-router-dom';
import { areaLabel } from '../data/bodyAreas';
import { LIGHT_COPY, type TrafficResult } from '../logic/trafficLight';
import { formatDate } from '../logic/dates';
import { LIGHT_STYLE, LightDot, cx } from './ui';

export function TrafficBanner({ t, compact }: { t: TrafficResult; compact?: boolean }) {
  const s = LIGHT_STYLE[t.overall];
  const copy = LIGHT_COPY[t.overall];
  return (
    <div className={cx('rounded-2xl border p-4', s.bg)} role="status">
      <div className="flex items-start gap-3">
        <LightDot light={t.overall} />
        <div className="flex-1 min-w-0">
          <div className={cx('font-bold', s.text)}>{copy.title}</div>
          {!compact && <p className="text-sm text-zinc-300 mt-1">{copy.body}</p>}
          {t.areas.filter((a) => a.light !== 'green').length > 0 && (
            <ul className="mt-2 space-y-1">
              {t.areas
                .filter((a) => a.light !== 'green')
                .map((a) => (
                  <li key={a.area} className="text-sm flex items-center gap-2">
                    <LightDot light={a.light} size="sm" />
                    <span className="font-semibold">{areaLabel(a.area)}</span>
                    <span className="text-muted">{a.reasons.join(', ')}</span>
                  </li>
                ))}
            </ul>
          )}
          {t.reasons.length > 0 && <p className="text-sm text-muted mt-1">{t.reasons.join(', ')}</p>}
          {t.overall === 'red' && (
            <p className="text-sm mt-2 font-semibold text-red-200">Intense sessions for the red area are hidden. Book a physio if it doesn’t settle within a few days.</p>
          )}
        </div>
      </div>
      {t.needsCheckIn && (
        <Link to="/checkin" className="mt-3 flex items-center justify-between rounded-xl bg-card2 border border-line px-4 min-h-12 text-sm">
          <span>{t.basedOn ? `Last check-in ${formatDate(t.basedOn)}. Do today’s (10 s)` : 'Do your first 10-second check-in'}</span>
          <span className="text-accent">→</span>
        </Link>
      )}
    </div>
  );
}
