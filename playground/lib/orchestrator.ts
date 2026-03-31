import { getOllamaClient } from './ollama-client';
import {
  AgentType,
  ParsedIntent,
  ExecutionStep,
  ExecutionTrace,
  PlaygroundResult,
  ContentItem,
} from './types';
import { DiscoveryAgent } from './agents/discovery';
import { ProductionAgent } from './agents/production';
import { OptimizationAgent } from './agents/optimization';
import { GovernanceAgent } from './agents/governance';
import { ModernizationAgent } from './agents/modernization';
import { DevelopmentAgent } from './agents/development';

export class AgentOrchestrator {
  private ollamaClient = getOllamaClient();
  private discoveryAgent = new DiscoveryAgent();
  private productionAgent = new ProductionAgent();
  private optimizationAgent = new OptimizationAgent();
  private governanceAgent = new GovernanceAgent();
  private modernizationAgent = new ModernizationAgent();
  private developmentAgent = new DevelopmentAgent();

  async execute(
    prompt: string,
    selectedAgent: AgentType = 'auto',
    mode: 'sandbox' | 'live' = 'live',
    options?: { confirmText?: string; dryRunDelete?: boolean }
  ): Promise<PlaygroundResult> {
    const startTime = new Date();
    const steps: ExecutionStep[] = [];
    let currentStepStart = Date.now();

    try {
      // Step 1: Parse intent
      const parseStep: ExecutionStep = {
        id: 'step-1',
        action: 'parse_intent',
        agent: 'auto',
        status: 'running',
      };
      steps.push(parseStep);

      const intent = await this.ollamaClient.parseIntent(prompt);
      if (options?.dryRunDelete && intent.action === 'delete') {
        intent.parameters = { ...intent.parameters, dryRun: true };
      }
      parseStep.status = 'completed';
      parseStep.result = intent;
      parseStep.duration = Date.now() - currentStepStart;
      currentStepStart = Date.now();

      // Step 2: Select agent
      const agent = selectedAgent === 'auto' ? this.selectAgent(intent) : selectedAgent;

      const selectStep: ExecutionStep = {
        id: 'step-2',
        action: 'select_agent',
        agent: agent,
        status: 'completed',
        result: { selectedAgent: agent, reason: this.getAgentReason(agent, intent) },
        duration: Date.now() - currentStepStart,
      };
      steps.push(selectStep);
      currentStepStart = Date.now();

      // Step 3: Generate plan
      const planStep: ExecutionStep = {
        id: 'step-3',
        action: 'generate_plan',
        agent: agent,
        status: 'running',
      };
      steps.push(planStep);

      const planSteps = await this.ollamaClient.generatePlan(intent);
      planStep.status = 'completed';
      planStep.result = planSteps;
      planStep.duration = Date.now() - currentStepStart;
      currentStepStart = Date.now();

      // Step 4: Execute
      const executeStep: ExecutionStep = {
        id: 'step-4',
        action: 'execute',
        agent: agent,
        status: 'running',
      };
      steps.push(executeStep);

      let data: ContentItem[] = [];

      if (mode === 'sandbox') {
        // Return mock data in sandbox mode
        data = this.getMockData(intent, agent);
      } else {
        // Execute with real AEM
        data = await this.executeAgent(agent, intent, options);
      }

      executeStep.status = 'completed';
      executeStep.result = { count: data.length, agent };
      executeStep.duration = Date.now() - currentStepStart;

      const trace: ExecutionTrace = {
        intent,
        plan: {
          id: `plan-${Date.now()}`,
          steps,
        },
        startTime,
        endTime: new Date(),
        status: 'completed',
      };

      return {
        success: true,
        data,
        trace,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      // Mark any running step as failed
      const runningStep = steps.find(s => s.status === 'running');
      if (runningStep) {
        runningStep.status = 'failed';
        runningStep.error = errorMessage;
        runningStep.duration = Date.now() - currentStepStart;
      }

      const trace: ExecutionTrace = {
        intent: {
          action: 'unknown',
          target: 'unknown',
          filters: {},
          parameters: {},
          confidence: 0,
        },
        plan: {
          id: `plan-${Date.now()}`,
          steps,
        },
        startTime,
        endTime: new Date(),
        status: 'failed',
      };

      return {
        success: false,
        error: errorMessage,
        trace,
      };
    }
  }

  private selectAgent(intent: ParsedIntent): AgentType {
    const actionToAgent: Record<string, AgentType> = {
      search: 'discovery',
      find: 'discovery',
      list: 'discovery',
      show: 'discovery',
      audit: 'discovery',
      analyze: 'discovery',
      create: 'production',
      update: 'production',
      delete: 'production',
      publish: 'production',
      modify: 'production',
      add: 'production',
      optimize: 'optimization',
      test: 'optimization',
      'analyze-performance': 'optimization',
      performance: 'optimization',
      migrate: 'modernization',
      transform: 'modernization',
      convert: 'modernization',
      eds: 'modernization',
      debug: 'development',
      troubleshoot: 'development',
      build: 'development',
      deploy: 'development',
      validate: 'governance',
      'check-compliance': 'governance',
      compliance: 'governance',
      enforce: 'governance',
      accessibility: 'governance',
      brand: 'governance',
    };

    return actionToAgent[intent.action] || 'discovery';
  }

  private getAgentReason(agent: AgentType, intent: ParsedIntent): string {
    const reasons: Record<AgentType, string> = {
      auto: 'Automatic selection',
      discovery: `Action "${intent.action}" requires content discovery and search`,
      production: `Action "${intent.action}" requires content creation or modification`,
      optimization: `Action "${intent.action}" requires performance analysis or optimization`,
      modernization: `Action "${intent.action}" requires EDS migration analysis`,
      development: `Action "${intent.action}" requires debugging or system analysis`,
      governance: `Action "${intent.action}" requires compliance or validation checks`,
    };
    return reasons[agent];
  }

  private async executeAgent(
    agent: AgentType,
    intent: ParsedIntent,
    options?: { confirmText?: string }
  ): Promise<ContentItem[]> {
    switch (agent) {
      case 'discovery':
        return this.discoveryAgent.execute(intent);
      case 'production':
        return this.productionAgent.execute(intent, options);
      case 'optimization':
        return this.optimizationAgent.execute(intent);
      case 'governance':
        return this.governanceAgent.execute(intent);
      case 'modernization':
        return this.modernizationAgent.execute(intent);
      case 'development':
        return this.developmentAgent.execute(intent);
      default:
        return this.discoveryAgent.execute(intent);
    }
  }

  private getMockData(intent: ParsedIntent, agent: AgentType): ContentItem[] {
    // Generate mock data based on agent type
    const basePages: ContentItem[] = [
      {
        path: '/content/mysite/en/products/widget-pro',
        title: 'Widget Pro Product Page',
        type: 'page',
        lastModified: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        modifiedBy: 'admin',
        template: '/conf/mysite/settings/wcm/templates/product-page',
      },
      {
        path: '/content/mysite/en/about',
        title: 'About Us',
        type: 'page',
        lastModified: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        modifiedBy: 'john.doe',
        template: '/conf/mysite/settings/wcm/templates/content-page',
      },
      {
        path: '/content/mysite/en/blog/summer-update',
        title: 'Summer 2024 Update',
        type: 'page',
        lastModified: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        modifiedBy: 'admin',
        template: '/conf/mysite/settings/wcm/templates/blog-post',
      },
      {
        path: '/content/mysite/en/services',
        title: 'Our Services',
        type: 'page',
        lastModified: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        modifiedBy: 'jane.smith',
        template: '/conf/mysite/settings/wcm/templates/services-page',
      },
      {
        path: '/content/mysite/en/contact',
        title: 'Contact Us',
        type: 'page',
        lastModified: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        modifiedBy: 'admin',
        template: '/conf/mysite/settings/wcm/templates/contact-page',
      },
    ];

    const baseAssets: ContentItem[] = [
      {
        path: '/content/dam/mysite/products/hero-banner.jpg',
        title: 'Hero Banner',
        type: 'asset',
        lastModified: new Date().toISOString(),
        properties: { format: 'image/jpeg', size: 2500000 },
      },
      {
        path: '/content/dam/mysite/products/product-thumb.png',
        title: 'Product Thumbnail',
        type: 'asset',
        lastModified: new Date().toISOString(),
        properties: { format: 'image/png', size: 500000 },
      },
      {
        path: '/content/dam/mysite/banners/promo.jpg',
        title: 'Promotional Banner',
        type: 'asset',
        lastModified: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        properties: { format: 'image/jpeg', size: 1800000 },
      },
    ];

    // Add agent-specific properties
    switch (agent) {
      case 'optimization':
        return (intent.target === 'assets' ? baseAssets : basePages).map(item => ({
          ...item,
          properties: {
            ...item.properties,
            optimizationScore: Math.floor(Math.random() * 40) + 60,
            suggestions: ['Convert to WebP', 'Add lazy loading', 'Compress images'],
          },
        }));

      case 'governance':
        return basePages.map(page => ({
          ...page,
          properties: {
            ...page.properties,
            complianceScore: Math.floor(Math.random() * 30) + 70,
            issues: Math.random() > 0.5 ? ['Missing alt text', 'No meta description'] : [],
            complianceStatus: Math.random() > 0.3 ? 'compliant' : 'needs-review',
          },
        }));

      case 'modernization':
        return basePages.map(page => ({
          ...page,
          properties: {
            ...page.properties,
            migrationScore: Math.floor(Math.random() * 40) + 60,
            edsCompatible: Math.random() > 0.3,
            effort: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
          },
        }));

      case 'development':
        return [
          {
            path: '/system/console/bundles',
            title: 'Bundle Status',
            type: 'system',
            properties: { status: 'ok', activeBundles: 485, inactiveBundles: 0 },
          },
          {
            path: '/var/log/error.log',
            title: 'Error Log',
            type: 'system',
            properties: { status: 'ok', recentErrors: 2, lastError: new Date().toISOString() },
          },
          ...basePages.slice(0, 2),
        ];

      default:
        return intent.target === 'assets' ? baseAssets : basePages;
    }
  }
}

// Singleton
let orchestrator: AgentOrchestrator | null = null;

export function getOrchestrator(): AgentOrchestrator {
  if (!orchestrator) {
    orchestrator = new AgentOrchestrator();
  }
  return orchestrator;
}
