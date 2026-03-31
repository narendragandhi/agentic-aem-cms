import { NextResponse } from 'next/server';
import { getOrchestrator } from '@/lib/orchestrator';
import type { AgentType, PlaygroundMode } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const agent = (body?.agent ?? 'auto') as AgentType;
    const mode = (body?.mode ?? 'live') as PlaygroundMode;
    const confirmText = typeof body?.confirmText === 'string' ? body.confirmText : undefined;
    const dryRunDelete = body?.dryRunDelete === true;

    if (!prompt) {
      return NextResponse.json({ success: false, error: 'Prompt is required.' }, { status: 400 });
    }

    const orchestrator = getOrchestrator();
    const result = await orchestrator.execute(prompt, agent, mode, { confirmText, dryRunDelete });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
