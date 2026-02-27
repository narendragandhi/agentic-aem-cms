'use client';

import { AgentType, AGENTS } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Bot, Search, FileEdit, Gauge, ArrowRightLeft, Wrench, Shield } from 'lucide-react';

interface AgentSelectorProps {
  selected: AgentType;
  onSelect: (agent: AgentType) => void;
}

const AGENT_ICONS: Record<AgentType, React.ReactNode> = {
  auto: <Bot className="w-4 h-4" />,
  discovery: <Search className="w-4 h-4" />,
  production: <FileEdit className="w-4 h-4" />,
  optimization: <Gauge className="w-4 h-4" />,
  modernization: <ArrowRightLeft className="w-4 h-4" />,
  development: <Wrench className="w-4 h-4" />,
  governance: <Shield className="w-4 h-4" />,
};

export function AgentSelector({ selected, onSelect }: AgentSelectorProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
        Agent Selection
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {AGENTS.map((agent) => (
          <button
            key={agent.id}
            onClick={() => onSelect(agent.id)}
            className={cn(
              'flex items-center gap-2 p-3 rounded-lg border text-left transition-all',
              selected === agent.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
            )}
          >
            <div
              className={cn(
                'p-1.5 rounded',
                selected === agent.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              )}
            >
              {AGENT_ICONS[agent.id]}
            </div>
            <div className="min-w-0">
              <div
                className={cn(
                  'font-medium text-sm truncate',
                  selected === agent.id
                    ? 'text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-200'
                )}
              >
                {agent.name}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {agent.description}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
