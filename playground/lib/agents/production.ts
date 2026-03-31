import { getAemClient } from '../aem-client';
import { ParsedIntent, ContentItem } from '../types';

export class ProductionAgent {
  private aemClient = getAemClient();

  async execute(
    intent: ParsedIntent,
    options?: { confirmText?: string }
  ): Promise<ContentItem[]> {
    const { action, filters, parameters } = intent;

    // For safety, production operations are read-only unless explicitly enabled
    const writeEnabled = process.env.ENABLE_WRITE_OPERATIONS === 'true';
    const confirmRequired = (process.env.WRITE_CONFIRMATION_PHRASE || 'CONFIRM WRITE').trim();
    const allowlist = (process.env.WRITE_PATH_ALLOWLIST || '/content')
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    const isWriteAction = ['create', 'update', 'delete', 'publish'].includes(action);
    const isDryRunDelete = action === 'delete' && parameters?.dryRun === true;
    if (isWriteAction) {
      if (!writeEnabled && !isDryRunDelete) {
        throw new Error('Write operations are disabled. Set ENABLE_WRITE_OPERATIONS=true to enable.');
      }
      if (!isDryRunDelete && (!options?.confirmText || options.confirmText.trim() !== confirmRequired)) {
        throw new Error(`Write confirmation required. Type "${confirmRequired}" to proceed.`);
      }
      if (!filters.path) {
        throw new Error('Write operations require an explicit content path.');
      }
      const allowed = allowlist.some((prefix) => filters.path.startsWith(prefix));
      if (!allowed) {
        throw new Error(
          `Path "${filters.path}" is not allowed. Allowed prefixes: ${allowlist.join(', ')}`
        );
      }
    }

    switch (action) {
      case 'create':
        return this.createContent(filters, parameters);
      case 'update':
        return this.updateContent(filters, parameters);
      case 'delete':
        return this.deleteContent(filters, parameters);
      case 'publish':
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
    const parentPath = filters.path;
    if (!parentPath) {
      throw new Error('Create requires a parent path (e.g. /content/mysite/en).');
    }

    const title = (parameters.title as string) || 'New Page';
    const name =
      (parameters.name as string) ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') ||
      `page-${Date.now()}`;
    const template = (parameters.template as string) || '/conf/global/settings/wcm/templates/basic-page';
    const extraProps = (parameters.properties as Record<string, string>) || {};

    const created = await this.aemClient.createPage({
      parentPath,
      name,
      title,
      template,
      properties: extraProps,
    });

    return [created];
  }

  private async updateContent(
    filters: Record<string, string>,
    parameters: Record<string, unknown>
  ): Promise<ContentItem[]> {
    const path = filters.path;
    if (!path) {
      throw new Error('Update requires a page path (e.g. /content/mysite/en/home).');
    }

    const properties: Record<string, string> = {};
    if (parameters.title) {
      properties['jcr:title'] = String(parameters.title);
    }
    if (parameters.description) {
      properties['jcr:description'] = String(parameters.description);
    }
    if (parameters.properties && typeof parameters.properties === 'object') {
      Object.assign(properties, parameters.properties as Record<string, string>);
    }

    if (Object.keys(properties).length === 0) {
      throw new Error('Update requires at least one property (e.g. title).');
    }

    const updated = await this.aemClient.updatePageProperties(path, properties);
    return [updated];
  }

  private async deleteContent(
    filters: Record<string, string>,
    parameters: Record<string, unknown>
  ): Promise<ContentItem[]> {
    const path = filters.path;
    if (!path) {
      throw new Error('Delete requires a page path (e.g. /content/mysite/en/home).');
    }

    // Dry run support (no write executed)
    if (parameters?.dryRun === true) {
      return [
        {
          path,
          title: path.split('/').pop() || path,
          type: 'page',
          lastModified: new Date().toISOString(),
          properties: { dryRun: true, deleted: false },
        },
      ];
    }

    const deleted = await this.aemClient.deletePage(path);
    return [deleted];
  }

  private async publishContent(filters: Record<string, string>): Promise<ContentItem[]> {
    const path = filters.path;
    if (!path) {
      throw new Error('Publish requires a page path (e.g. /content/mysite/en/home).');
    }

    const published = await this.aemClient.publishPage(path);
    return [published];
  }
}
