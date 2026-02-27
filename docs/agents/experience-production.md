# Experience Production Agent

> High-volume content creation, updates, and management powered by AI

## Overview

The Experience Production Agent is designed for **high-volume content operations** within Adobe Experience Manager. It understands natural language prompts and executes complex content creation workflows autonomously.

## Key Capabilities

| Capability | Description |
|------------|-------------|
| Content Creation | Generate pages, components, and content fragments from prompts |
| Bulk Updates | Mass content modifications across sites |
| Template Application | Apply templates and styling consistently |
| Form Generation | Create adaptive forms from requirements |
| Translation Prep | Prepare content for localization workflows |

## Use Cases

### 1. Page Creation from Natural Language

```
User: "Create a product landing page for the new iPhone 15 Pro using
       our standard product template with hero, specs, and CTA sections"

Agent: ✓ Created page at /content/mysite/en/products/iphone-15-pro
       ✓ Applied product-landing template
       ✓ Added hero component with placeholder
       ✓ Added specifications grid
       ✓ Added CTA component
       → Ready for content review
```

### 2. Bulk Content Updates

```
User: "Update all product pages under /content/mysite/en/products
       to include the new disclaimer component in the footer"

Agent: ✓ Scanning product pages (found 147 pages)
       ✓ Analyzing page structure
       ✓ Adding disclaimer component to each page
       ✓ Updated 147 pages successfully
       → Changes ready for preview
```

### 3. Adaptive Form Generation

```
User: "Create a contact form with name, email, phone, and message fields.
       Add validation for email format and make phone optional."

Agent: ✓ Created adaptive form at /content/forms/contact-us
       ✓ Added text field: Name (required)
       ✓ Added email field with format validation
       ✓ Added phone field (optional)
       ✓ Added text area: Message
       ✓ Added submit button with thank you redirect
       → Form ready for testing
```

### 4. Content Fragment Management

```
User: "Create 5 article content fragments for the blog using the
       Article model with titles from this list: [titles]"

Agent: ✓ Located Article content fragment model
       ✓ Created fragment: /content/dam/mysite/fragments/article-1
       ✓ Created fragment: /content/dam/mysite/fragments/article-2
       ✓ Created fragment: /content/dam/mysite/fragments/article-3
       ✓ Created fragment: /content/dam/mysite/fragments/article-4
       ✓ Created fragment: /content/dam/mysite/fragments/article-5
       → All fragments created with metadata
```

## Prompt Examples

### Page Operations

```
"Create a new page under /content/mysite/en/about called 'Our Team'
 using the content-page template"

"Duplicate the homepage and create a campaign version at
 /content/mysite/en/campaigns/summer-2024"

"Delete all pages under /content/mysite/en/archive that haven't
 been modified in the last 2 years"
```

### Component Operations

```
"Add a carousel component to the homepage hero section with
 5 slides for the holiday campaign"

"Replace all instances of the legacy-button component with
 the new cta-button component across the site"

"Update the footer component on all pages to include the
 new social media links"
```

### Content Fragment Operations

```
"Create a new content fragment model called 'Product' with
 fields: name, description, price, image, and category"

"Export all FAQ content fragments to JSON format"

"Update the 'author' field in all blog article fragments
 to 'Marketing Team'"
```

## Integration Points

### Jira Integration

```yaml
# Workflow: Jira ticket triggers content creation
trigger: jira.ticket.created
conditions:
  - project: CONTENT
  - type: Content Request
actions:
  - agent: experience-production
    prompt: "Create content as described in ticket: ${ticket.description}"
    output:
      - update_ticket: true
      - attach_preview_link: true
```

### Workfront Integration

```yaml
# Workflow: Workfront task completion triggers publish
trigger: workfront.task.completed
conditions:
  - project_type: Campaign
  - task_name: Content Approved
actions:
  - agent: experience-production
    prompt: "Publish approved content at ${task.content_path}"
```

## Configuration

### Agent Settings

```json
{
  "agent": "experience-production",
  "settings": {
    "defaultTemplate": "/conf/mysite/settings/wcm/templates/content-page",
    "contentRoot": "/content/mysite",
    "damRoot": "/content/dam/mysite",
    "requireApproval": {
      "publish": true,
      "delete": true,
      "bulkOperations": true
    },
    "maxBulkOperations": 500,
    "previewEnvironment": "https://preview.mysite.com"
  }
}
```

### Permissions

The agent operates with the permissions of the authenticated user. Required permissions:

| Operation | Required Permission |
|-----------|-------------------|
| Create Page | `jcr:addChildNodes` on parent |
| Modify Page | `jcr:modifyProperties` on page |
| Delete Page | `jcr:removeNode` on page |
| Publish | Replication agent access |
| DAM Operations | DAM User group membership |

## Guardrails

1. **Production Protection**: Cannot directly modify production without approval
2. **Bulk Limits**: Maximum 500 items per bulk operation
3. **Path Restrictions**: Only operates within configured content roots
4. **Audit Trail**: All operations logged with user context
5. **Rollback Support**: Maintains version history for undo capability

## Error Handling

```
User: "Delete all content under /content"

Agent: ⚠ Operation blocked: Cannot delete content root paths
       ℹ Specify a more specific path within your content root
       ℹ Example: /content/mysite/en/archive
```

```
User: "Update 1000 pages with new header"

Agent: ⚠ Bulk operation exceeds limit (500 items)
       ℹ Would you like to:
       1. Process in batches of 500
       2. Narrow the scope with filters
       3. Request limit increase from admin
```

## API Reference

### REST Endpoints

```
POST /api/agent/experience-production/execute
Content-Type: application/json

{
  "prompt": "Create a landing page for Q2 campaign",
  "context": {
    "contentPath": "/content/mysite/en/campaigns",
    "template": "/conf/mysite/settings/wcm/templates/landing-page"
  },
  "options": {
    "dryRun": false,
    "requireApproval": true
  }
}
```

### Response

```json
{
  "status": "pending_approval",
  "operationId": "op-12345",
  "summary": {
    "action": "create_page",
    "path": "/content/mysite/en/campaigns/q2-2024",
    "components": ["hero", "feature-grid", "cta"]
  },
  "previewUrl": "https://preview.mysite.com/en/campaigns/q2-2024",
  "approvalUrl": "https://aem.mysite.com/approve/op-12345"
}
```

## Advanced Use Cases

### 5. Component Regression Testing

```
User: "Run regression tests on the navigation component across all page templates"

Agent: Component Regression: Navigation
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Templates Tested: 12
       Pages Scanned: 234

       Test Results:
       ┌─────────────────────┬────────┬────────┬────────┐
       │ Template            │ Render │ Link   │ Mobile │
       ├─────────────────────┼────────┼────────┼────────┤
       │ content-page        │ ✓ Pass │ ✓ Pass │ ✓ Pass │
       │ landing-page        │ ✓ Pass │ ✓ Pass │ ✓ Pass │
       │ product-page        │ ✓ Pass │ ✓ Pass │ ⚠ Fail │
       │ article-page        │ ✓ Pass │ ✓ Pass │ ✓ Pass │
       │ campaign-page       │ ✓ Pass │ ⚠ Fail │ ✓ Pass │
       └─────────────────────┴────────┴────────┴────────┘

       Failures:
       • product-page: Mobile menu breaks at 320px viewport
       • campaign-page: 2 broken links detected

       → Generate test report? [Y/N]
```

### 6. Workflow-Triggered Content Updates

```
Trigger: Webhook received from external CMS

Agent: External Content Sync
       ━━━━━━━━━━━━━━━━━━━━━━

       Source: headless-cms/api/products
       Payload: 45 updated products

       Processing:
       ✓ Fetched 45 product updates
       ✓ Compared with existing content
       ✓ Identified 12 changed products

       Changes:
       • 8 products: Price updates
       • 3 products: Description changes
       • 1 product: New variant added

       Update Strategy:
       → Update Content Fragments directly (recommended)
       → Create workflow for approval

       Selected: Direct update
       ✓ Updated 12 Content Fragments
       ✓ Published to EDS
       → Time: 4.2 seconds
```

### 7. Content Scaffolding from Data Sources

```
User: "Generate product pages from this CSV data"

Agent: Content Scaffolding from CSV
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Source: /tmp/products导入.csv
       Records: 156

       CSV Structure:
       • sku, name, price, category, description, image

       Template: /conf/mysite/templates/product-page
       Content Root: /content/mysite/en/products

       Generation Plan:
       → 156 pages to create
       → 156 Content Fragments to create
       → Asset mapping to verify

       Processing (batch 1/4):
       ✓ Created 39 product pages
       ✓ Created 39 Content Fragments
       ✓ Linked 35 images from DAM
       ⚠ 4 images not found: products/image_*.jpg

       Summary:
       • Created: 156 pages
       • Created: 156 Content Fragments
       • Warnings: 4 missing images

       → Continue with remaining batches?
```

### 8. Content Version Comparison

```
User: "Compare the homepage between version 2.1 and current"

Agent: Version Comparison: Homepage
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Version 2.1: /content/mysite/en/jcr:versions/v2.1
       Current: /content/mysite/en (published)

       Component Changes:
       ┌─────────────────┬─────────┬─────────┬──────────┐
       │ Component       │ v2.1    │ Current │ Change   │
       ├─────────────────┼─────────┼─────────┼──────────┤
       │ hero            │ v1.2    │ v1.3    │ Modified │
       │ navigation      │ v2.0    │ v2.0    │ No change│
       │ feature-grid    │ -       │ v1.0    │ Added    │
       │ promo-banner    │ v1.1    │ -       │ Removed  │
       │ footer          │ v1.4    │ v1.5    │ Modified │
       └─────────────────┴─────────┴─────────┴──────────┘

       Content Changes:
       • Hero title: "Welcome" → "Welcome Back"
       • Hero CTA: "Learn More" → "Get Started"
       • Feature grid: 3 features → 4 features
       • Promo banner: Removed

       → Revert to v2.1? [Y/N]
```

### 9. AEM to Headless Sync

```
User: "Set up bidirectional sync between AEM Content Fragments and our mobile app API"

Agent: Headless Sync Configuration
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━

       AEM Source:
       • Content Fragments: /content/dam/mysite/fragments
       • Models: Product, Article, Author
       • Delivery API: /graphql/execute.json

       Target:
       • Mobile API: https://api.example.com/v1
       • Format: JSON (REST)
       • Auth: API Key

       Sync Configuration:
       ┌─────────────────┬────────────┬─────────────┐
       │ Model           │ AEM → API  │ API → AEM   │
       ├─────────────────┼────────────┼─────────────┤
       │ Product         │ Webhook    │ Scheduled   │
       │ Article         │ Webhook    │ -           │
       │ Author          │ Scheduled  │ -           │
       └─────────────────┴────────────┴─────────────┘

       Webhook Config:
       • AEM → API: POST on content publish
       • Sync interval: 5 minutes

       → Create sync configuration? [Y/N]
```

## Best Practices

1. **Be Specific**: Include paths, templates, and component names in prompts
2. **Use Preview**: Always review changes in preview before publishing
3. **Batch Operations**: For large updates, let the agent batch automatically
4. **Version Control**: Enable versioning for critical content paths
5. **Test First**: Use dry-run mode for complex operations

## Related Agents

- [Content Optimization Agent](content-optimization.md) - Optimize created content
- [Governance Agent](governance.md) - Validate brand compliance
- [Discovery Agent](discovery.md) - Find content to update

## Resources

- [AI in AEM](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/ai-in-aem/home)
- [Agent Orchestrator](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/ai-in-aem/agent-orchestrator)
- [Beta Program](mailto:aemagentsteam@adobe.com)
