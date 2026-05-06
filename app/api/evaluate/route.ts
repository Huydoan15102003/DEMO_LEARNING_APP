import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { Utterance } from '@/lib/types';

export const runtime = 'nodejs';

const client = new OpenAI();

function extractJSON(text: string): string {
  const fenced = text.match(/```json\s*([\s\S]*?)\s*```/);
  if (fenced) return fenced[1].trim();
  const jsonStart = text.indexOf('{');
  const jsonEnd = text.lastIndexOf('}');
  if (jsonStart !== -1 && jsonEnd !== -1) return text.slice(jsonStart, jsonEnd + 1);
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const { utterances, studentText } = (await req.json()) as {
      utterances: Utterance[];
      studentText: string;
    };

    if (!studentText?.trim()) {
      return NextResponse.json({ error: 'No student speech found' }, { status: 400 });
    }

    const transcriptFormatted = utterances
      .map((u) => `[${u.speaker}]: ${u.text}`)
      .join('\n');

    const prompt = `You are an expert English language teacher evaluating a student's speaking performance in a class recording.

FULL TRANSCRIPT:
${transcriptFormatted}

STUDENT SPEECH ONLY:
${studentText}

Analyze the student's English speaking and return ONLY a JSON object with this exact structure (no extra text):

{
  "summary": "2-3 sentence overall assessment of the student's speaking performance",
  "overallScore": <0-100 integer>,
  "scores": {
    "content": { "score": <0-10>, "feedback": "<2-3 sentences about content relevance and depth>" },
    "grammar": { "score": <0-10>, "feedback": "<2-3 sentences about grammatical accuracy>" },
    "vocabulary": { "score": <0-10>, "feedback": "<2-3 sentences about vocabulary range and appropriateness>" }
  },
  "metrics": {
    "speakingSpeedWPM": <estimated words per minute as integer>,
    "vocabDiversityTTR": <type-token ratio 0.0-1.0>,
    "grammarAccuracyPercent": <0-100 integer>,
    "fillerWordCount": <count of um, uh, like, you know, etc.>,
    "talkTimeStudentPercent": <student's share of total talk time 0-100>
  },
  "grammarErrors": [
    { "type": "Article|Preposition|Subj-Verb|Tense|Self-Fix", "before": "<incorrect phrase>", "after": "<corrected phrase>", "count": <occurrences> }
  ],
  "keyVocabulary": [
    { "word": "<word>", "level": "new|advanced|frequent|basic" }
  ],
  "tips": [
    { "title": "<short tip title>", "body": "<2-3 sentences of actionable advice>" }
  ]
}

Identify at least 3 grammar error types, 5-8 vocabulary words, and 3 improvement tips.`;

    const runner = client.chat.completions.stream({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
    });

    const finalContent = await runner.finalContent();

    if (!finalContent) {
      return NextResponse.json({ error: 'No response from OpenAI' }, { status: 500 });
    }

    const jsonStr = extractJSON(finalContent);
    const result = JSON.parse(jsonStr);

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Evaluation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
