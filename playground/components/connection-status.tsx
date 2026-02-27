'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Database, Brain, RefreshCw } from 'lucide-react';

interface ConnectionStatusProps {
  className?: string;
}

interface StatusState {
  aem: { connected: boolean; url?: string; error?: string };
  ollama: { connected: boolean; model?: string; error?: string };
}

export function ConnectionStatus({ className }: ConnectionStatusProps) {
  const [status, setStatus] = useState<StatusState>({
    aem: { connected: false },
    ollama: { connected: false },
  });
  const [isChecking, setIsChecking] = useState(false);

  const checkStatus = async () => {
    setIsChecking(true);
    try {
      const [aemRes, ollamaRes] = await Promise.all([
        fetch('/api/aem/health').then((r) => r.json()),
        fetch('/api/ollama/health').then((r) => r.json()),
      ]);
      setStatus({ aem: aemRes, ollama: ollamaRes });
    } catch (error) {
      console.error('Status check failed:', error);
    }
    setIsChecking(false);
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div className="flex items-center gap-2">
        <Database className="w-4 h-4 text-gray-500" />
        <span className="text-sm text-gray-600 dark:text-gray-300">AEM:</span>
        <span
          className={cn(
            'flex items-center gap-1 text-sm font-medium',
            status.aem.connected
              ? 'text-green-600 dark:text-green-400'
              : 'text-red-600 dark:text-red-400'
          )}
        >
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              status.aem.connected ? 'bg-green-500' : 'bg-red-500'
            )}
          />
          {status.aem.connected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Brain className="w-4 h-4 text-gray-500" />
        <span className="text-sm text-gray-600 dark:text-gray-300">Ollama:</span>
        <span
          className={cn(
            'flex items-center gap-1 text-sm font-medium',
            status.ollama.connected
              ? 'text-green-600 dark:text-green-400'
              : 'text-yellow-600 dark:text-yellow-400'
          )}
        >
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              status.ollama.connected ? 'bg-green-500' : 'bg-yellow-500'
            )}
          />
          {status.ollama.connected
            ? status.ollama.model
            : 'Offline (using fallback)'}
        </span>
      </div>

      <button
        onClick={checkStatus}
        disabled={isChecking}
        className="p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        title="Refresh status"
      >
        <RefreshCw className={cn('w-4 h-4', isChecking && 'animate-spin')} />
      </button>
    </div>
  );
}
