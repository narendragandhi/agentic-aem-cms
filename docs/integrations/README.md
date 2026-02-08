# Integration Guides

Connect Agentic CMS with your existing tools and workflows.

## Available Integrations

| Integration | Description | Use Cases |
|-------------|-------------|-----------|
| [Slack](slack.md) | Team notifications & conversational UI | Approvals, alerts, commands |
| [Adobe Workfront](workfront.md) | Project & work management | Task automation, creative workflows |
| [GitHub Actions](github-actions.md) | CI/CD for content | Deployment, validation, automation |

## Integration Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    INTEGRATION LAYER                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  External Systems          Integration Hub        AEM        │
│  ┌─────────────┐          ┌───────────┐       ┌─────────┐  │
│  │   Slack     │─────────▶│           │──────▶│         │  │
│  └─────────────┘          │           │       │         │  │
│  ┌─────────────┐          │  Webhook  │       │  Agent  │  │
│  │  Workfront  │─────────▶│  Handler  │──────▶│Orchest- │  │
│  └─────────────┘          │     &     │       │  rator  │  │
│  ┌─────────────┐          │   Event   │       │         │  │
│  │   GitHub    │─────────▶│   Router  │──────▶│         │  │
│  └─────────────┘          │           │       │         │  │
│  ┌─────────────┐          │           │       │         │  │
│  │   Custom    │─────────▶│           │──────▶│         │  │
│  └─────────────┘          └───────────┘       └─────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Common Patterns

### Webhook-Based Integration

Most integrations follow this pattern:

1. **Event Source** - External system triggers event
2. **Webhook Receiver** - Integration layer receives event
3. **Event Router** - Routes to appropriate agent
4. **Agent Execution** - Performs content operation
5. **Callback** - Notifies external system of result

### Authentication Methods

| Method | Use Case | Security Level |
|--------|----------|----------------|
| API Key | Server-to-server | Medium |
| OAuth 2.0 | User context | High |
| JWT | Service accounts | High |
| Webhook Signatures | Event verification | Medium |

## Quick Start

### 1. Choose Integration

Select based on your needs:

- **Slack**: Team collaboration, quick actions
- **Workfront**: Project management, creative ops
- **GitHub Actions**: CI/CD, automation

### 2. Configure Credentials

Store in environment or secrets manager:

```bash
# Common credentials
AGENT_API_URL=https://api.agentic-cms.com
AGENT_API_KEY=your-api-key

# AEM credentials
AEM_AUTHOR_URL=https://author.adobeaemcloud.com
AEM_CLIENT_ID=your-client-id
AEM_CLIENT_SECRET=your-client-secret
```

### 3. Set Up Webhooks

Register your endpoints with the source system:

```javascript
// Generic webhook handler
app.post('/webhooks/:source', async (req, res) => {
  const { source } = req.params;
  const event = req.body;

  // Verify signature
  if (!verifySignature(req, source)) {
    return res.status(401).send('Unauthorized');
  }

  // Route to handler
  await routeEvent(source, event);

  res.status(200).send('OK');
});
```

## Building Custom Integrations

### Integration Template

```javascript
// integrations/custom-system.js

class CustomIntegration {
  constructor(config) {
    this.apiUrl = config.apiUrl;
    this.apiKey = config.apiKey;
  }

  // Receive events from external system
  async handleWebhook(event) {
    const { type, payload } = event;

    switch (type) {
      case 'content.requested':
        return this.handleContentRequest(payload);
      case 'approval.granted':
        return this.handleApproval(payload);
      default:
        console.log(`Unknown event type: ${type}`);
    }
  }

  // Send notifications to external system
  async notify(event) {
    await axios.post(`${this.apiUrl}/events`, event, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
  }

  // Map external data to agent prompts
  async handleContentRequest(payload) {
    const prompt = this.buildPrompt(payload);
    const result = await executeAgent('production', prompt);
    await this.notify({ type: 'content.created', result });
    return result;
  }

  buildPrompt(payload) {
    return `Create ${payload.contentType} at ${payload.path}
      with title "${payload.title}"`;
  }
}

module.exports = CustomIntegration;
```

## Security Best Practices

1. **Verify All Webhooks** - Check signatures before processing
2. **Use HTTPS** - Encrypt all communication
3. **Rotate Secrets** - Regular credential rotation
4. **Audit Logging** - Log all integration events
5. **Rate Limiting** - Protect against abuse
6. **Least Privilege** - Minimal permissions

## Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| 401 Unauthorized | Invalid credentials | Verify API keys |
| Webhook timeout | Slow processing | Use async processing |
| Missing events | Wrong subscription | Check event filters |
| Rate limited | Too many requests | Implement backoff |

### Debug Mode

Enable detailed logging:

```bash
DEBUG=agentic-cms:integrations:* npm start
```

## Support

- [GitHub Issues](https://github.com/narendragandhi/agentic-aem-cms/issues)
- [Discussions](https://github.com/narendragandhi/agentic-aem-cms/discussions)
