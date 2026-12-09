import type { Result } from './model';

const W = 640;
const H = 200;
const PAD = { top: 16, right: 8, bottom: 24, left: 8 };

// One line: cash at the end of each month. Zero is the line that matters.
export default function CashChart({
  result,
  format,
  monthLabel,
}: {
  result: Result;
  format: (v: number) => string;
  monthLabel: (n: number) => string;
}) {
  const anchor = Math.max(result.breakEvenMonth ?? 0, result.cashOutMonth ?? 0) || 24;
  const last = Math.min(result.points.length - 1, Math.max(12, anchor + 6));
  const points = result.points.slice(0, last + 1);

  const values = points.map((p) => p.cash);
  const yMin = Math.min(0, ...values);
  const yMax = Math.max(0, ...values) || 1;
  const x = (m: number) => PAD.left + (m / last) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + ((yMax - v) / (yMax - yMin || 1)) * (H - PAD.top - PAD.bottom);

  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.month).toFixed(1)},${y(p.cash).toFixed(1)}`).join(' ');
  const marker = (month: number | null, color: string) =>
    month !== null && month <= last ? (
      <circle cx={x(month)} cy={y(result.points[month].cash)} r={4} fill={color} />
    ) : null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Cash chart">
      <line x1={PAD.left} x2={W - PAD.right} y1={y(0)} y2={y(0)} stroke="#d1d5db" strokeDasharray="4 4" />
      <path d={path} fill="none" stroke="#3b82f6" strokeWidth={2} strokeLinejoin="round" />
      {marker(result.cashOutMonth, '#e11d48')}
      {marker(result.breakEvenMonth, '#059669')}
      <text x={PAD.left} y={PAD.top - 4} fontSize={11} fill="#9ca3af">
        {format(yMax)}
      </text>
      {yMin < 0 && (
        <text x={PAD.left} y={H - PAD.bottom - 4} fontSize={11} fill="#9ca3af">
          {format(yMin)}
        </text>
      )}
      {[0, Math.round(last / 2), last].map((m) => (
        <text
          key={m}
          x={x(m)}
          y={H - 6}
          fontSize={11}
          fill="#9ca3af"
          textAnchor={m === 0 ? 'start' : m === last ? 'end' : 'middle'}
        >
          {monthLabel(m)}
        </text>
      ))}
    </svg>
  );
}
