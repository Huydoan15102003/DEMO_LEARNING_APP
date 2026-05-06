'use client';

import { PRACTICE_SENTENCES } from '@/lib/sentences';
import SentenceRecorder from '@/components/SentenceRecorder';

export default function PronunciationPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pronunciation Practice</h1>
        <p className="text-gray-500 text-sm mt-1">
          Read each sentence aloud. Azure Speech will score your accuracy, fluency, and completeness.
        </p>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-5 rounded-full bg-blue-400" />
          <h2 className="font-bold text-white">Practice Sentences</h2>
        </div>
        <div className="space-y-4">
          {PRACTICE_SENTENCES.map((sentence, i) => (
            <SentenceRecorder key={i} sentence={sentence} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
