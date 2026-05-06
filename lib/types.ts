export interface Utterance {
  speaker: 'Teacher' | 'Student';
  text: string;
  start: number;
  end: number;
}

export interface CategoryScore {
  score: number;
  feedback: string;
}

export interface GrammarError {
  type: 'Article' | 'Preposition' | 'Subj-Verb' | 'Tense' | 'Self-Fix';
  before: string;
  after: string;
  count: number;
}

export interface VocabWord {
  word: string;
  level: 'new' | 'advanced' | 'frequent' | 'basic';
}

export interface Tip {
  title: string;
  body: string;
}

export interface EvaluationResult {
  summary: string;
  overallScore: number;
  scores: {
    content: CategoryScore;
    grammar: CategoryScore;
    vocabulary: CategoryScore;
  };
  metrics: {
    speakingSpeedWPM: number;
    vocabDiversityTTR: number;
    grammarAccuracyPercent: number;
    fillerWordCount: number;
    talkTimeStudentPercent: number;
  };
  grammarErrors: GrammarError[];
  keyVocabulary: VocabWord[];
  tips: Tip[];
}

export interface PronunciationScore {
  accuracyScore: number;
  fluencyScore: number;
  completenessScore: number;
}

export type ProcessingPhase =
  | 'idle'
  | 'uploading'
  | 'transcribing'
  | 'evaluating'
  | 'done'
  | 'error';

export interface AssemblyAITranscript {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'error';
  text?: string;
  utterances?: {
    speaker: string;
    text: string;
    start: number;
    end: number;
  }[];
  error?: string;
}
