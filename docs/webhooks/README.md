# Webhook Recipes

This guide provides ready-to-use webhook configurations for integrating the Agentic CMS with external systems.

## Overview

Webhooks enable real-time communication between the Agentic CMS and external systems. When events occur (content published, asset uploaded, workflow completed), the system sends HTTP POST requests to configured endpoints.

## Contents

| Recipe | Description |
|--------|-------------|
| [Event Types](event-types.md) | Complete reference of all webhook events |
| [Content Events](content-events.md) | Page publish, unpublish, modification hooks |
| [Asset Events](asset-events.md) | Asset upload, processing, metadata updates |
| [Agent Events](agent-events.md) | Agent task completion, errors, progress |
| [Workflow Events](workflow-events.md) | Approval flows, state transitions |
| [Security](security.md) | Signature verification, authentication |

## Quick Start

### 1. Register a Webhook

```bash
curl -X POST https://api.aem-cloud.adobe.com/webhooks \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "content-publish-notifications",
    "url": "https://your-app.com/webhooks/aem",
    "events": ["content.published", "content.unpublished"],
    "secret": "your-webhook-secret"
  }'
```

### 2. Receive Events

```javascript
// Express.js webhook handler
app.post('/webhooks/aem', (req, res) => {
  const signature = req.headers['x-aem-signature'];

  if (!verifySignature(req.body, signature, WEBHOOK_SECRET)) {
    return res.status(401).send('Invalid signature');
  }

  const event = req.body;
  console.log(`Received: ${event.type}`, event.payload);

  res.status(200).send('OK');
});
```

### 3. Verify Signatures

```javascript
const crypto = require('crypto');

function verifySignature(payload, signature, secret) {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(`sha256=${expected}`)
  );
}
```

## Event Payload Structure

All webhook events follow this structure:

```json
{
  "id": "evt_abc123",
  "type": "content.published",
  "timestamp": "2024-03-15T10:30:00Z",
  "source": "aem-author",
  "payload": {
    "path": "/content/mysite/en/homepage",
    "resourceType": "mysite/components/page",
    "user": "admin@adobe.com",
    "metadata": {}
  },
  "context": {
    "environment": "production",
    "programId": "12345",
    "environmentId": "67890"
  }
}
```

## Retry Policy

Failed webhook deliveries are retried with exponential backoff:

| Attempt | Delay |
|---------|-------|
| 1 | Immediate |
| 2 | 1 minute |
| 3 | 5 minutes |
| 4 | 30 minutes |
| 5 | 2 hours |

After 5 failed attempts, the event is moved to a dead-letter queue and an alert is triggered.

## Best Practices

1. **Always verify signatures** - Never trust unverified payloads
2. **Respond quickly** - Return 200 within 5 seconds, process async
3. **Handle duplicates** - Use `event.id` for idempotency
4. **Monitor delivery** - Track success/failure rates
5. **Use HTTPS** - Webhook URLs must use TLS 1.2+
