'use client';

interface Props {
  label: string;
  score: number;
  maxScore?: number;
  feedback?: string;
  accentColor?: string;
}

export default function ScoreBar({ label, score, maxScore = 10, feedback, accentColor = 'bg-blue-500' }: Props) {
  const pct = (score / maxScore) * 100;
  const barColor = score >= 8 ? 'bg-green-500' : score >= 6 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-700 capitalize">{label}</span>
        <span className="text-sm font-bold text-gray-800">
          {score}<span className="text-gray-400 font-normal">/{maxScore}</span>
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {feedback && <p className="text-xs text-gray-500 leading-relaxed">{feedback}</p>}
    </div>
  );
}
