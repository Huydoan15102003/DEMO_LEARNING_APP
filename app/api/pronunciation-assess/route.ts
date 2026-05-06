import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;

  if (!key || !region) {
    return NextResponse.json({ error: 'Azure Speech credentials not configured' }, { status: 500 });
  }

  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    const sentence = formData.get('sentence') as string | null;

    if (!audioFile || !sentence) {
      return NextResponse.json({ error: 'Missing audio or sentence' }, { status: 400 });
    }

    const wavBuffer = await audioFile.arrayBuffer();

    const SDK = await import('microsoft-cognitiveservices-speech-sdk');

    const speechConfig = SDK.SpeechConfig.fromSubscription(key, region);
    speechConfig.speechRecognitionLanguage = 'en-US';

    const assessmentConfig = new SDK.PronunciationAssessmentConfig(
      sentence,
      SDK.PronunciationAssessmentGradingSystem.HundredMark,
      SDK.PronunciationAssessmentGranularity.Phoneme,
      false
    );

    const pushStream = SDK.AudioInputStream.createPushStream(
      SDK.AudioStreamFormat.getWaveFormatPCM(16000, 16, 1)
    );
    pushStream.write(wavBuffer);
    pushStream.close();

    const audioConfig = SDK.AudioConfig.fromStreamInput(pushStream);
    const recognizer = new SDK.SpeechRecognizer(speechConfig, audioConfig);
    assessmentConfig.applyTo(recognizer);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await new Promise<any>((resolve, reject) => {
      recognizer.recognizeOnceAsync(resolve, reject);
    });

    recognizer.close();

    const pa = SDK.PronunciationAssessmentResult.fromResult(result);

    return NextResponse.json({
      accuracyScore: Math.round(pa.accuracyScore),
      fluencyScore: Math.round(pa.fluencyScore),
      completenessScore: Math.round(pa.completenessScore),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Assessment failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
