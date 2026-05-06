import { AssemblyAITranscript } from './types';

const BASE = 'https://api.assemblyai.com';

function headers() {
  return {
    Authorization: process.env.ASSEMBLYAI_API_KEY!,
    'Content-Type': 'application/json',
  };
}

export async function uploadAudio(buffer: Buffer): Promise<string> {
  const res = await fetch(`${BASE}/v2/upload`, {
    method: 'POST',
    headers: {
      Authorization: process.env.ASSEMBLYAI_API_KEY!,
    },
    body: buffer as unknown as BodyInit,
  });
  if (!res.ok) throw new Error(`AssemblyAI upload failed: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.upload_url as string;
}

export async function createTranscript(audioUrl: string): Promise<string> {
  const res = await fetch(`${BASE}/v2/transcript`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ audio_url: audioUrl, speaker_labels: true, speech_models: ['universal-3-pro', 'universal-2'] }),
  });
  if (!res.ok) throw new Error(`AssemblyAI transcript create failed: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.id as string;
}

export async function pollTranscript(id: string): Promise<AssemblyAITranscript> {
  const maxAttempts = 120;
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const res = await fetch(`${BASE}/v2/transcript/${id}`, {
      headers: {
        Authorization: process.env.ASSEMBLYAI_API_KEY!,
      },
    });
    if (!res.ok) throw new Error(`AssemblyAI poll failed: ${res.status}`);
    const data: AssemblyAITranscript = await res.json();
    if (data.status === 'completed') return data;
    if (data.status === 'error') throw new Error(`AssemblyAI error: ${data.error}`);
  }
  throw new Error('AssemblyAI transcription timed out after 6 minutes');
}
