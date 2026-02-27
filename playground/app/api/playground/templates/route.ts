import { NextResponse } from 'next/server';
import { PROMPT_TEMPLATES } from '@/lib/types';

export async function GET() {
  return NextResponse.json({ templates: PROMPT_TEMPLATES });
}
