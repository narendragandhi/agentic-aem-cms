import axios, { AxiosInstance } from 'axios';
import { ContentItem } from './types';

export class AemClient {
  private client: AxiosInstance;
  private baseUrl: string;
  private authMode: 'basic' | 'oauth';
  private tokenCache: { token: string; expiresAt: number } | null = null;

  constructor() {
    this.baseUrl = process.env.AEM_AUTHOR_URL || 'http://localhost:4502';
    this.authMode = (process.env.AEM_AUTH_MODE || 'basic') === 'oauth' ? 'oauth' : 'basic';
    const username = process.env.AEM_USERNAME || 'admin';
    const password = process.env.AEM_PASSWORD || 'admin';

    this.client = axios.create({
      baseURL: this.baseUrl,
      auth: this.authMode === 'basic' ? { username, password } : undefined,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  private async getAuthHeaders(): Promise<Record<string, string>> {
    if (this.authMode === 'basic') {
      return {};
    }

    const tokenUrl = process.env.IMS_TOKEN_URL || 'https://ims-na1.adobelogin.com/ims/token/v3';
    const clientId = process.env.IMS_CLIENT_ID || '';
    const clientSecret = process.env.IMS_CLIENT_SECRET || '';
    const scope = process.env.IMS_SCOPE || '';

    if (!clientId || !clientSecret || !scope) {
      throw new Error('OAuth is enabled but IMS_CLIENT_ID, IMS_CLIENT_SECRET, or IMS_SCOPE is missing.');
    }

    const now = Date.now();
    if (!this.tokenCache || this.tokenCache.expiresAt <= now + 60_000) {
      const form = new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope,
      });

      const response = await axios.post(tokenUrl, form.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 15000,
      });

      const token = response.data?.access_token as string | undefined;
      const expiresIn = Number(response.data?.expires_in || 3600);
      if (!token) {
        throw new Error('Failed to obtain IMS access token.');
      }
      this.tokenCache = { token, expiresAt: now + expiresIn * 1000 };
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.tokenCache.token}`,
    };

    const imsOrg = process.env.AEM_IMS_ORG;
    const apiKey = process.env.AEM_API_KEY;
    if (imsOrg) headers['x-gw-ims-org-id'] = imsOrg;
    if (apiKey) headers['x-api-key'] = apiKey;

    return headers;
  }

  async healthCheck(): Promise<{ connected: boolean; url: string; error?: string }> {
    try {
      const headers = await this.getAuthHeaders();
      await this.client.get('/libs/granite/core/content/login.html', {
        timeout: 5000,
        headers,
      });
      return { connected: true, url: this.baseUrl };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      return { connected: false, url: this.baseUrl, error: message };
    }
  }

  async queryContent(query: string): Promise<ContentItem[]> {
    try {
      const headers = await this.getAuthHeaders();
      // Use QueryBuilder API
      const response = await this.client.get('/bin/querybuilder.json', {
        headers,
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
      const headers = await this.getAuthHeaders();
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

      const response = await this.client.get('/bin/querybuilder.json', { params, headers });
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
      const headers = await this.getAuthHeaders();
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

      const response = await this.client.get('/bin/querybuilder.json', { params, headers });
      const hits = response.data.hits || [];
      return hits.map((hit: Record<string, unknown>) => this.mapAssetToContentItem(hit));
    } catch (error) {
      console.error('Find assets error:', error);
      throw error;
    }
  }

  async getPageProperties(path: string): Promise<Record<string, unknown>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await this.client.get(`${path}.infinity.json`, { headers });
      return response.data;
    } catch (error) {
      console.error('Get page properties error:', error);
      throw error;
    }
  }

  async createPage(options: {
    parentPath: string;
    name: string;
    title: string;
    template: string;
    properties?: Record<string, string>;
  }): Promise<ContentItem> {
    const headers = await this.getAuthHeaders();
    const mode = (process.env.AEM_CREATE_MODE || 'wcmcommand') as 'wcmcommand' | 'sling';

    if (mode === 'sling') {
      const createForm = new URLSearchParams({
        ':name': options.name,
        'jcr:primaryType': 'cq:Page',
      });
      await this.client.post(options.parentPath, createForm.toString(), {
        headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      const contentForm = new URLSearchParams({
        'jcr:primaryType': 'cq:PageContent',
        'jcr:title': options.title,
        'cq:template': options.template,
        ...(options.properties || {}),
      });
      await this.client.post(`${options.parentPath}/${options.name}/jcr:content`, contentForm.toString(), {
        headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
      });
    } else {
      const form = new URLSearchParams({
        cmd: 'createPage',
        path: options.parentPath,
        name: options.name,
        title: options.title,
        template: options.template,
      });
      await this.client.post('/bin/wcmcommand', form.toString(), {
        headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
      });
    }

    const pagePath = `${options.parentPath}/${options.name}`;
    const properties = await this.getPageProperties(pagePath);
    return {
      path: pagePath,
      title: options.title,
      type: 'page',
      lastModified: new Date().toISOString(),
      template: options.template,
      properties,
    };
  }

  async updatePageProperties(path: string, properties: Record<string, string>): Promise<ContentItem> {
    const headers = await this.getAuthHeaders();
    const form = new URLSearchParams(properties);
    await this.client.post(`${path}/jcr:content`, form.toString(), {
      headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    const updated = await this.getPageProperties(path);
    return {
      path,
      title: (updated?.['jcr:content'] as Record<string, unknown>)?.['jcr:title'] as string,
      type: 'page',
      lastModified: new Date().toISOString(),
      properties: updated,
    };
  }

  async publishPage(path: string): Promise<ContentItem> {
    const headers = await this.getAuthHeaders();
    const form = new URLSearchParams({
      cmd: 'activate',
      path,
    });
    await this.client.post('/bin/replicate.json', form.toString(), {
      headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    const updated = await this.getPageProperties(path);
    return {
      path,
      title: (updated?.['jcr:content'] as Record<string, unknown>)?.['jcr:title'] as string,
      type: 'page',
      lastModified: new Date().toISOString(),
      properties: { ...updated, published: true },
    };
  }

  async deletePage(path: string): Promise<ContentItem> {
    const headers = await this.getAuthHeaders();
    const form = new URLSearchParams({
      ':operation': 'delete',
    });
    await this.client.post(path, form.toString(), {
      headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    return {
      path,
      title: path.split('/').pop() || path,
      type: 'page',
      lastModified: new Date().toISOString(),
      properties: { deleted: true },
    };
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
