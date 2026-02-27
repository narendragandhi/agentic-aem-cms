import { getAemClient } from '../aem-client';
import { ParsedIntent, ContentItem } from '../types';

export class ProductionAgent {
  private aemClient = getAemClient();

  async execute(intent: ParsedIntent): Promise<ContentItem[]> {
    const { action, filters, parameters } = intent;

    // For safety, production operations are read-only unless explicitly enabled
    const writeEnabled = process.env.ENABLE_WRITE_OPERATIONS === 'true';

    switch (action) {
      case 'create':
        if (!writeEnabled) {
          throw new Error('Write operations are disabled. Set ENABLE_WRITE_OPERATIONS=true to enable.');
        }
        return this.createContent(filters, parameters);
      case 'update':
        if (!writeEnabled) {
          throw new Error('Write operations are disabled. Set ENABLE_WRITE_OPERATIONS=true to enable.');
        }
        return this.updateContent(filters, parameters);
      case 'delete':
        if (!writeEnabled) {
          throw new Error('Write operations are disabled. Set ENABLE_WRITE_OPERATIONS=true to enable.');
        }
        return this.deleteContent(filters);
      case 'publish':
        if (!writeEnabled) {
          throw new Error('Write operations are disabled. Set ENABLE_WRITE_OPERATIONS=true to enable.');
        }
        return this.publishContent(filters);
      default:
        // Fall back to discovery for read operations
        return this.aemClient.findPages({
          path: filters.path || '/content',
          limit: 100,
        });
    }
  }

  private async createContent(
    filters: Record<string, string>,
    parameters: Record<string, unknown>
  ): Promise<ContentItem[]> {
    // Placeholder - would create actual content in AEM
    console.log('Creating content:', { filters, parameters });
    return [{
      path: filters.path || '/content/new-page',
      title: (parameters.title as string) || 'New Page',
      type: 'page',
      lastModified: new Date().toISOString(),
      properties: { created: true },
    }];
  }

  private async updateContent(
    filters: Record<string, string>,
    parameters: Record<string, unknown>
  ): Promise<ContentItem[]> {
    console.log('Updating content:', { filters, parameters });
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: parseInt(filters.limit || '10'),
    });
    return pages.map(page => ({
      ...page,
      properties: { ...page.properties, updated: true },
    }));
  }

  private async deleteContent(filters: Record<string, string>): Promise<ContentItem[]> {
    console.log('Delete content requested for:', filters.path);
    return [{
      path: filters.path || '/content/deleted',
      title: 'Deleted content',
      type: 'page',
      properties: { deleted: true },
    }];
  }

  private async publishContent(filters: Record<string, string>): Promise<ContentItem[]> {
    console.log('Publish content requested for:', filters.path);
    const pages = await this.aemClient.findPages({
      path: filters.path || '/content',
      limit: parseInt(filters.limit || '10'),
    });
    return pages.map(page => ({
      ...page,
      properties: { ...page.properties, published: true },
    }));
  }
}
