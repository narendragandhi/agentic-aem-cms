'use client';

import { PlaygroundMode } from '@/lib/types';
import { cn } from '@/lib/utils';
import { FlaskConical, Zap } from 'lucide-react';

interface ModeToggleProps {
  mode: PlaygroundMode;
  onModeChange: (mode: PlaygroundMode) => void;
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
      <button
        onClick={() => onModeChange('sandbox')}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
          mode === 'sandbox'
            ? 'bg-white dark:bg-gray-600 shadow text-orange-600 dark:text-orange-400'
            : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
        )}
      >
        <FlaskConical className="w-4 h-4" />
        Sandbox
      </button>
      <button
        onClick={() => onModeChange('live')}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
          mode === 'live'
            ? 'bg-white dark:bg-gray-600 shadow text-green-600 dark:text-green-400'
            : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
        )}
      >
        <Zap className="w-4 h-4" />
        Live
      </button>
    </div>
  );
}
