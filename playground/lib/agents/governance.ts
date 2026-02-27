import { getAemClient } from '../aem-client';
import { ParsedIntent, ContentItem } from '../types';

export class GovernanceAgent {
  private aemClient = getAemClient();

  async execute(intent: ParsedIntent): Promise<ContentItem[]> {
    const { action, filters } = intent;

    switch (action) {
      case 'validate':
        return this.validateContent(filters);
      case 'check-compliance':
        return this.checkCompliance(filters);
      case 'enforce':
        return this.checkCompliance(filters); // Read-only for now
      default:
        return this.validateContent(filters);
    }
  }

  private async validateContent(filters: Record<string, string>): Promise<ContentItem[]> {
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: 50,
    });

    return pages.map(page => {
      const issues = this.findValidationIssues(page);
      return {
        ...page,
        properties: {
          ...page.properties,
          validationStatus: issues.length === 0 ? 'valid' : 'issues-found',
          issueCount: issues.length,
          issues,
        },
      };
    });
  }

  private async checkCompliance(filters: Record<string, string>): Promise<ContentItem[]> {
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: 50,
    });

    return pages.map(page => {
      const complianceChecks = this.runComplianceChecks(page);
      const passedChecks = complianceChecks.filter(c => c.passed).length;
      const totalChecks = complianceChecks.length;

      return {
        ...page,
        properties: {
          ...page.properties,
          complianceScore: Math.round((passedChecks / totalChecks) * 100),
          complianceChecks,
          complianceStatus: passedChecks === totalChecks ? 'compliant' : 'non-compliant',
        },
      };
    });
  }

  private findValidationIssues(page: ContentItem): Array<{ type: string; message: string; severity: string }> {
    const issues: Array<{ type: string; message: string; severity: string }> = [];

    if (!page.properties?.['jcr:title']) {
      issues.push({
        type: 'missing-title',
        message: 'Page is missing a title',
        severity: 'error',
      });
    }

    if (!page.properties?.['jcr:description']) {
      issues.push({
        type: 'missing-description',
        message: 'Page is missing meta description',
        severity: 'warning',
      });
    }

    if (!page.properties?.['cq:tags'] || (page.properties['cq:tags'] as string[])?.length === 0) {
      issues.push({
        type: 'missing-tags',
        message: 'Page has no tags assigned',
        severity: 'info',
      });
    }

    // Simulate random issues for demo
    if (Math.random() > 0.7) {
      issues.push({
        type: 'accessibility',
        message: 'Images missing alt text',
        severity: 'warning',
      });
    }

    return issues;
  }

  private runComplianceChecks(page: ContentItem): Array<{ name: string; passed: boolean; details?: string }> {
    return [
      {
        name: 'Has Title',
        passed: !!page.properties?.['jcr:title'],
        details: page.properties?.['jcr:title'] ? undefined : 'Title is required',
      },
      {
        name: 'Has Description',
        passed: !!page.properties?.['jcr:description'],
        details: page.properties?.['jcr:description'] ? undefined : 'Meta description improves SEO',
      },
      {
        name: 'Uses Approved Template',
        passed: (page.template || '').includes('/conf/'),
        details: page.template || 'No template assigned',
      },
      {
        name: 'Has Tags',
        passed: Array.isArray(page.properties?.['cq:tags']) && (page.properties['cq:tags'] as string[]).length > 0,
      },
      {
        name: 'Recently Updated',
        passed: page.lastModified ? new Date(page.lastModified) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) : false,
        details: page.lastModified ? `Last modified: ${new Date(page.lastModified).toLocaleDateString()}` : 'No modification date',
      },
      {
        name: 'Brand Guidelines',
        passed: Math.random() > 0.3, // Simulated
        details: Math.random() > 0.3 ? undefined : 'Content may not align with brand voice',
      },
    ];
  }
}
