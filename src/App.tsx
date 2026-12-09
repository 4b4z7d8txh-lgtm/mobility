import { lazy, Suspense } from 'react';
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { cx } from './components/ui';
import { useSettings } from './hooks/useData';
import CheckInScreen from './screens/CheckIn';
import Library from './screens/Library';
import More from './screens/More';
import Onboarding from './screens/Onboarding';
import Plan from './screens/Plan';
import Player from './screens/Player';
import TodayScreen from './screens/Today';

const Progress = lazy(() => import('./screens/Progress'));
const MobilityScreen = lazy(() => import('./screens/MobilityScreen'));
const ScreenWizard = lazy(() => import('./screens/ScreenWizard'));
const Stations = lazy(() => import('./screens/Stations'));
const RaceDay = lazy(() => import('./screens/RaceDay'));
const RoutinePlayer = lazy(() => import('./screens/RoutinePlayer'));
const AddVideo = lazy(() => import('./screens/AddVideo'));
const SettingsScreen = lazy(() => import('./screens/Settings'));

const TABS = [
  { to: '/', label: 'Today', icon: '◉' },
  { to: '/checkin', label: 'Check-in', icon: '✚' },
  { to: '/plan', label: 'Plan', icon: '▤' },
  { to: '/progress', label: 'Progress', icon: '▲' },
  { to: '/more', label: 'More', icon: '☰' },
];

function TabBar() {
  const loc = useLocation();
  if (/^\/(play|routine|screen\/test|welcome)/.test(loc.pathname)) return null;
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-ink/95 backdrop-blur border-t border-line pb-safe">
      <div className="max-w-xl mx-auto grid grid-cols-5">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.to === '/'}
            className={({ isActive }) => cx('flex flex-col items-center justify-center h-16 text-[11px] gap-0.5', isActive ? 'text-accent' : 'text-muted')}
          >
            <span className="text-xl leading-none" aria-hidden>{t.icon}</span>
            {t.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function Shell() {
  const settings = useSettings();
  const loc = useLocation();
  if (!settings) return <div className="min-h-screen grid place-items-center text-muted">Loading…</div>;
  if (!settings.onboarded && loc.pathname !== '/welcome') return <Navigate to="/welcome" replace />;
  return (
    <>
      <Suspense fallback={<div className="p-8 text-center text-muted">Loading…</div>}>
        <Routes>
          <Route path="/welcome" element={<Onboarding />} />
          <Route path="/" element={<TodayScreen />} />
          <Route path="/checkin" element={<CheckInScreen />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/more" element={<More />} />
          <Route path="/play/:videoId" element={<Player />} />
          <Route path="/screen" element={<MobilityScreen />} />
          <Route path="/screen/test" element={<ScreenWizard />} />
          <Route path="/stations" element={<Stations />} />
          <Route path="/stations/:id" element={<Stations />} />
          <Route path="/race" element={<RaceDay />} />
          <Route path="/routine/:id" element={<RoutinePlayer />} />
          <Route path="/library" element={<Library />} />
          <Route path="/add" element={<AddVideo />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <TabBar />
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
