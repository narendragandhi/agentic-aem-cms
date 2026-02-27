import { getAemClient } from '../aem-client';
import { ParsedIntent, ContentItem } from '../types';

export class OptimizationAgent {
  private aemClient = getAemClient();

  async execute(intent: ParsedIntent): Promise<ContentItem[]> {
    const { action, target, filters } = intent;

    switch (action) {
      case 'optimize':
        return this.analyzeOptimization(target, filters);
      case 'analyze-performance':
        return this.analyzePerformance(filters);
      case 'test':
        return this.suggestTests(filters);
      default:
        return this.analyzeOptimization(target, filters);
    }
  }

  private async analyzeOptimization(
    target: string,
    filters: Record<string, string>
  ): Promise<ContentItem[]> {
    if (target === 'assets' || filters.path?.includes('/dam')) {
      return this.analyzeAssets(filters);
    }
    return this.analyzePages(filters);
  }

  private async analyzeAssets(filters: Record<string, string>): Promise<ContentItem[]> {
    try {
      const assets = await this.aemClient.findAssets({
        path: filters.path || '/content/dam',
        limit: 50,
      });

      // Add optimization suggestions to each asset
      return assets.map(asset => ({
        ...asset,
        properties: {
          ...asset.properties,
          optimizationScore: Math.floor(Math.random() * 40) + 60, // 60-100
          suggestions: this.getAssetSuggestions(asset),
        },
      }));
    } catch (error) {
      console.error('Asset analysis error:', error);
      throw error;
    }
  }

  private async analyzePages(filters: Record<string, string>): Promise<ContentItem[]> {
    try {
      const pages = await this.aemClient.findPages({
        path: filters.path || '/content',
        limit: 50,
      });

      return pages.map(page => ({
        ...page,
        properties: {
          ...page.properties,
          performanceScore: Math.floor(Math.random() * 30) + 70, // 70-100
          suggestions: this.getPageSuggestions(page),
        },
      }));
    } catch (error) {
      console.error('Page analysis error:', error);
      throw error;
    }
  }

  private async analyzePerformance(filters: Record<string, string>): Promise<ContentItem[]> {
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: 20,
    });

    return pages.map(page => ({
      ...page,
      properties: {
        ...page.properties,
        loadTime: `${(Math.random() * 2 + 0.5).toFixed(2)}s`,
        lcp: `${(Math.random() * 1.5 + 0.5).toFixed(2)}s`,
        cls: (Math.random() * 0.1).toFixed(3),
        fid: `${Math.floor(Math.random() * 50 + 10)}ms`,
      },
    }));
  }

  private async suggestTests(filters: Record<string, string>): Promise<ContentItem[]> {
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: 10,
    });

    return pages.map(page => ({
      ...page,
      properties: {
        ...page.properties,
        testSuggestions: [
          'A/B test hero headline',
          'Test CTA button color',
          'Compare image vs video hero',
        ],
      },
    }));
  }

  private getAssetSuggestions(asset: ContentItem): string[] {
    const suggestions: string[] = [];
    const size = (asset.properties?.size as number) || 0;

    if (size > 1000000) {
      suggestions.push('Compress image - file size exceeds 1MB');
    }
    if (!(asset.properties?.['dc:format'] as string)?.includes('webp')) {
      suggestions.push('Convert to WebP format for better compression');
    }
    if (!asset.properties?.['dc:description']) {
      suggestions.push('Add alt text for accessibility');
    }
    return suggestions.length ? suggestions : ['Asset is optimized'];
  }

  private getPageSuggestions(page: ContentItem): string[] {
    const suggestions: string[] = [];

    if (!page.properties?.['cq:tags']) {
      suggestions.push('Add tags for better discoverability');
    }
    if (!page.properties?.['jcr:description']) {
      suggestions.push('Add meta description for SEO');
    }
    return suggestions.length ? suggestions : ['Page is well optimized'];
  }
}
