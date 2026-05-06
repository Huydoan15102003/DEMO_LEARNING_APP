'use client';

import { EvaluationResult, Utterance, GrammarError, VocabWord } from '@/lib/types';
import CircularScore from './CircularScore';
import ScoreBar from './ScoreBar';
import MetricCard from './MetricCard';
import TranscriptViewer from './TranscriptViewer';

const GRAMMAR_BADGE: Record<string, string> = {
  Article: 'bg-pink-100 text-pink-800',
  Preposition: 'bg-orange-100 text-orange-800',
  'Subj-Verb': 'bg-purple-100 text-purple-800',
  Tense: 'bg-yellow-100 text-yellow-800',
  'Self-Fix': 'bg-green-100 text-green-800',
};

const VOCAB_BADGE: Record<string, string> = {
  new: 'bg-green-100 text-green-800',
  advanced: 'bg-purple-100 text-purple-800',
  frequent: 'bg-blue-100 text-blue-800',
  basic: 'bg-gray-100 text-gray-700',
};

function SectionHeader({ title, color }: { title: string; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className={`w-1 h-5 rounded-full ${color}`} />
      <h3 className="font-bold text-gray-800">{title}</h3>
    </div>
  );
}

interface Props {
  result: EvaluationResult;
  utterances: Utterance[];
}

export default function EvaluationReport({ result, utterances }: Props) {
  const { summary, overallScore, scores, metrics, grammarErrors, keyVocabulary, tips } = result;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 text-white p-8">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="flex-shrink-0">
            <CircularScore score={overallScore} size={140} strokeWidth={12} label="/ 100" />
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-1">SPEAK GROW REPORT</h2>
            <p className="text-blue-100 text-sm leading-relaxed max-w-md">{summary}</p>
          </div>
        </div>
      </div>

      {/* Category Scores */}
      <div className="rounded-2xl bg-white border border-gray-200 p-6">
        <SectionHeader title="Category Scores" color="bg-blue-500" />
        <div className="space-y-5">
          <ScoreBar label="Content" score={scores.content.score} feedback={scores.content.feedback} />
          <ScoreBar label="Grammar" score={scores.grammar.score} feedback={scores.grammar.feedback} />
          <ScoreBar label="Vocabulary" score={scores.vocabulary.score} feedback={scores.vocabulary.feedback} />
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="rounded-2xl bg-white border border-gray-200 p-6">
        <SectionHeader title="Performance Metrics" color="bg-indigo-500" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <MetricCard label="Speaking Speed" value={metrics.speakingSpeedWPM} unit="WPM" icon="🗣️" />
          <MetricCard label="Vocab Diversity" value={(metrics.vocabDiversityTTR * 100).toFixed(0)} unit="%" icon="📚" />
          <MetricCard label="Grammar Accuracy" value={metrics.grammarAccuracyPercent} unit="%" icon="✅" highlight />
          <MetricCard label="Filler Words" value={metrics.fillerWordCount} icon="💬" />
          <div className="col-span-2 sm:col-span-2 rounded-xl p-4 bg-gray-50 border border-gray-100">
            <p className="text-xs text-gray-500 mb-2">Talk Time</p>
            <div className="h-4 bg-gray-200 rounded-full overflow-hidden flex">
              <div
                className="bg-blue-600 h-full flex items-center justify-center text-[10px] text-white font-bold"
                style={{ width: `${metrics.talkTimeStudentPercent}%` }}
              >
                {metrics.talkTimeStudentPercent > 15 ? `${metrics.talkTimeStudentPercent}%` : ''}
              </div>
              <div
                className="bg-orange-400 h-full flex items-center justify-center text-[10px] text-white font-bold"
                style={{ width: `${100 - metrics.talkTimeStudentPercent}%` }}
              >
                {100 - metrics.talkTimeStudentPercent > 15 ? `${100 - metrics.talkTimeStudentPercent}%` : ''}
              </div>
            </div>
            <div className="flex gap-4 mt-2">
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" /> Student
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <span className="w-2 h-2 rounded-full bg-orange-400 inline-block" /> Teacher
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grammar Analysis */}
      {grammarErrors.length > 0 && (
        <div className="rounded-2xl bg-white border border-gray-200 p-6">
          <SectionHeader title="Grammar Analysis" color="bg-pink-500" />
          <div className="space-y-3">
            {grammarErrors.map((err, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
                <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${GRAMMAR_BADGE[err.type] ?? 'bg-gray-100 text-gray-700'}`}>
                  {err.type} ×{err.count}
                </span>
                <div className="text-sm text-gray-600 min-w-0">
                  <span className="line-through text-red-400 mr-2">{err.before}</span>
                  <span className="text-green-600 font-medium">→ {err.after}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Vocabulary */}
      {keyVocabulary.length > 0 && (
        <div className="rounded-2xl bg-white border border-gray-200 p-6">
          <SectionHeader title="Key Vocabulary" color="bg-emerald-500" />
          <div className="flex flex-wrap gap-2">
            {keyVocabulary.map((v, i) => (
              <span key={i} className={`px-3 py-1 rounded-full text-sm font-medium ${VOCAB_BADGE[v.level] ?? 'bg-gray-100 text-gray-700'}`}>
                {v.word}
                <span className="ml-1 opacity-60 text-xs capitalize">{v.level}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Improvement Tips */}
      {tips.length > 0 && (
        <div className="rounded-2xl bg-white border border-gray-200 p-6">
          <SectionHeader title="Improvement Tips" color="bg-amber-500" />
          <div className="space-y-3">
            {tips.map((tip, i) => (
              <div key={i} className="flex gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100">
                <span className="w-6 h-6 rounded-full bg-amber-400 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-amber-900">{tip.title}</p>
                  <p className="text-xs text-amber-700 mt-1 leading-relaxed">{tip.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Transcript */}
      <div className="rounded-2xl bg-white border border-gray-200 p-6">
        <SectionHeader title="Full Transcript" color="bg-slate-400" />
        <TranscriptViewer utterances={utterances} />
      </div>
    </div>
  );
}
