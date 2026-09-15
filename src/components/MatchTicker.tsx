// components/MatchTicker.tsx
// Signature element: an ambient, slowly scrolling column of skill -> job
// pairings running behind the auth card. Makes the core product concept
// (matching) visible rather than illustrated with a stock hero image.
const PAIRINGS = [
  ['graphic design', 'Brand refresh — Johannesburg'],
  ['mobile apps', 'Order tracking app — Cape Town'],
  ['bookkeeping', 'Quarterly clean-up — Durban'],
  ['social media', 'Restaurant launch — Johannesburg'],
  ['UI/UX', 'Admissions flyer — Cape Town'],
  ['web development', 'Security hardening — Soweto'],
];

export default function MatchTicker() {
  const doubled = [...PAIRINGS, ...PAIRINGS];

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.14]"
      aria-hidden="true"
    >
      <div className="animate-[scroll_32s_linear_infinite] flex flex-col gap-6 py-8">
        {doubled.map(([skill, job], i) => (
          <div key={i} className="flex items-center gap-3 whitespace-nowrap px-8">
            <span className="font-mono text-sm text-teal">{skill}</span>
            <span className="text-slate">→</span>
            <span className="font-body text-sm text-bone">{job}</span>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes scroll {
          from { transform: translateY(0); }
          to { transform: translateY(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-\\[scroll_32s_linear_infinite\\] { animation: none; }
        }
      `}</style>
    </div>
  );
}