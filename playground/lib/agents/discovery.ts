import { getAemClient } from '../aem-client';
import { ParsedIntent, ContentItem } from '../types';

export class DiscoveryAgent {
  private aemClient = getAemClient();

  async execute(intent: ParsedIntent): Promise<ContentItem[]> {
    const { action, target, filters } = intent;

    switch (target) {
      case 'pages':
        return this.findPages(filters);
      case 'assets':
        return this.findAssets(filters);
      case 'components':
        return this.findPages(filters); // Fall back to pages for now
      case 'fragments':
        return this.findFragments(filters);
      default:
        return this.findPages(filters);
    }
  }

  private async findPages(filters: Record<string, string>): Promise<ContentItem[]> {
    try {
      return await this.aemClient.findPages({
        path: filters.path || '/content',
        modifiedAfter: filters.modifiedAfter,
        modifiedBy: filters.modifiedBy,
        titleContains: filters.titleContains,
        limit: parseInt(filters.limit || '100'),
      });
    } catch (error) {
      console.error('Discovery agent - findPages error:', error);
      throw error;
    }
  }

  private async findAssets(filters: Record<string, string>): Promise<ContentItem[]> {
    try {
      return await this.aemClient.findAssets({
        path: filters.path || '/content/dam',
        mimeType: filters.mimeType,
        minSize: filters.minSize ? parseInt(filters.minSize) : undefined,
        limit: parseInt(filters.limit || '100'),
      });
    } catch (error) {
      console.error('Discovery agent - findAssets error:', error);
      throw error;
    }
  }

  private async findFragments(filters: Record<string, string>): Promise<ContentItem[]> {
    // Content fragments are stored in DAM with specific structure
    try {
      return await this.aemClient.findAssets({
        path: filters.path || '/content/dam',
        mimeType: 'application/json',
        limit: parseInt(filters.limit || '100'),
      });
    } catch (error) {
      console.error('Discovery agent - findFragments error:', error);
      throw error;
    }
  }
}
