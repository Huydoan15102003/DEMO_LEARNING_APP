import { NextRequest, NextResponse } from 'next/server';
import { uploadAudio, createTranscript, pollTranscript } from '@/lib/assemblyai';
import { Utterance } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('audio') as File | null;
    if (!file) return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());

    const uploadUrl = await uploadAudio(buffer);
    const transcriptId = await createTranscript(uploadUrl);
    const transcript = await pollTranscript(transcriptId);

    if (!transcript.utterances || transcript.utterances.length === 0) {
      return NextResponse.json({ error: 'No utterances found in transcript' }, { status: 422 });
    }

    const utterances: Utterance[] = transcript.utterances.map((u) => ({
      speaker: u.speaker === 'A' ? 'Teacher' : 'Student',
      text: u.text,
      start: u.start,
      end: u.end,
    }));

    const studentText = utterances
      .filter((u) => u.speaker === 'Student')
      .map((u) => u.text)
      .join(' ');

    return NextResponse.json({ utterances, studentText });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Transcription failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
