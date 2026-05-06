'use client';

import { Utterance } from '@/lib/types';

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

interface Props {
  utterances: Utterance[];
}

export default function TranscriptViewer({ utterances }: Props) {
  return (
    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
      {utterances.map((u, i) => (
        <div key={i} className={`flex gap-3 ${u.speaker === 'Teacher' ? 'flex-row' : 'flex-row'}`}>
          <div className="flex-shrink-0 pt-0.5">
            <span
              className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                u.speaker === 'Teacher'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {u.speaker}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p
              className={`text-sm leading-relaxed ${
                u.speaker === 'Teacher' ? 'text-blue-700 font-medium' : 'text-green-700'
              }`}
            >
              {u.text}
            </p>
            <span className="text-xs text-gray-400">
              {formatTime(u.start)} – {formatTime(u.end)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
