# Content Event Webhook Recipes

Practical recipes for handling content lifecycle events.

## Recipe 1: Slack Notification on Publish

Notify a Slack channel when content is published.

### Webhook Configuration

```json
{
  "name": "slack-publish-notifications",
  "url": "https://your-app.com/webhooks/slack-notify",
  "events": ["content.published"],
  "filters": {
    "path": { "startsWith": "/content/mysite/en" }
  }
}
```

### Handler (Node.js)

```javascript
const axios = require('axios');

app.post('/webhooks/slack-notify', async (req, res) => {
  const { payload, context } = req.body;

  const message = {
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `:rocket: *Content Published*\n• Path: \`${payload.path}\`\n• By: ${payload.user}\n• Environment: ${context.environment}`
        }
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: 'View Page' },
            url: `https://publish.mysite.com${payload.path}.html`
          },
          {
            type: 'button',
            text: { type: 'plain_text', text: 'Edit in AEM' },
            url: `https://author.mysite.com/editor.html${payload.path}`
          }
        ]
      }
    ]
  };

  await axios.post(process.env.SLACK_WEBHOOK_URL, message);
  res.status(200).send('OK');
});
```

---

## Recipe 2: CDN Cache Invalidation

Automatically purge CDN cache when content changes.

### Webhook Configuration

```json
{
  "name": "cdn-cache-invalidation",
  "url": "https://your-app.com/webhooks/cdn-purge",
  "events": ["content.published", "content.unpublished"],
  "filters": {
    "path": { "startsWith": "/content/mysite" }
  }
}
```

### Handler (Node.js + Fastly)

```javascript
const Fastly = require('fastly');

const fastly = new Fastly(process.env.FASTLY_API_KEY);

app.post('/webhooks/cdn-purge', async (req, res) => {
  const { payload } = req.body;

  // Convert AEM path to public URL
  const publicUrl = convertToPublicUrl(payload.path);

  try {
    // Purge specific URL
    await fastly.purge(process.env.FASTLY_SERVICE_ID, publicUrl);

    // Also purge related URLs (navigation, sitemap)
    await fastly.softPurge(process.env.FASTLY_SERVICE_ID, '/navigation.json');

    console.log(`Purged: ${publicUrl}`);
    res.status(200).send('OK');
  } catch (error) {
    console.error('CDN purge failed:', error);
    res.status(500).send('Purge failed');
  }
});

function convertToPublicUrl(aemPath) {
  return aemPath
    .replace('/content/mysite/en', '')
    .replace('/jcr:content', '') + '.html';
}
```

### Handler (Cloudflare)

```javascript
const Cloudflare = require('cloudflare');

const cf = new Cloudflare({ token: process.env.CF_API_TOKEN });

app.post('/webhooks/cdn-purge', async (req, res) => {
  const { payload } = req.body;
  const publicUrl = `https://www.mysite.com${convertToPublicUrl(payload.path)}`;

  await cf.zones.purgeCache(process.env.CF_ZONE_ID, {
    files: [publicUrl]
  });

  res.status(200).send('OK');
});
```

---

## Recipe 3: Search Index Update

Update external search index when content changes.

### Webhook Configuration

```json
{
  "name": "search-index-sync",
  "url": "https://your-app.com/webhooks/search-index",
  "events": ["content.published", "content.unpublished", "content.deleted"],
  "filters": {
    "resourceType": {
      "in": [
        "mysite/components/pages/article",
        "mysite/components/pages/product"
      ]
    }
  }
}
```

### Handler (Algolia)

```javascript
const algoliasearch = require('algoliasearch');

const client = algoliasearch(
  process.env.ALGOLIA_APP_ID,
  process.env.ALGOLIA_API_KEY
);
const index = client.initIndex('content');

app.post('/webhooks/search-index', async (req, res) => {
  const { type, payload } = req.body;

  switch (type) {
    case 'content.published':
      // Fetch full content and index
      const content = await fetchAEMContent(payload.path);
      await index.saveObject({
        objectID: payload.path,
        title: content.title,
        description: content.description,
        body: content.bodyText,
        url: convertToPublicUrl(payload.path),
        publishedAt: new Date().toISOString()
      });
      break;

    case 'content.unpublished':
    case 'content.deleted':
      await index.deleteObject(payload.path);
      break;
  }

  res.status(200).send('OK');
});
```

### Handler (Elasticsearch)

```javascript
const { Client } = require('@elastic/elasticsearch');

const elastic = new Client({ node: process.env.ELASTICSEARCH_URL });

app.post('/webhooks/search-index', async (req, res) => {
  const { type, payload } = req.body;

  if (type === 'content.published') {
    const content = await fetchAEMContent(payload.path);
    await elastic.index({
      index: 'content',
      id: payload.path,
      body: {
        title: content.title,
        description: content.description,
        content: content.bodyText,
        path: payload.path,
        publishedAt: new Date()
      }
    });
  } else {
    await elastic.delete({
      index: 'content',
      id: payload.path
    });
  }

  res.status(200).send('OK');
});
```

---

## Recipe 4: Analytics Event Tracking

Track content events in analytics platform.

### Webhook Configuration

```json
{
  "name": "analytics-tracking",
  "url": "https://your-app.com/webhooks/analytics",
  "events": ["content.published", "content.modified", "content.created"]
}
```

### Handler (Mixpanel)

```javascript
const Mixpanel = require('mixpanel');

const mixpanel = Mixpanel.init(process.env.MIXPANEL_TOKEN);

app.post('/webhooks/analytics', async (req, res) => {
  const { type, payload, timestamp } = req.body;

  mixpanel.track('Content Event', {
    event_type: type,
    content_path: payload.path,
    content_type: payload.resourceType,
    author: payload.user,
    time: new Date(timestamp).getTime() / 1000,
    distinct_id: payload.user
  });

  res.status(200).send('OK');
});
```

---

## Recipe 5: Translation Trigger

Automatically queue content for translation when published.

### Webhook Configuration

```json
{
  "name": "translation-queue",
  "url": "https://your-app.com/webhooks/translate",
  "events": ["content.published"],
  "filters": {
    "path": { "startsWith": "/content/mysite/en" },
    "metadata.requiresTranslation": { "equals": true }
  }
}
```

### Handler

```javascript
const Queue = require('bull');
const translationQueue = new Queue('translation', process.env.REDIS_URL);

app.post('/webhooks/translate', async (req, res) => {
  const { payload } = req.body;

  // Get target languages from site config
  const targetLanguages = ['de', 'fr', 'es', 'ja'];

  for (const lang of targetLanguages) {
    await translationQueue.add({
      sourcePath: payload.path,
      sourceLanguage: 'en',
      targetLanguage: lang,
      priority: payload.metadata.priority || 'normal'
    });
  }

  console.log(`Queued ${targetLanguages.length} translation jobs for ${payload.path}`);
  res.status(200).send('OK');
});
```

---

## Recipe 6: Backup on Modify

Create backup before significant content changes.

### Handler

```javascript
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const s3 = new S3Client({ region: 'us-east-1' });

app.post('/webhooks/backup', async (req, res) => {
  const { type, payload, timestamp } = req.body;

  // Only backup on modify (before changes are applied)
  if (type !== 'content.modified') {
    return res.status(200).send('Skipped');
  }

  // Fetch current content
  const content = await fetchAEMContent(payload.path);

  // Store in S3
  const key = `backups${payload.path}/${timestamp}.json`;
  await s3.send(new PutObjectCommand({
    Bucket: process.env.BACKUP_BUCKET,
    Key: key,
    Body: JSON.stringify(content),
    ContentType: 'application/json',
    Metadata: {
      'aem-path': payload.path,
      'modified-by': payload.user,
      'timestamp': timestamp
    }
  }));

  res.status(200).send('OK');
});
```
