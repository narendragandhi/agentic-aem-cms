import { NextResponse } from 'next/server';
import { getAemClient } from '@/lib/aem-client';

export async function GET() {
  try {
    const aemClient = getAemClient();
    const status = await aemClient.healthCheck();
    return NextResponse.json(status);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { connected: false, error: message },
      { status: 500 }
    );
  }
}
