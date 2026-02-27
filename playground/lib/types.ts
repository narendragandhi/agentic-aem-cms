// Agent types
export type AgentType =
  | 'auto'
  | 'discovery'
  | 'production'
  | 'optimization'
  | 'modernization'
  | 'development'
  | 'governance';

export interface Agent {
  id: AgentType;
  name: string;
  description: string;
  capabilities: string[];
}

export const AGENTS: Agent[] = [
  {
    id: 'auto',
    name: 'Auto',
    description: 'Let the orchestrator decide which agent to use',
    capabilities: ['all'],
  },
  {
    id: 'discovery',
    name: 'Discovery',
    description: 'Search and analyze content',
    capabilities: ['search', 'find', 'audit', 'analyze'],
  },
  {
    id: 'production',
    name: 'Experience Production',
    description: 'Create and update content',
    capabilities: ['create', 'update', 'delete', 'publish'],
  },
  {
    id: 'optimization',
    name: 'Content Optimization',
    description: 'Optimize content and assets',
    capabilities: ['optimize', 'test', 'analyze-performance'],
  },
  {
    id: 'modernization',
    name: 'Experience Modernization',
    description: 'Migrate to Edge Delivery Services',
    capabilities: ['migrate', 'transform', 'convert'],
  },
  {
    id: 'development',
    name: 'Development',
    description: 'Debug and troubleshoot',
    capabilities: ['debug', 'troubleshoot', 'validate', 'build'],
  },
  {
    id: 'governance',
    name: 'Governance',
    description: 'Compliance and validation',
    capabilities: ['validate', 'check-compliance', 'enforce'],
  },
];

// Intent types
export interface ParsedIntent {
  action: string;
  target: string;
  filters: Record<string, string>;
  parameters: Record<string, unknown>;
  confidence: number;
}

// Execution types
export interface ExecutionStep {
  id: string;
  action: string;
  agent: AgentType;
  status: 'pending' | 'running' | 'completed' | 'failed';
  duration?: number;
  result?: unknown;
  error?: string;
}

export interface ExecutionPlan {
  id: string;
  steps: ExecutionStep[];
  rollback?: ExecutionStep[];
}

export interface ExecutionTrace {
  intent: ParsedIntent;
  plan: ExecutionPlan;
  startTime: Date;
  endTime?: Date;
  status: 'running' | 'completed' | 'failed';
}

// Result types
export interface ContentItem {
  path: string;
  title: string;
  type: string;
  lastModified?: string;
  modifiedBy?: string;
  template?: string;
  properties?: Record<string, unknown>;
}

export interface PlaygroundResult {
  success: boolean;
  data?: ContentItem[];
  error?: string;
  trace: ExecutionTrace;
}

// Prompt template
export interface PromptTemplate {
  id: string;
  name: string;
  prompt: string;
  agent: AgentType;
  category: string;
}

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'find-recent-pages',
    name: 'Find Recent Pages',
    prompt: 'Find all pages modified in the last 7 days',
    agent: 'discovery',
    category: 'discovery',
  },
  {
    id: 'find-by-title',
    name: 'Search by Title',
    prompt: 'Find pages containing "deprecated" in their title',
    agent: 'discovery',
    category: 'discovery',
  },
  {
    id: 'missing-meta',
    name: 'Missing Meta Descriptions',
    prompt: 'Show pages without meta descriptions',
    agent: 'discovery',
    category: 'audit',
  },
  {
    id: 'large-images',
    name: 'Large Images',
    prompt: 'List images larger than 1MB in the DAM',
    agent: 'optimization',
    category: 'optimization',
  },
  {
    id: 'accessibility-check',
    name: 'Accessibility Check',
    prompt: 'Check accessibility on pages published in the last week',
    agent: 'governance',
    category: 'governance',
  },
  {
    id: 'unpublished-pages',
    name: 'Unpublished Pages',
    prompt: 'Find pages that are modified but not published',
    agent: 'discovery',
    category: 'audit',
  },
];

// Connection status
export interface ConnectionStatus {
  aem: {
    connected: boolean;
    url: string;
    error?: string;
  };
  ollama: {
    connected: boolean;
    model: string;
    error?: string;
  };
}

// Playground mode
export type PlaygroundMode = 'sandbox' | 'live';
