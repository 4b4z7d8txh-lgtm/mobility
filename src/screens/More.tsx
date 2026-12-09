import { Link } from 'react-router-dom';
import { Header, Page } from '../components/ui';

const ITEMS = [
  { to: '/race', icon: '🏁', title: 'Race-day mode', sub: 'Morning routine, warm-up, waiting, cool-down, recovery week' },
  { to: '/stations', icon: '🔥', title: 'HYROX stations', sub: 'Demands, at-risk areas, prep and recovery' },
  { to: '/screen', icon: '📐', title: 'Mobility screen', sub: '8 self-tests every 4 weeks' },
  { to: '/library', icon: '🎬', title: 'Video library', sub: 'Browse, add links, swap tags' },
  { to: '/add', icon: '➕', title: 'Add video', sub: 'Paste a YouTube link and tag it' },
  { to: '/settings', icon: '⚙️', title: 'Settings & backup', sub: 'Race date, week, export/import' },
];

export default function More() {
  return (
    <>
      <Header title="More" />
      <Page>
        <div className="space-y-2">
          {ITEMS.map((i) => (
            <Link key={i.to} to={i.to} className="flex items-center gap-4 rounded-2xl bg-card border border-line px-4 min-h-18 py-3 active:bg-card2">
              <span className="text-2xl" aria-hidden>{i.icon}</span>
              <div className="flex-1">
                <div className="font-semibold">{i.title}</div>
                <div className="text-xs text-muted">{i.sub}</div>
              </div>
              <span className="text-muted">›</span>
            </Link>
          ))}
        </div>
        <p className="text-xs text-muted text-center pt-4">General guidance only, not medical advice. Videos are played from YouTube and credited to their creators.</p>
      </Page>
    </>
  );
}
