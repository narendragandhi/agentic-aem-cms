import { NextResponse } from 'next/server';
import { getOllamaClient } from '@/lib/ollama-client';

export async function GET() {
  try {
    const ollamaClient = getOllamaClient();
    const status = await ollamaClient.healthCheck();
    return NextResponse.json(status);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { connected: false, error: message },
      { status: 500 }
    );
  }
}
