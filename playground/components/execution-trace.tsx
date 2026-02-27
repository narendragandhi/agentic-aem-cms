'use client';

import { ExecutionTrace } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  CheckCircle,
  Circle,
  XCircle,
  Loader2,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

interface ExecutionTraceProps {
  trace: ExecutionTrace | null;
}

export function ExecutionTracePanel({ trace }: ExecutionTraceProps) {
  const [expanded, setExpanded] = useState(true);
  const [showIntent, setShowIntent] = useState(false);

  if (!trace) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
          Execution Trace
        </h2>
        <div className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
          Run a prompt to see the execution trace
        </div>
      </div>
    );
  }

  const totalDuration = trace.endTime
    ? new Date(trace.endTime).getTime() - new Date(trace.startTime).getTime()
    : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
          Execution Trace
        </h2>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'text-xs px-2 py-0.5 rounded-full font-medium',
              trace.status === 'completed' &&
                'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
              trace.status === 'running' &&
                'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
              trace.status === 'failed' &&
                'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
            )}
          >
            {trace.status}
          </span>
          {totalDuration > 0 && (
            <span className="text-xs text-gray-500">{totalDuration}ms</span>
          )}
        </div>
      </div>

      {/* Intent */}
      <button
        onClick={() => setShowIntent(!showIntent)}
        className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300 mb-3 hover:text-gray-800 dark:hover:text-white"
      >
        {showIntent ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
        Parsed Intent
        <span className="text-xs text-gray-400">
          (confidence: {Math.round(trace.intent.confidence * 100)}%)
        </span>
      </button>

      {showIntent && (
        <pre className="text-xs font-mono bg-gray-100 dark:bg-gray-700 p-3 rounded-lg mb-4 overflow-auto">
          {JSON.stringify(trace.intent, null, 2)}
        </pre>
      )}

      {/* Steps */}
      <div className="space-y-2">
        {trace.plan.steps.map((step, index) => (
          <div
            key={step.id}
            className={cn(
              'flex items-start gap-3 p-2 rounded-lg',
              step.status === 'running' && 'bg-blue-50 dark:bg-blue-900/10'
            )}
          >
            <div className="pt-0.5">
              {step.status === 'completed' && (
                <CheckCircle className="w-4 h-4 text-green-500" />
              )}
              {step.status === 'running' && (
                <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              )}
              {step.status === 'pending' && (
                <Circle className="w-4 h-4 text-gray-300" />
              )}
              {step.status === 'failed' && (
                <XCircle className="w-4 h-4 text-red-500" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Step {index + 1}: {step.action.replace(/_/g, ' ')}
                </span>
                <span className="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-500">
                  {step.agent}
                </span>
              </div>
              {step.duration !== undefined && (
                <div className="text-xs text-gray-500 mt-0.5">
                  {step.duration}ms
                </div>
              )}
              {step.error && (
                <div className="text-xs text-red-500 mt-1">{step.error}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
