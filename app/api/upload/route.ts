import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  const jsonResponse = await handleUpload({
    body,
    request,
    onBeforeGenerateToken: async () => {
      return {
        allowedContentTypes: ['audio/*', 'video/mp4', 'audio/x-m4a', 'audio/mp4'],
        maximumSizeInBytes: 500 * 1024 * 1024, // 500 MB
        addRandomSuffix: true,
      };
    },
    onUploadCompleted: async () => {
      // no-op for this POC
    },
  });

  return NextResponse.json(jsonResponse);
}
