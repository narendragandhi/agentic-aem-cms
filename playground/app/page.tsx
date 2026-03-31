'use client';

import { useState } from 'react';
import { PromptEditor } from '@/components/prompt-editor';
import { AgentSelector } from '@/components/agent-selector';
import { ModeToggle } from '@/components/mode-toggle';
import { ConnectionStatus } from '@/components/connection-status';
import { ResultsViewer } from '@/components/results-viewer';
import { ExecutionTracePanel } from '@/components/execution-trace';
import { AgentType, PlaygroundMode, ContentItem, ExecutionTrace } from '@/lib/types';
import { Sparkles } from 'lucide-react';

export default function PlaygroundPage() {
  const [selectedAgent, setSelectedAgent] = useState<AgentType>('auto');
  const [mode, setMode] = useState<PlaygroundMode>('live');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<ContentItem[]>([]);
  const [trace, setTrace] = useState<ExecutionTrace | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (prompt: string, confirmText: string, dryRunDelete: boolean) => {
    setIsLoading(true);
    setError(null);
    setResults([]);
    setTrace(null);

    try {
      const response = await fetch('/api/playground/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          agent: selectedAgent,
          mode,
          confirmText,
          dryRunDelete,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResults(data.data || []);
        setTrace(data.trace);
      } else {
        setError(data.error || 'Unknown error occurred');
        setTrace(data.trace);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to execute prompt');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800 dark:text-white">
                  Agentic CMS Playground
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  AI-powered AEM content operations
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ConnectionStatus />
              <ModeToggle mode={mode} onModeChange={setMode} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Input */}
          <div className="space-y-4">
            <PromptEditor onSubmit={handleSubmit} isLoading={isLoading} />
            <AgentSelector selected={selectedAgent} onSelect={setSelectedAgent} />
            <ExecutionTracePanel trace={trace} />
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2">
            {error && (
              <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="text-red-700 dark:text-red-300 font-medium">
                  Error
                </div>
                <div className="text-red-600 dark:text-red-400 text-sm mt-1">
                  {error}
                </div>
              </div>
            )}
            <div className="h-[calc(100vh-200px)]">
              <ResultsViewer data={results} isLoading={isLoading} />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-2">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between text-xs text-gray-500">
          <div>
            Mode:{' '}
            <span
              className={
                mode === 'live' ? 'text-green-600' : 'text-orange-600'
              }
            >
              {mode === 'live' ? 'Live (AEM SDK)' : 'Sandbox (Mock Data)'}
            </span>
          </div>
          <div>
            Agent: <span className="font-medium">{selectedAgent}</span>
          </div>
          <div>Press Cmd/Ctrl + Enter to run prompt</div>
        </div>
      </footer>
    </div>
  );
}
