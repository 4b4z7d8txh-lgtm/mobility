export const DISCLAIMER_POINTS = [
  'This app gives general mobility and injury-prevention guidance only. It is not medical advice, diagnosis or treatment.',
  'If you have pain, an injury or a medical condition, see a qualified physiotherapist or doctor before following any routine.',
  'Stop any exercise that causes sharp pain, numbness, pins and needles, dizziness or chest pain.',
  'Red-flag check-ins always override the plan. When the app says rest and see a physio, please do.',
  'Videos belong to their creators and are played from YouTube. The app does not endorse or check every video.',
];

export function DisclaimerText() {
  return (
    <ul className="space-y-3 text-[15px] leading-relaxed text-zinc-200">
      {DISCLAIMER_POINTS.map((p) => (
        <li key={p} className="flex gap-3">
          <span className="text-accent mt-0.5">●</span>
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}
