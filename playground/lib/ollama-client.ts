import axios, { AxiosInstance } from 'axios';
import { ParsedIntent } from './types';

export class OllamaClient {
  private client: AxiosInstance;
  private model: string;

  constructor() {
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL || 'llama3.2';

    this.client = axios.create({
      baseURL: baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 60000,
    });
  }

  async healthCheck(): Promise<{ connected: boolean; model: string; error?: string }> {
    try {
      await this.client.get('/api/tags');
      return { connected: true, model: this.model };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      return { connected: false, model: this.model, error: message };
    }
  }

  async parseIntent(prompt: string): Promise<ParsedIntent> {
    const systemPrompt = `You are an intent parser for an AEM content management system.
    Parse the user's request and extract:
    - action: The main action (search, find, create, update, delete, optimize, validate, migrate, debug)
    - target: What they're targeting (pages, assets, components, fragments)
    - filters: Any filters like path, date range, author, title keywords
    - parameters: Additional parameters

    Respond ONLY with valid JSON in this exact format:
    {
      "action": "string",
      "target": "string",
      "filters": {},
      "parameters": {},
      "confidence": 0.0-1.0
    }`;

    try {
      const response = await this.client.post('/api/generate', {
        model: this.model,
        prompt: `${systemPrompt}\n\nUser request: "${prompt}"\n\nJSON response:`,
        stream: false,
        options: {
          temperature: 0.1,
        },
      });

      const text = response.data.response;
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // Fallback parsing
      return this.fallbackParse(prompt);
    } catch (error) {
      console.error('Intent parsing error:', error);
      return this.fallbackParse(prompt);
    }
  }

  async generatePlan(intent: ParsedIntent): Promise<string[]> {
    const systemPrompt = `You are a plan generator for an AEM content management system.
    Given the parsed intent, generate a step-by-step execution plan.

    Respond ONLY with a JSON array of action strings:
    ["step 1 description", "step 2 description", ...]`;

    try {
      const response = await this.client.post('/api/generate', {
        model: this.model,
        prompt: `${systemPrompt}\n\nIntent: ${JSON.stringify(intent)}\n\nPlan:`,
        stream: false,
        options: {
          temperature: 0.3,
        },
      });

      const text = response.data.response;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return this.fallbackPlan(intent);
    } catch (error) {
      console.error('Plan generation error:', error);
      return this.fallbackPlan(intent);
    }
  }

  private fallbackParse(prompt: string): ParsedIntent {
    const lowerPrompt = prompt.toLowerCase();

    let action = 'search';
    if (lowerPrompt.includes('create') || lowerPrompt.includes('add')) action = 'create';
    else if (lowerPrompt.includes('update') || lowerPrompt.includes('modify')) action = 'update';
    else if (lowerPrompt.includes('delete') || lowerPrompt.includes('remove')) action = 'delete';
    else if (lowerPrompt.includes('optimize')) action = 'optimize';
    else if (lowerPrompt.includes('validate') || lowerPrompt.includes('check')) action = 'validate';
    else if (lowerPrompt.includes('migrate')) action = 'migrate';
    else if (lowerPrompt.includes('debug')) action = 'debug';
    else if (lowerPrompt.includes('find') || lowerPrompt.includes('search') || lowerPrompt.includes('show') || lowerPrompt.includes('list')) action = 'search';

    let target = 'pages';
    if (lowerPrompt.includes('image') || lowerPrompt.includes('asset') || lowerPrompt.includes('dam')) target = 'assets';
    else if (lowerPrompt.includes('component')) target = 'components';
    else if (lowerPrompt.includes('fragment')) target = 'fragments';

    const filters: Record<string, string> = {};

    // Extract time filters
    const dayMatch = lowerPrompt.match(/last (\d+) days?/);
    if (dayMatch) {
      const days = parseInt(dayMatch[1]);
      const date = new Date();
      date.setDate(date.getDate() - days);
      filters.modifiedAfter = date.toISOString();
    }

    // Extract path filters
    const pathMatch = prompt.match(/(?:under|at|in)\s+(\/content\/[^\s]+)/i);
    if (pathMatch) {
      filters.path = pathMatch[1];
    }
    if (!filters.path) {
      const directPathMatch = prompt.match(/(\/content\/[^\s'"]+)/i);
      if (directPathMatch) {
        filters.path = directPathMatch[1];
      }
    }

    // Extract title/text filters
    const containsMatch = prompt.match(/containing ['"]([^'"]+)['"]/i);
    if (containsMatch) {
      filters.titleContains = containsMatch[1];
    }

    // Extract common parameters for write operations
    const parameters: Record<string, unknown> = {};
    const titleMatch = prompt.match(/title[:\s]+['"]([^'"]+)['"]/i) || prompt.match(/(?:named|called)\s+['"]([^'"]+)['"]/i);
    if (titleMatch) {
      parameters.title = titleMatch[1];
    }

    const templateMatch = prompt.match(/template[:\s]+([^\s'"]+)/i);
    if (templateMatch) {
      parameters.template = templateMatch[1];
    }

    const nameMatch = prompt.match(/(?:name|slug)[:\s]+([a-z0-9-]+)/i);
    if (nameMatch) {
      parameters.name = nameMatch[1];
    }

    if (/dry run|preview only|no changes/i.test(prompt)) {
      parameters.dryRun = true;
    }

    return {
      action,
      target,
      filters,
      parameters,
      confidence: 0.7,
    };
  }

  private fallbackPlan(intent: ParsedIntent): string[] {
    const plans: Record<string, string[]> = {
      search: [
        `Query ${intent.target} from AEM`,
        'Apply filters to results',
        'Format and return results',
      ],
      create: [
        `Validate ${intent.target} creation parameters`,
        `Create ${intent.target} in AEM`,
        'Verify creation success',
      ],
      update: [
        `Find ${intent.target} to update`,
        'Apply updates',
        'Verify changes',
      ],
      delete: [
        `Find ${intent.target} to delete`,
        'Confirm deletion scope',
        `Delete ${intent.target}`,
      ],
      optimize: [
        `Analyze ${intent.target}`,
        'Identify optimization opportunities',
        'Apply optimizations',
      ],
      validate: [
        `Load ${intent.target}`,
        'Run validation checks',
        'Generate validation report',
      ],
      migrate: [
        `Analyze ${intent.target} structure`,
        'Generate migration plan',
        'Execute migration',
      ],
      debug: [
        'Collect system information',
        'Analyze logs',
        'Generate debug report',
      ],
    };

    return plans[intent.action] || plans.search;
  }
}

// Singleton instance
let ollamaClient: OllamaClient | null = null;

export function getOllamaClient(): OllamaClient {
  if (!ollamaClient) {
    ollamaClient = new OllamaClient();
  }
  return ollamaClient;
}
