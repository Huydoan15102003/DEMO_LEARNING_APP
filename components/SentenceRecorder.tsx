'use client';

import { useState, useRef, useCallback } from 'react';
import { PronunciationScore } from '@/lib/types';
import { decodeAudioBlob, resample, encodeWAV } from '@/lib/audioUtils';

type RecordState = 'idle' | 'recording' | 'assessing' | 'done' | 'error';

interface Props {
  sentence: string;
  index: number;
}

export default function SentenceRecorder({ sentence, index }: Props) {
  const [state, setState] = useState<RecordState>('idle');
  const [score, setScore] = useState<PronunciationScore | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.start(100);
      mediaRecorderRef.current = recorder;
      setState('recording');
    } catch {
      setErrorMsg('Microphone access denied');
      setState('error');
    }
  }, []);

  const stopAndAssess = useCallback(async () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    setState('assessing');

    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      recorder.stop();
      recorder.stream.getTracks().forEach((t) => t.stop());
    });

    try {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
      const { samples, sampleRate } = await decodeAudioBlob(blob);
      const resampled = resample(samples, sampleRate, 16000);
      const wavBuffer = encodeWAV(resampled, 16000);

      const wavBlob = new Blob([wavBuffer], { type: 'audio/wav' });
      const formData = new FormData();
      formData.append('audio', wavBlob, 'recording.wav');
      formData.append('sentence', sentence);

      const res = await fetch('/api/pronunciation-assess', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Assessment failed');
      }

      const data: PronunciationScore = await res.json();
      setScore(data);
      setState('done');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Assessment failed');
      setState('error');
    }
  }, [sentence]);

  const reset = () => {
    setScore(null);
    setErrorMsg('');
    setState('idle');
  };

  const scoreColor = (s: number) => s >= 80 ? 'text-green-600' : s >= 60 ? 'text-yellow-600' : 'text-red-500';

  return (
    <div className="rounded-2xl bg-slate-800/60 border border-slate-700 p-5 space-y-4">
      <div className="flex items-start gap-3">
        <span className="w-7 h-7 rounded-full bg-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center flex-shrink-0">
          {index + 1}
        </span>
        <p className="text-white text-sm leading-relaxed font-medium">{sentence}</p>
      </div>

      {state === 'idle' && (
        <button
          onClick={startRecording}
          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
          Start Recording
        </button>
      )}

      {state === 'recording' && (
        <button
          onClick={stopAndAssess}
          className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 animate-pulse"
        >
          <span className="w-2 h-2 rounded-full bg-white" />
          Stop &amp; Assess
        </button>
      )}

      {state === 'assessing' && (
        <div className="text-center py-2 text-slate-400 text-sm">
          <span className="inline-block animate-spin mr-2">⏳</span>
          Analyzing pronunciation…
        </div>
      )}

      {state === 'error' && (
        <div className="space-y-2">
          <p className="text-red-400 text-xs text-center">{errorMsg}</p>
          <button onClick={reset} className="w-full py-2 rounded-xl bg-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-600 transition-colors">
            Try Again
          </button>
        </div>
      )}

      {state === 'done' && score && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Accuracy', val: score.accuracyScore },
              { label: 'Fluency', val: score.fluencyScore },
              { label: 'Complete', val: score.completenessScore },
            ].map(({ label, val }) => (
              <div key={label} className="rounded-xl bg-slate-700/60 p-3 text-center">
                <p className={`text-2xl font-extrabold ${scoreColor(val)}`}>{val}</p>
                <p className="text-xs text-slate-400 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
          <button onClick={reset} className="w-full py-2 rounded-xl bg-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-600 transition-colors">
            Record Again
          </button>
        </div>
      )}
    </div>
  );
}
