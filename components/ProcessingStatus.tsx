'use client';

import { ProcessingPhase } from '@/lib/types';

const STEPS: { phase: ProcessingPhase; label: string; description: string }[] = [
  { phase: 'uploading', label: 'Uploading', description: 'Sending audio to transcription service…' },
  { phase: 'transcribing', label: 'Transcribing', description: 'Identifying speakers and converting speech to text…' },
  { phase: 'evaluating', label: 'Evaluating', description: 'AI is analyzing the student\'s speaking…' },
];

interface Props {
  phase: ProcessingPhase;
  error?: string;
}

export default function ProcessingStatus({ phase, error }: Props) {
  const currentIdx = STEPS.findIndex((s) => s.phase === phase);

  if (error) {
    return (
      <div className="rounded-2xl bg-red-50 border border-red-200 p-6 text-center space-y-2">
        <p className="font-semibold text-red-700">Something went wrong</p>
        <p className="text-sm text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gray-50 border border-gray-200 p-6 space-y-5">
      {STEPS.map((step, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        return (
          <div key={step.phase} className="flex items-start gap-4">
            <div className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
              done ? 'bg-green-500' : active ? 'bg-blue-600 animate-pulse' : 'bg-gray-200'
            }`}>
              {done ? (
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <span className={`text-xs font-bold ${active ? 'text-white' : 'text-gray-400'}`}>{i + 1}</span>
              )}
            </div>
            <div>
              <p className={`text-sm font-semibold ${active ? 'text-blue-700' : done ? 'text-green-700' : 'text-gray-400'}`}>
                {step.label}
              </p>
              {active && <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
