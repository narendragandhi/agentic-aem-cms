import axios, { AxiosInstance } from 'axios';
import { ContentItem } from './types';

export class AemClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.AEM_AUTHOR_URL || 'http://localhost:4502';
    const username = process.env.AEM_USERNAME || 'admin';
    const password = process.env.AEM_PASSWORD || 'admin';

    this.client = axios.create({
      baseURL: this.baseUrl,
      auth: { username, password },
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  async healthCheck(): Promise<{ connected: boolean; url: string; error?: string }> {
    try {
      await this.client.get('/libs/granite/core/content/login.html', {
        timeout: 5000,
      });
      return { connected: true, url: this.baseUrl };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      return { connected: false, url: this.baseUrl, error: message };
    }
  }

  async queryContent(query: string): Promise<ContentItem[]> {
    try {
      // Use QueryBuilder API
      const response = await this.client.get('/bin/querybuilder.json', {
        params: {
          path: '/content',
          type: 'cq:Page',
          'p.limit': process.env.MAX_RESULTS || 100,
          'p.hits': 'full',
          'orderby': '@jcr:content/cq:lastModified',
          'orderby.sort': 'desc',
        },
      });

      const hits = response.data.hits || [];
      return hits.map((hit: Record<string, unknown>) => this.mapToContentItem(hit));
    } catch (error) {
      console.error('Query error:', error);
      throw error;
    }
  }

  async findPages(options: {
    path?: string;
    modifiedAfter?: string;
    modifiedBy?: string;
    titleContains?: string;
    limit?: number;
  }): Promise<ContentItem[]> {
    try {
      const params: Record<string, string | number> = {
        path: options.path || '/content',
        type: 'cq:Page',
        'p.limit': options.limit || 100,
        'p.hits': 'full',
        'orderby': '@jcr:content/cq:lastModified',
        'orderby.sort': 'desc',
      };

      if (options.modifiedAfter) {
        params['daterange.property'] = 'jcr:content/cq:lastModified';
        params['daterange.lowerBound'] = options.modifiedAfter;
      }

      if (options.modifiedBy) {
        params['property'] = 'jcr:content/cq:lastModifiedBy';
        params['property.value'] = options.modifiedBy;
      }

      if (options.titleContains) {
        params['fulltext'] = options.titleContains;
        params['fulltext.relPath'] = 'jcr:content';
      }

      const response = await this.client.get('/bin/querybuilder.json', { params });
      const hits = response.data.hits || [];
      return hits.map((hit: Record<string, unknown>) => this.mapToContentItem(hit));
    } catch (error) {
      console.error('Find pages error:', error);
      throw error;
    }
  }

  async findAssets(options: {
    path?: string;
    mimeType?: string;
    minSize?: number;
    limit?: number;
  }): Promise<ContentItem[]> {
    try {
      const params: Record<string, string | number> = {
        path: options.path || '/content/dam',
        type: 'dam:Asset',
        'p.limit': options.limit || 100,
        'p.hits': 'full',
      };

      if (options.mimeType) {
        params['property'] = 'jcr:content/metadata/dc:format';
        params['property.value'] = options.mimeType;
      }

      const response = await this.client.get('/bin/querybuilder.json', { params });
      const hits = response.data.hits || [];
      return hits.map((hit: Record<string, unknown>) => this.mapAssetToContentItem(hit));
    } catch (error) {
      console.error('Find assets error:', error);
      throw error;
    }
  }

  async getPageProperties(path: string): Promise<Record<string, unknown>> {
    try {
      const response = await this.client.get(`${path}.infinity.json`);
      return response.data;
    } catch (error) {
      console.error('Get page properties error:', error);
      throw error;
    }
  }

  private mapToContentItem(hit: Record<string, unknown>): ContentItem {
    const jcrContent = hit['jcr:content'] as Record<string, unknown> || {};
    return {
      path: hit.path as string,
      title: (jcrContent['jcr:title'] || jcrContent['dc:title'] || hit.name) as string,
      type: 'page',
      lastModified: jcrContent['cq:lastModified'] as string,
      modifiedBy: jcrContent['cq:lastModifiedBy'] as string,
      template: jcrContent['cq:template'] as string,
      properties: jcrContent,
    };
  }

  private mapAssetToContentItem(hit: Record<string, unknown>): ContentItem {
    const metadata = (hit['jcr:content'] as Record<string, unknown>)?.['metadata'] as Record<string, unknown> || {};
    return {
      path: hit.path as string,
      title: (metadata['dc:title'] || hit.name) as string,
      type: 'asset',
      lastModified: metadata['jcr:lastModified'] as string,
      properties: metadata,
    };
  }
}

// Singleton instance
let aemClient: AemClient | null = null;

export function getAemClient(): AemClient {
  if (!aemClient) {
    aemClient = new AemClient();
  }
  return aemClient;
}
