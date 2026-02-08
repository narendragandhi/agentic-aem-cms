# Webhook Event Types

Complete reference of all events available for webhook subscriptions.

## Content Events

| Event | Description | Trigger |
|-------|-------------|---------|
| `content.created` | New page or content fragment created | Page/CF creation |
| `content.modified` | Content updated | Save operation |
| `content.published` | Content published to delivery tier | Publish action |
| `content.unpublished` | Content removed from delivery | Unpublish action |
| `content.deleted` | Content permanently deleted | Delete operation |
| `content.moved` | Content path changed | Move/rename |
| `content.versioned` | New version created | Version save |
| `content.restored` | Previous version restored | Version restore |

## Asset Events

| Event | Description | Trigger |
|-------|-------------|---------|
| `asset.uploaded` | New asset uploaded | DAM upload |
| `asset.processed` | Asset processing complete | Rendition generation |
| `asset.metadata.updated` | Metadata changed | Metadata save |
| `asset.published` | Asset published | Publish action |
| `asset.expired` | Asset reached expiry date | Scheduled |
| `asset.tagged` | Tags added/removed | Tagging operation |
| `asset.smart_crop.complete` | Smart crop generated | AI processing |

## Agent Events

| Event | Description | Trigger |
|-------|-------------|---------|
| `agent.task.started` | Agent began processing | Task initiation |
| `agent.task.progress` | Progress update | Batch processing |
| `agent.task.completed` | Agent finished successfully | Task completion |
| `agent.task.failed` | Agent encountered error | Error state |
| `agent.task.cancelled` | Task was cancelled | User cancellation |
| `agent.plan.generated` | Execution plan created | Planning phase |
| `agent.plan.approved` | Plan approved by user | Approval action |

## Workflow Events

| Event | Description | Trigger |
|-------|-------------|---------|
| `workflow.started` | Workflow initiated | Workflow launch |
| `workflow.step.completed` | Workflow step finished | Step transition |
| `workflow.approval.pending` | Awaiting approval | Approval step |
| `workflow.approval.granted` | Approval given | Approve action |
| `workflow.approval.rejected` | Approval denied | Reject action |
| `workflow.completed` | Workflow finished | Final step |
| `workflow.failed` | Workflow error | Error state |

## Governance Events

| Event | Description | Trigger |
|-------|-------------|---------|
| `governance.validation.passed` | Content passed all checks | Validation run |
| `governance.validation.failed` | Content failed checks | Validation run |
| `governance.compliance.alert` | Compliance issue detected | Monitoring |
| `governance.accessibility.issue` | A11y problem found | A11y scan |

## System Events

| Event | Description | Trigger |
|-------|-------------|---------|
| `system.deployment.started` | Code deployment began | Pipeline |
| `system.deployment.completed` | Deployment finished | Pipeline |
| `system.replication.completed` | Content sync finished | Replication |
| `system.index.rebuilt` | Search index updated | Indexing |

## Event Filtering

### Filter by Path

```json
{
  "events": ["content.published"],
  "filters": {
    "path": {
      "startsWith": "/content/mysite/en/products"
    }
  }
}
```

### Filter by User

```json
{
  "events": ["content.modified"],
  "filters": {
    "user": {
      "in": ["editor@company.com", "author@company.com"]
    }
  }
}
```

### Filter by Resource Type

```json
{
  "events": ["content.created"],
  "filters": {
    "resourceType": {
      "equals": "mysite/components/pages/product"
    }
  }
}
```

### Combine Filters

```json
{
  "events": ["content.published", "content.unpublished"],
  "filters": {
    "path": { "startsWith": "/content/mysite" },
    "resourceType": { "in": ["page", "content-fragment"] },
    "excludePath": { "contains": "/test/" }
  }
}
```

## Subscribing to Multiple Events

```bash
curl -X POST https://api.aem-cloud.adobe.com/webhooks \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "name": "content-lifecycle",
    "url": "https://app.com/webhooks",
    "events": [
      "content.created",
      "content.published",
      "content.unpublished",
      "content.deleted"
    ],
    "filters": {
      "path": { "startsWith": "/content/mysite" }
    }
  }'
```

## Wildcard Subscriptions

Subscribe to all events in a category:

```json
{
  "events": ["content.*", "asset.*"]
}
```

Subscribe to everything:

```json
{
  "events": ["*"]
}
```

> **Warning**: Wildcard subscriptions can generate high volume. Use filters to limit scope.
