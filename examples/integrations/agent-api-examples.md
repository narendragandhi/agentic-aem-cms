# Agent API Integration Examples

Code examples for integrating with AEM AI Agents via the REST API.

## Authentication

### Get Access Token

```javascript
// Node.js example using Adobe IMS
const axios = require('axios');

async function getAccessToken() {
  const response = await axios.post(
    'https://ims-na1.adobelogin.com/ims/token/v3',
    new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.ADOBE_CLIENT_ID,
      client_secret: process.env.ADOBE_CLIENT_SECRET,
      scope: 'aem.agent.execute,aem.content.write'
    }),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );

  return response.data.access_token;
}
```

### Python Authentication

```python
import requests
import os

def get_access_token():
    response = requests.post(
        'https://ims-na1.adobelogin.com/ims/token/v3',
        data={
            'grant_type': 'client_credentials',
            'client_id': os.environ['ADOBE_CLIENT_ID'],
            'client_secret': os.environ['ADOBE_CLIENT_SECRET'],
            'scope': 'aem.agent.execute,aem.content.write'
        }
    )
    return response.json()['access_token']
```

## Experience Production Agent

### Create Page

```javascript
async function createPage(accessToken, prompt, options = {}) {
  const response = await axios.post(
    `${AEM_HOST}/api/agent/experience-production/execute`,
    {
      prompt,
      context: {
        contentPath: options.contentPath || '/content/mysite/en',
        template: options.template
      },
      options: {
        dryRun: options.dryRun || false,
        requireApproval: options.requireApproval || true
      }
    },
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-api-key': process.env.ADOBE_API_KEY
      }
    }
  );

  return response.data;
}

// Usage
const result = await createPage(
  token,
  'Create a landing page for the summer campaign with hero, features grid, and CTA sections',
  {
    contentPath: '/content/mysite/en/campaigns',
    template: '/conf/mysite/settings/wcm/templates/landing-page',
    requireApproval: true
  }
);

console.log(`Operation ID: ${result.operationId}`);
console.log(`Preview URL: ${result.previewUrl}`);
```

### Bulk Content Update

```python
import requests

def bulk_update_content(access_token, prompt, paths, dry_run=True):
    response = requests.post(
        f'{AEM_HOST}/api/agent/experience-production/bulk',
        json={
            'prompt': prompt,
            'paths': paths,
            'options': {
                'dryRun': dry_run,
                'batchSize': 50,
                'continueOnError': True
            }
        },
        headers={
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json',
            'x-api-key': ADOBE_API_KEY
        }
    )
    return response.json()

# Usage
result = bulk_update_content(
    token,
    'Add the new disclaimer component to the footer section',
    ['/content/mysite/en/products/*'],
    dry_run=False
)

print(f"Updated {result['successCount']} pages")
print(f"Errors: {result['errorCount']}")
```

## Discovery Agent

### Semantic Search

```javascript
async function searchContent(accessToken, query, filters = {}) {
  const response = await axios.post(
    `${AEM_HOST}/api/agent/discovery/search`,
    {
      query,
      filters: {
        type: filters.type || ['page', 'fragment'],
        path: filters.path || '/content/mysite',
        modified: filters.modified
      },
      options: {
        limit: filters.limit || 20,
        offset: filters.offset || 0,
        highlight: true,
        facets: ['tag', 'template', 'author']
      }
    },
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-api-key': process.env.ADOBE_API_KEY
      }
    }
  );

  return response.data;
}

// Usage
const results = await searchContent(
  token,
  'product documentation about APIs',
  {
    type: ['page'],
    path: '/content/mysite/en/docs',
    modified: '>2024-01-01',
    limit: 10
  }
);

results.results.forEach(item => {
  console.log(`${item.title} - ${item.path}`);
  console.log(`  Score: ${item.score}`);
  console.log(`  Excerpt: ${item.excerpt}`);
});
```

### Content Gap Analysis

```python
def analyze_content_gaps(access_token, content_path, topic_area):
    response = requests.post(
        f'{AEM_HOST}/api/agent/discovery/analyze',
        json={
            'type': 'gap-analysis',
            'path': content_path,
            'topic': topic_area,
            'options': {
                'compareWithCompetitors': True,
                'includeSearchData': True
            }
        },
        headers={
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json',
            'x-api-key': ADOBE_API_KEY
        }
    )
    return response.json()

# Usage
gaps = analyze_content_gaps(
    token,
    '/content/mysite/en/docs',
    'API documentation'
)

print("Missing Topics:")
for gap in gaps['missingTopics']:
    print(f"  - {gap['topic']}: {gap['searchVolume']} monthly searches")
```

## Content Optimization Agent

### Create A/B Test

```javascript
async function createABTest(accessToken, testConfig) {
  const response = await axios.post(
    `${AEM_HOST}/api/agent/content-optimization/experiment`,
    {
      name: testConfig.name,
      targetPath: testConfig.targetPath,
      component: testConfig.component,
      variants: testConfig.variants,
      goals: testConfig.goals,
      options: {
        duration: testConfig.duration || '14 days',
        confidenceLevel: testConfig.confidence || 95,
        autoStopWinner: true
      }
    },
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-api-key': process.env.ADOBE_API_KEY
      }
    }
  );

  return response.data;
}

// Usage
const test = await createABTest(token, {
  name: 'Homepage Hero Test Q1',
  targetPath: '/content/mysite/en',
  component: 'hero',
  variants: [
    {
      name: 'control',
      weight: 50,
      content: 'Transform Your Business with AI'
    },
    {
      name: 'challenger',
      weight: 50,
      content: 'Boost Productivity 40% with AI-Powered Tools'
    }
  ],
  goals: [
    { name: 'cta-clicks', type: 'click', selector: '.hero-cta' },
    { name: 'conversion', type: 'pageview', path: '/thank-you' }
  ]
});

console.log(`Test created: ${test.experimentId}`);
console.log(`Status: ${test.status}`);
```

### Image Optimization

```python
def optimize_images(access_token, dam_path, options=None):
    if options is None:
        options = {}

    response = requests.post(
        f'{AEM_HOST}/api/agent/content-optimization/images',
        json={
            'path': dam_path,
            'operations': {
                'smartCrop': options.get('smartCrop', True),
                'formatConversion': options.get('formats', ['webp']),
                'responsiveWidths': options.get('widths', [320, 640, 960, 1280, 1920]),
                'quality': options.get('quality', 80)
            },
            'options': {
                'preserveOriginals': True,
                'updateReferences': True
            }
        },
        headers={
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json',
            'x-api-key': ADOBE_API_KEY
        }
    )
    return response.json()

# Usage
result = optimize_images(
    token,
    '/content/dam/mysite/products',
    {
        'smartCrop': True,
        'formats': ['webp', 'avif'],
        'quality': 85
    }
)

print(f"Optimized {result['processedCount']} images")
print(f"Bandwidth savings: {result['savingsPercent']}%")
```

## Governance Agent

### Run Compliance Audit

```javascript
async function runComplianceAudit(accessToken, auditConfig) {
  const response = await axios.post(
    `${AEM_HOST}/api/agent/governance/audit`,
    {
      path: auditConfig.path,
      checks: auditConfig.checks || ['brand', 'accessibility', 'metadata', 'legal'],
      options: {
        wcagLevel: auditConfig.wcagLevel || 'AA',
        autoFix: auditConfig.autoFix || false,
        reportFormat: 'detailed'
      }
    },
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-api-key': process.env.ADOBE_API_KEY
      }
    }
  );

  return response.data;
}

// Usage
const audit = await runComplianceAudit(token, {
  path: '/content/mysite/en/campaigns/q2',
  checks: ['brand', 'accessibility'],
  wcagLevel: 'AA',
  autoFix: false
});

console.log(`Compliance Score: ${audit.score}/100`);
console.log(`Issues Found: ${audit.issues.length}`);

audit.issues.forEach(issue => {
  console.log(`- [${issue.severity}] ${issue.message}`);
  console.log(`  Path: ${issue.path}`);
  console.log(`  Auto-fix available: ${issue.autoFixAvailable}`);
});
```

## Webhook Integration

### Register Webhook

```javascript
async function registerWebhook(accessToken, webhookConfig) {
  const response = await axios.post(
    `${AEM_HOST}/api/agent/webhooks`,
    {
      name: webhookConfig.name,
      url: webhookConfig.url,
      events: webhookConfig.events,
      secret: webhookConfig.secret,
      options: {
        retryCount: 3,
        retryDelay: 60
      }
    },
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-api-key': process.env.ADOBE_API_KEY
      }
    }
  );

  return response.data;
}

// Usage
const webhook = await registerWebhook(token, {
  name: 'Content Updates Notifier',
  url: 'https://myapp.example.com/webhooks/aem',
  events: [
    'agent.operation.completed',
    'agent.operation.failed',
    'content.published'
  ],
  secret: process.env.WEBHOOK_SECRET
});
```

### Webhook Handler (Express.js)

```javascript
const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());

app.post('/webhooks/aem', (req, res) => {
  // Verify webhook signature
  const signature = req.headers['x-aem-signature'];
  const payload = JSON.stringify(req.body);
  const expectedSignature = crypto
    .createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(payload)
    .digest('hex');

  if (signature !== expectedSignature) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  // Handle the event
  const { event, data } = req.body;

  switch (event) {
    case 'agent.operation.completed':
      console.log(`Operation ${data.operationId} completed`);
      console.log(`Path: ${data.path}`);
      // Notify team, update external systems, etc.
      break;

    case 'agent.operation.failed':
      console.error(`Operation ${data.operationId} failed: ${data.error}`);
      // Alert team, create incident, etc.
      break;

    case 'content.published':
      console.log(`Content published: ${data.path}`);
      // Trigger cache invalidation, notify CDN, etc.
      break;
  }

  res.json({ received: true });
});

app.listen(3000);
```

## Error Handling

### Retry with Exponential Backoff

```javascript
async function executeWithRetry(fn, maxRetries = 3, baseDelay = 1000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) throw error;

      // Check if error is retryable
      const isRetryable = [429, 500, 502, 503, 504].includes(error.response?.status);
      if (!isRetryable) throw error;

      // Exponential backoff with jitter
      const delay = baseDelay * Math.pow(2, attempt - 1) + Math.random() * 1000;
      console.log(`Attempt ${attempt} failed, retrying in ${Math.round(delay)}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

// Usage
const result = await executeWithRetry(() =>
  createPage(token, 'Create a landing page...', options)
);
```

## Rate Limiting

```javascript
class RateLimiter {
  constructor(requestsPerMinute = 60) {
    this.tokens = requestsPerMinute;
    this.maxTokens = requestsPerMinute;
    this.lastRefill = Date.now();
  }

  async acquire() {
    // Refill tokens
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const tokensToAdd = (elapsed / 60000) * this.maxTokens;
    this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
    this.lastRefill = now;

    // Wait if no tokens available
    if (this.tokens < 1) {
      const waitTime = (1 - this.tokens) * (60000 / this.maxTokens);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.tokens = 0;
    } else {
      this.tokens -= 1;
    }
  }
}

// Usage
const rateLimiter = new RateLimiter(60);

async function rateLimitedRequest(fn) {
  await rateLimiter.acquire();
  return fn();
}
```
