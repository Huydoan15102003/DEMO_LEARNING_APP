'use client';

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  icon?: string;
  highlight?: boolean;
}

export default function MetricCard({ label, value, unit, icon, highlight }: Props) {
  return (
    <div className={`rounded-xl p-4 flex flex-col gap-1 ${highlight ? 'bg-blue-50 border border-blue-100' : 'bg-gray-50 border border-gray-100'}`}>
      {icon && <span className="text-xl">{icon}</span>}
      <span className={`text-2xl font-bold ${highlight ? 'text-blue-700' : 'text-gray-800'}`}>
        {value}
        {unit && <span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>}
      </span>
      <span className="text-xs text-gray-500 leading-tight">{label}</span>
    </div>
  );
}
