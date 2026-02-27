import { getAemClient } from '../aem-client';
import { ParsedIntent, ContentItem } from '../types';

export class ModernizationAgent {
  private aemClient = getAemClient();

  // Component mapping from AEM Sites to Edge Delivery Services
  private readonly componentMapping: Record<string, { edsBlock: string; status: 'available' | 'custom-required' }> = {
    'core/wcm/components/title': { edsBlock: 'heading', status: 'available' },
    'core/wcm/components/text': { edsBlock: 'text', status: 'available' },
    'core/wcm/components/image': { edsBlock: 'image', status: 'available' },
    'core/wcm/components/button': { edsBlock: 'button', status: 'available' },
    'core/wcm/components/teaser': { edsBlock: 'cards', status: 'available' },
    'core/wcm/components/carousel': { edsBlock: 'carousel', status: 'available' },
    'core/wcm/components/tabs': { edsBlock: 'tabs', status: 'available' },
    'core/wcm/components/accordion': { edsBlock: 'accordion', status: 'available' },
    'core/wcm/components/list': { edsBlock: 'list', status: 'available' },
    'core/wcm/components/navigation': { edsBlock: 'nav', status: 'available' },
    'core/wcm/components/breadcrumb': { edsBlock: 'breadcrumb', status: 'available' },
    'core/wcm/components/search': { edsBlock: 'search', status: 'custom-required' },
    'core/wcm/components/form': { edsBlock: 'form', status: 'custom-required' },
  };

  async execute(intent: ParsedIntent): Promise<ContentItem[]> {
    const { action, filters } = intent;

    switch (action) {
      case 'migrate':
        return this.analyzeMigration(filters);
      case 'transform':
        return this.analyzeMigration(filters);
      case 'convert':
        return this.analyzeMigration(filters);
      default:
        return this.analyzeMigration(filters);
    }
  }

  private async analyzeMigration(filters: Record<string, string>): Promise<ContentItem[]> {
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: 30,
    });

    return pages.map(page => {
      const analysis = this.analyzePageForMigration(page);
      return {
        ...page,
        properties: {
          ...page.properties,
          migrationAnalysis: analysis,
          migrationScore: analysis.score,
          migrationStatus: analysis.score >= 80 ? 'ready' : analysis.score >= 50 ? 'partial' : 'complex',
        },
      };
    });
  }

  private analyzePageForMigration(page: ContentItem): {
    score: number;
    components: Array<{ name: string; edsBlock: string | null; status: string }>;
    recommendations: string[];
    effort: 'low' | 'medium' | 'high';
  } {
    // Simulate component analysis
    const pageComponents = this.simulateComponentDiscovery();

    const analyzedComponents = pageComponents.map(comp => {
      const mapping = this.componentMapping[comp];
      return {
        name: comp.split('/').pop() || comp,
        edsBlock: mapping?.edsBlock || null,
        status: mapping?.status || 'custom-required',
      };
    });

    const availableCount = analyzedComponents.filter(c => c.status === 'available').length;
    const totalCount = analyzedComponents.length || 1;
    const score = Math.round((availableCount / totalCount) * 100);

    const recommendations: string[] = [];
    const customRequired = analyzedComponents.filter(c => c.status === 'custom-required');

    if (customRequired.length > 0) {
      recommendations.push(`${customRequired.length} component(s) need custom EDS blocks`);
    }
    if (score < 50) {
      recommendations.push('Consider redesigning page structure for EDS');
    }
    if (!page.properties?.['jcr:description']) {
      recommendations.push('Add meta description before migration');
    }
    if (score >= 80) {
      recommendations.push('Page is ready for EDS migration');
    }

    return {
      score,
      components: analyzedComponents,
      recommendations,
      effort: score >= 80 ? 'low' : score >= 50 ? 'medium' : 'high',
    };
  }

  private simulateComponentDiscovery(): string[] {
    // In real implementation, this would parse the page content
    const possibleComponents = Object.keys(this.componentMapping);
    const count = Math.floor(Math.random() * 5) + 2;
    const shuffled = possibleComponents.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }
}
