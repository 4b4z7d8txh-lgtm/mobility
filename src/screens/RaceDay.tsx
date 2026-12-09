import { Link } from 'react-router-dom';
import { Card, Header, Page, SectionTitle } from '../components/ui';
import { RACE_ROUTINES, RECOVERY_WEEK } from '../data/raceDay';
import { useSettings } from '../hooks/useData';
import { addDays, formatDate } from '../logic/dates';

export default function RaceDay() {
  const settings = useSettings();
  const ev = settings?.eventDate;
  return (
    <>
      <Header title="Race-day mode" back />
      <Page>
        <p className="text-sm text-muted">Timed routines you can follow without a video. Practise the warm-up once in race week, so nothing is new on the day.</p>
        <div className="space-y-3">
          {RACE_ROUTINES.map((r, i) => {
            const mins = Math.round(r.steps.reduce((a, s) => a + s.seconds, 0) / 60);
            return (
              <Link key={r.id} to={`/routine/${r.id}`} className="block">
                <Card className="active:bg-card2">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-accent text-ink grid place-items-center font-black">{i + 1}</span>
                    <div className="flex-1">
                      <div className="font-bold">{r.title}</div>
                      <div className="text-xs text-muted">{r.when}</div>
                    </div>
                    <div className="text-right tabular"><b>{mins}</b><span className="text-xs text-muted"> min</span></div>
                  </div>
                  <p className="text-sm text-zinc-300 mt-2">{r.summary}</p>
                </Card>
              </Link>
            );
          })}
        </div>

        <SectionTitle>7-day post-race recovery</SectionTitle>
        <div className="space-y-2">
          {RECOVERY_WEEK.map((d) => (
            <Card key={d.day} className="py-3">
              <div className="flex justify-between">
                <div className="font-semibold">Day {d.day}: {d.title}</div>
                <div className="text-xs text-muted">{ev ? formatDate(addDays(ev, d.day), { weekday: 'short', day: 'numeric', month: 'short' }) : ''}</div>
              </div>
              <ul className="mt-1 text-sm text-zinc-300 list-disc pl-5 space-y-0.5">
                {d.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </Card>
          ))}
        </div>
        <p className="text-xs text-muted">During recovery the Today screen switches to gentle recovery sessions automatically. Anything sharp, swollen or still painful after a week: see a physio.</p>
      </Page>
    </>
  );
}
