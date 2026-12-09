import { Link, useParams } from 'react-router-dom';
import { VideoRow } from '../components/VideoCard';
import { Card, Header, Page, SectionTitle } from '../components/ui';
import { areaLabel } from '../data/bodyAreas';
import { STATIONS, type Station } from '../data/stations';
import { useTraffic, useVideos } from '../hooks/useData';
import type { Video } from '../types';

const PREP_CONTEXT = ['pre-run', 'pre-lift', 'warm-up', 'dynamic-warmup', 'activation', 'station-prep', 'resilience'];
const RECOVERY_CONTEXT = ['recovery', 'post-run', 'post-lift', 'cool-down'];

export function stationVideos(st: Station, videos: Video[], kind: 'prep' | 'recovery'): Video[] {
  const areas = st.atRisk.map((a) => a.area);
  const ctx = kind === 'prep' ? PREP_CONTEXT : RECOVERY_CONTEXT;
  const tags = kind === 'prep' ? st.prepTags : st.recoveryTags;
  return videos
    .filter((v) => v.tags.some((t) => ctx.includes(t)) && (v.tags.some((t) => tags.includes(t)) || v.bodyAreas.some((a) => areas.includes(a))))
    .map((v) => ({ v, s: v.bodyAreas.filter((a) => areas.includes(a)).length * 2 + v.tags.filter((t) => tags.includes(t)).length }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 4)
    .map((x) => x.v);
}

function StationDetail({ st }: { st: Station }) {
  const videos = useVideos();
  const traffic = useTraffic();
  const flagged = new Set([...(traffic?.redAreas ?? []), ...(traffic?.amberAreas ?? [])]);
  const prep = stationVideos(st, videos, 'prep');
  const rec = stationVideos(st, videos, 'recovery');
  return (
    <>
      <Header title={st.name} back="/stations" />
      <Page>
        <Card>
          <div className="text-xs uppercase tracking-widest text-muted">{st.order ? `Station ${st.order}` : 'Between every station'}</div>
          <div className="text-xl font-bold">{st.work}</div>
          <SectionTitle>Main demands</SectionTitle>
          <ul className="mt-2 flex flex-wrap gap-2">
            {st.demands.map((d) => <li key={d} className="rounded-full bg-card2 border border-line px-3 py-1 text-sm">{d}</li>)}
          </ul>
        </Card>
        <SectionTitle>Body areas most at risk</SectionTitle>
        <div className="space-y-2">
          {st.atRisk.map((a) => (
            <Card key={a.area} className={flagged.has(a.area) ? 'border-warn/60' : 'py-3'}>
              <div className="font-semibold">{areaLabel(a.area)} {flagged.has(a.area) && <span className="text-amber-300 text-xs ml-1">⚠ flagged in your check-in</span>}</div>
              <div className="text-sm text-muted">{a.why}</div>
            </Card>
          ))}
        </div>
        <SectionTitle>Quick prep drills</SectionTitle>
        <Card>
          <ul className="space-y-2 text-sm">
            {st.prepDrills.map((d) => <li key={d} className="flex gap-2"><span className="text-accent">▸</span>{d}</li>)}
          </ul>
        </Card>
        <SectionTitle>Prep videos</SectionTitle>
        <div className="space-y-4">{prep.map((v) => <VideoRow key={v.id} video={v} to={`/play/${encodeURIComponent(v.id)}?slot=station`} />)}</div>
        <SectionTitle>Recovery videos</SectionTitle>
        <div className="space-y-4">{rec.map((v) => <VideoRow key={v.id} video={v} to={`/play/${encodeURIComponent(v.id)}?slot=station`} />)}</div>
      </Page>
    </>
  );
}

export default function Stations() {
  const { id } = useParams();
  const st = STATIONS.find((s) => s.id === id);
  if (st) return <StationDetail st={st} />;
  return (
    <>
      <Header title="HYROX stations" back="/more" />
      <Page>
        <p className="text-sm text-muted">What each station demands, where it tends to hurt, and how to prepare and recover.</p>
        <div className="space-y-2">
          {STATIONS.map((s) => (
            <Link key={s.id} to={`/stations/${s.id}`} className="flex items-center gap-3 rounded-2xl bg-card border border-line px-4 min-h-16 active:bg-card2">
              <span className="w-9 h-9 rounded-full bg-card2 grid place-items-center font-black text-accent">{s.order || '🏃'}</span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{s.name}</div>
                <div className="text-xs text-muted truncate">{s.atRisk.map((a) => areaLabel(a.area)).join(' · ')}</div>
              </div>
              <span className="text-muted">›</span>
            </Link>
          ))}
        </div>
      </Page>
    </>
  );
}
