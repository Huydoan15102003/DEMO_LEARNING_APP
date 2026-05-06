'use client';

import { useState } from 'react';
import { EvaluationResult, Utterance, ProcessingPhase } from '@/lib/types';
import UploadForm from '@/components/UploadForm';
import ProcessingStatus from '@/components/ProcessingStatus';
import EvaluationReport from '@/components/EvaluationReport';

export default function EvaluationPage() {
  const [phase, setPhase] = useState<ProcessingPhase>('idle');
  const [error, setError] = useState('');
  const [utterances, setUtterances] = useState<Utterance[]>([]);
  const [result, setResult] = useState<EvaluationResult | null>(null);

  async function handleFileSubmit(file: File) {
    setError('');
    setResult(null);
    setUtterances([]);

    try {
      // Build FormData before first await so 'transcribing' is the phase that renders
      // (React batches all synchronous setPhase calls before the first await)
      const formData = new FormData();
      formData.append('audio', file);
      setPhase('transcribing');

      const transcribeRes = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });
      if (!transcribeRes.ok) {
        const err = await transcribeRes.json();
        throw new Error(err.error || 'Transcription failed');
      }
      const { utterances: utts, studentText } = await transcribeRes.json();
      setUtterances(utts);

      setPhase('evaluating');
      const evalRes = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ utterances: utts, studentText }),
      });
      if (!evalRes.ok) {
        const err = await evalRes.json();
        throw new Error(err.error || 'Evaluation failed');
      }
      const evaluation: EvaluationResult = await evalRes.json();
      setResult(evaluation);
      setPhase('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setPhase('error');
    }
  }

  const isProcessing = ['uploading', 'transcribing', 'evaluating'].includes(phase);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Speaking Evaluation</h1>
        <p className="text-gray-500 text-sm mt-1">
          Upload a class recording (MP3/MP4/WAV). The AI will transcribe, label speakers, and score the student's English.
        </p>
      </div>

      {phase === 'idle' || phase === 'error' ? (
        <div className="max-w-lg">
          <UploadForm onSubmit={handleFileSubmit} disabled={isProcessing} />
          {phase === 'error' && (
            <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
              {error}
            </div>
          )}
        </div>
      ) : isProcessing ? (
        <div className="max-w-lg">
          <ProcessingStatus phase={phase} />
        </div>
      ) : null}

      {phase === 'done' && result && (
        <EvaluationReport result={result} utterances={utterances} />
      )}
    </div>
  );
}
