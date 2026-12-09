import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DisclaimerText } from '../components/Disclaimer';
import { EventFields, MinutesPicker, ScheduleEditor } from '../components/SettingsForms';
import { Button } from '../components/ui';
import { DEFAULT_SETTINGS } from '../data/defaults';
import { getSettings, saveSettings } from '../db/db';
import { useSettings } from '../hooks/useData';
import type { Settings } from '../types';

const STEPS = ['Safety first', 'Your race', 'Your week', 'Time'];

export default function Onboarding() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  useEffect(() => void getSettings().then(setS), []);
  const set = (p: Partial<Settings>) => setS((cur) => ({ ...cur, ...p }));
  const live = useSettings();
  const [saving, setSaving] = useState(false);

  // Navigate only once the live settings show onboarded, so the router guard doesn't bounce back here.
  useEffect(() => {
    if (saving && live?.onboarded) nav('/', { replace: true });
  }, [saving, live, nav]);

  const finish = async () => {
    await saveSettings({ ...s, onboarded: true, disclaimerAccepted: true });
    setSaving(true);
  };

  return (
    <div className="min-h-screen flex flex-col max-w-xl mx-auto px-4 pt-safe">
      <div className="pt-6 pb-4">
        <div className="flex gap-1.5 mb-5">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-accent' : 'bg-line'}`} />
          ))}
        </div>
        <div className="text-xs uppercase tracking-widest text-muted">Step {step + 1} of {STEPS.length}</div>
        <h1 className="text-3xl font-black tracking-tight mt-1">{STEPS[step]}</h1>
      </div>

      <div className="flex-1 space-y-5 pb-6">
        {step === 0 && (
          <>
            <p className="text-muted">Daily mobility for HYROX, using free follow-along videos. Before you start:</p>
            <div className="rounded-2xl border border-warn/50 bg-warn/10 p-4">
              <DisclaimerText />
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <p className="text-muted">Your plan is counted back from race day. No date yet? Leave it blank and you’ll stay in the Base phase.</p>
            <EventFields s={s} set={set} />
          </>
        )}
        {step === 2 && (
          <>
            <p className="text-muted">Pre-filled with a typical HYROX week. Tap a day to change it.</p>
            <ScheduleEditor s={s} set={set} />
          </>
        )}
        {step === 3 && (
          <>
            <MinutesPicker s={s} set={set} />
            <div className="rounded-2xl bg-card border border-line p-4 text-sm text-zinc-300 space-y-2">
              <p><b className="text-zinc-100">Tip:</b> do the 8-test mobility screen soon (More → Mobility screen). Your weakest areas then get priority in every session.</p>
              <p>Videos are placeholders until you add links: tap “Find on YouTube”, copy the link, and paste it into the video.</p>
            </div>
          </>
        )}
      </div>

      <div className="sticky bottom-0 bg-ink pt-3 pb-safe grid grid-cols-[auto_1fr] gap-3">
        <Button variant="ghost" onClick={() => setStep(step - 1)} disabled={step === 0}>Back</Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep(step + 1)}>{step === 0 ? 'I understand' : 'Next'}</Button>
        ) : (
          <Button onClick={finish}>Start training</Button>
        )}
      </div>
    </div>
  );
}
