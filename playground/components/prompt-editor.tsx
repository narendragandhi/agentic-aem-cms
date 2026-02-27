'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, ChevronDown, History, Star, X, Clock } from 'lucide-react';
import { PromptTemplate, PROMPT_TEMPLATES } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PromptHistory {
  id: string;
  prompt: string;
  timestamp: number;
  favorite: boolean;
}

interface PromptEditorProps {
  onSubmit: (prompt: string) => void;
  isLoading: boolean;
}

const HISTORY_KEY = 'agentic-cms-prompt-history';
const MAX_HISTORY = 20;

export function PromptEditor({ onSubmit, isLoading }: PromptEditorProps) {
  const [prompt, setPrompt] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<PromptHistory[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const templatesRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  // Save history to localStorage
  const saveHistory = useCallback((newHistory: PromptHistory[]) => {
    setHistory(newHistory);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (templatesRef.current && !templatesRef.current.contains(e.target as Node)) {
        setShowTemplates(false);
      }
      if (historyRef.current && !historyRef.current.contains(e.target as Node)) {
        setShowHistory(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + Enter to submit
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        if (prompt.trim() && !isLoading) {
          handleSubmitPrompt();
        }
      }
      // Escape to clear
      if (e.key === 'Escape') {
        setShowTemplates(false);
        setShowHistory(false);
      }
      // Cmd/Ctrl + K to focus
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        textareaRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [prompt, isLoading]);

  const handleSubmitPrompt = () => {
    if (prompt.trim() && !isLoading) {
      // Add to history
      const newEntry: PromptHistory = {
        id: Date.now().toString(),
        prompt: prompt.trim(),
        timestamp: Date.now(),
        favorite: false,
      };
      const newHistory = [newEntry, ...history.filter(h => h.prompt !== prompt.trim())].slice(0, MAX_HISTORY);
      saveHistory(newHistory);

      onSubmit(prompt.trim());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmitPrompt();
  };

  const selectTemplate = (template: PromptTemplate) => {
    setPrompt(template.prompt);
    setShowTemplates(false);
    textareaRef.current?.focus();
  };

  const selectHistory = (item: PromptHistory) => {
    setPrompt(item.prompt);
    setShowHistory(false);
    textareaRef.current?.focus();
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newHistory = history.map(h =>
      h.id === id ? { ...h, favorite: !h.favorite } : h
    );
    saveHistory(newHistory);
  };

  const deleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newHistory = history.filter(h => h.id !== id);
    saveHistory(newHistory);
  };

  const clearHistory = () => {
    saveHistory(history.filter(h => h.favorite));
  };

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  const favorites = history.filter(h => h.favorite);
  const recent = history.filter(h => !h.favorite);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
          Prompt Editor
        </h2>
        <div className="flex items-center gap-2">
          {/* History button */}
          <div className="relative" ref={historyRef}>
            <button
              onClick={() => {
                setShowHistory(!showHistory);
                setShowTemplates(false);
              }}
              className={cn(
                'flex items-center gap-1 text-sm px-2 py-1 rounded transition-colors',
                showHistory
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'
                  : 'text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'
              )}
              title="Prompt History"
            >
              <History className="w-4 h-4" />
              {history.length > 0 && (
                <span className="text-xs bg-gray-200 dark:bg-gray-600 px-1.5 rounded-full">
                  {history.length}
                </span>
              )}
            </button>
            {showHistory && (
              <div className="absolute right-0 top-8 z-20 w-96 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600">
                <div className="p-2 border-b border-gray-200 dark:border-gray-600 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Prompt History
                  </span>
                  {recent.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="text-xs text-red-500 hover:text-red-600"
                    >
                      Clear non-favorites
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {history.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      No history yet
                    </div>
                  ) : (
                    <>
                      {favorites.length > 0 && (
                        <div className="p-2">
                          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                            <Star className="w-3 h-3" /> Favorites
                          </div>
                          {favorites.map((item) => (
                            <HistoryItem
                              key={item.id}
                              item={item}
                              onSelect={selectHistory}
                              onToggleFavorite={toggleFavorite}
                              onDelete={deleteHistory}
                              formatTime={formatTime}
                            />
                          ))}
                        </div>
                      )}
                      {recent.length > 0 && (
                        <div className="p-2">
                          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Recent
                          </div>
                          {recent.map((item) => (
                            <HistoryItem
                              key={item.id}
                              item={item}
                              onSelect={selectHistory}
                              onToggleFavorite={toggleFavorite}
                              onDelete={deleteHistory}
                              formatTime={formatTime}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Templates button */}
          <div className="relative" ref={templatesRef}>
            <button
              onClick={() => {
                setShowTemplates(!showTemplates);
                setShowHistory(false);
              }}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              Templates
              <ChevronDown className={cn('w-4 h-4 transition-transform', showTemplates && 'rotate-180')} />
            </button>
            {showTemplates && (
              <div className="absolute right-0 top-8 z-20 w-80 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600">
                <div className="p-2 max-h-64 overflow-y-auto">
                  {PROMPT_TEMPLATES.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => selectTemplate(template)}
                      className="w-full text-left p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-600 group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-gray-800 dark:text-white">
                          {template.name}
                        </span>
                        <span className={cn(
                          'text-xs px-1.5 py-0.5 rounded',
                          template.category === 'discovery' && 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
                          template.category === 'audit' && 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
                          template.category === 'optimization' && 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
                          template.category === 'governance' && 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                        )}>
                          {template.category}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                        {template.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your prompt... e.g., 'Find all pages modified in the last 7 days'"
            className={cn(
              'w-full h-32 p-3 border rounded-lg resize-none',
              'bg-gray-50 dark:bg-gray-700',
              'border-gray-300 dark:border-gray-600',
              'text-gray-800 dark:text-white',
              'placeholder-gray-400 dark:placeholder-gray-500',
              'focus:ring-2 focus:ring-blue-500 focus:border-transparent',
              'outline-none transition-shadow'
            )}
            disabled={isLoading}
          />
          {prompt && !isLoading && (
            <button
              type="button"
              onClick={() => setPrompt('')}
              className="absolute top-2 right-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              title="Clear"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex justify-between items-center mt-3">
          <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-[10px] font-mono">⌘</kbd>
              <span>+</span>
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-[10px] font-mono">↵</kbd>
              <span>Run</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-[10px] font-mono">⌘</kbd>
              <span>+</span>
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-[10px] font-mono">K</kbd>
              <span>Focus</span>
            </span>
          </div>
          <button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium',
              'bg-blue-600 text-white',
              'hover:bg-blue-700',
              'disabled:bg-gray-400 disabled:cursor-not-allowed',
              'transition-colors shadow-sm hover:shadow'
            )}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Run
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function HistoryItem({
  item,
  onSelect,
  onToggleFavorite,
  onDelete,
  formatTime,
}: {
  item: PromptHistory;
  onSelect: (item: PromptHistory) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  formatTime: (timestamp: number) => string;
}) {
  return (
    <button
      onClick={() => onSelect(item)}
      className="w-full text-left p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-600 group flex items-start gap-2"
    >
      <div className="flex-1 min-w-0">
        <div className="text-sm text-gray-800 dark:text-white truncate">
          {item.prompt}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {formatTime(item.timestamp)}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => onToggleFavorite(item.id, e)}
          className={cn(
            'p-1 rounded',
            item.favorite ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'
          )}
          title={item.favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Star className="w-3 h-3" fill={item.favorite ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={(e) => onDelete(item.id, e)}
          className="p-1 text-gray-400 hover:text-red-500 rounded"
          title="Delete"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </button>
  );
}
