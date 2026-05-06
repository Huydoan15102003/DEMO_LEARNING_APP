'use client';

interface Props {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export default function CircularScore({ score, size = 120, strokeWidth = 10, label }: Props) {
  const r = size / 2 - strokeWidth;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - score / 100);
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)', position: 'absolute', top: 0, left: 0 }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div className="flex flex-col items-center justify-center z-10">
        <span className="font-bold" style={{ color, fontSize: size * 0.28 }}>
          {score}
        </span>
        {label && <span className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>{label}</span>}
      </div>
    </div>
  );
}
