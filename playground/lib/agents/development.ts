import { getAemClient } from '../aem-client';
import { ParsedIntent, ContentItem } from '../types';

export class DevelopmentAgent {
  private aemClient = getAemClient();

  async execute(intent: ParsedIntent): Promise<ContentItem[]> {
    const { action, filters } = intent;

    switch (action) {
      case 'debug':
        return this.debugContent(filters);
      case 'troubleshoot':
        return this.troubleshoot(filters);
      case 'validate':
        return this.validateStructure(filters);
      case 'build':
        return this.checkBuildStatus(filters);
      default:
        return this.debugContent(filters);
    }
  }

  private async debugContent(filters: Record<string, string>): Promise<ContentItem[]> {
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: 20,
    });

    return pages.map(page => ({
      ...page,
      properties: {
        ...page.properties,
        debugInfo: {
          nodePath: page.path,
          nodeType: 'cq:Page',
          resourceType: page.template?.replace('/conf/', '/apps/').replace('/settings/wcm/templates/', '/components/page/') || 'unknown',
          lastReplication: this.randomDate(),
          cacheStatus: Math.random() > 0.3 ? 'cached' : 'not-cached',
          dispatcherStatus: Math.random() > 0.2 ? 'ok' : 'needs-flush',
        },
      },
    }));
  }

  private async troubleshoot(filters: Record<string, string>): Promise<ContentItem[]> {
    // Simulate troubleshooting results
    const issues: ContentItem[] = [];

    // Check for common issues
    const commonIssues = [
      {
        path: '/system/console/bundles',
        title: 'Bundle Status Check',
        type: 'system' as const,
        properties: {
          status: Math.random() > 0.9 ? 'warning' : 'ok',
          activeBundles: 450 + Math.floor(Math.random() * 50),
          inactiveBundles: Math.floor(Math.random() * 3),
        },
      },
      {
        path: '/system/console/components',
        title: 'Component Health',
        type: 'system' as const,
        properties: {
          status: 'ok',
          totalComponents: 1200 + Math.floor(Math.random() * 100),
          satisfiedComponents: 1200 + Math.floor(Math.random() * 100),
        },
      },
      {
        path: '/var/log/error.log',
        title: 'Error Log Analysis',
        type: 'system' as const,
        properties: {
          status: Math.random() > 0.7 ? 'warning' : 'ok',
          recentErrors: Math.floor(Math.random() * 10),
          lastError: this.randomDate(),
        },
      },
      {
        path: '/var/replication/data/default',
        title: 'Replication Queue',
        type: 'system' as const,
        properties: {
          status: Math.random() > 0.8 ? 'blocked' : 'ok',
          queueSize: Math.floor(Math.random() * 20),
          oldestItem: this.randomDate(),
        },
      },
    ];

    return commonIssues;
  }

  private async validateStructure(filters: Record<string, string>): Promise<ContentItem[]> {
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: 30,
    });

    return pages.map(page => {
      const structureIssues = this.checkStructure(page);
      return {
        ...page,
        properties: {
          ...page.properties,
          structureValidation: {
            valid: structureIssues.length === 0,
            issues: structureIssues,
            nodeCount: Math.floor(Math.random() * 50) + 10,
            depth: Math.floor(Math.random() * 5) + 2,
          },
        },
      };
    });
  }

  private async checkBuildStatus(filters: Record<string, string>): Promise<ContentItem[]> {
    // Simulate Cloud Manager build status
    return [
      {
        path: '/pipeline/prod-deploy',
        title: 'Production Pipeline',
        type: 'pipeline',
        properties: {
          status: Math.random() > 0.2 ? 'succeeded' : 'running',
          lastRun: this.randomDate(),
          duration: `${Math.floor(Math.random() * 20) + 5} minutes`,
          commit: `abc${Math.floor(Math.random() * 1000)}def`,
        },
      },
      {
        path: '/pipeline/stage-deploy',
        title: 'Stage Pipeline',
        type: 'pipeline',
        properties: {
          status: 'succeeded',
          lastRun: this.randomDate(),
          duration: `${Math.floor(Math.random() * 15) + 3} minutes`,
          commit: `xyz${Math.floor(Math.random() * 1000)}uvw`,
        },
      },
      {
        path: '/pipeline/dev-deploy',
        title: 'Dev Pipeline',
        type: 'pipeline',
        properties: {
          status: Math.random() > 0.1 ? 'succeeded' : 'failed',
          lastRun: this.randomDate(),
          duration: `${Math.floor(Math.random() * 10) + 2} minutes`,
        },
      },
    ];
  }

  private checkStructure(page: ContentItem): string[] {
    const issues: string[] = [];

    // Simulate structure checks
    if (Math.random() > 0.8) {
      issues.push('Missing jcr:content node');
    }
    if (Math.random() > 0.9) {
      issues.push('Orphaned reference detected');
    }
    if (Math.random() > 0.85) {
      issues.push('Deprecated component usage');
    }

    return issues;
  }

  private randomDate(): string {
    const now = Date.now();
    const randomOffset = Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000);
    return new Date(now - randomOffset).toISOString();
  }
}
