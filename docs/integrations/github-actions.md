# GitHub Actions Integration Guide

Automate content operations with GitHub Actions for CI/CD-style content management.

## Overview

GitHub Actions integration enables:
- Content deployment pipelines
- Automated content validation
- Preview environment management
- Content-as-code workflows
- Scheduled content operations

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                 GITHUB ACTIONS INTEGRATION                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │   GitHub    │────▶│   Actions   │────▶│ Orchestrator│   │
│  │   Repo      │◀────│   Runner    │◀────│             │   │
│  └─────────────┘     └─────────────┘     └─────────────┘   │
│         │                   │                    │          │
│         ▼                   ▼                    ▼          │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  Content    │     │  Workflows  │     │    AEM      │   │
│  │  Files      │     │  & Jobs     │     │   Publish   │   │
│  └─────────────┘     └─────────────┘     └─────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Setup

### 1. Repository Secrets

```yaml
# Add these secrets to your repository
# Settings → Secrets and variables → Actions

AEM_AUTHOR_URL: https://author-p12345-e67890.adobeaemcloud.com
AEM_PUBLISH_URL: https://publish-p12345-e67890.adobeaemcloud.com
AEM_CLIENT_ID: your-client-id
AEM_CLIENT_SECRET: your-client-secret
AEM_IMS_ORG: your-org@AdobeOrg
AGENT_API_URL: https://api.agentic-cms.com
AGENT_API_KEY: your-agent-api-key
```

### 2. Workflow Directory Structure

```
.github/
├── workflows/
│   ├── content-deploy.yml      # Deploy content changes
│   ├── content-validate.yml    # Validate on PR
│   ├── scheduled-tasks.yml     # Scheduled operations
│   └── preview-deploy.yml      # Preview environments
├── actions/
│   └── aem-agent/
│       ├── action.yml          # Custom action definition
│       └── index.js            # Action code
└── CODEOWNERS                  # Content approval rules
```

## Workflows

### Content Deployment Pipeline

```yaml
# .github/workflows/content-deploy.yml
name: Deploy Content

on:
  push:
    branches: [main]
    paths:
      - 'content/**'
  workflow_dispatch:
    inputs:
      path:
        description: 'Content path to deploy'
        required: false
        default: '/content'

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Validate Content Structure
        run: |
          # Validate JSON/YAML content files
          npm install -g ajv-cli
          ajv validate -s schemas/page.json -d "content/**/*.json"

      - name: Run Content Linting
        run: |
          # Check for common issues
          npm run lint:content

  deploy:
    needs: validate
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Get Changed Files
        id: changed
        uses: tj-actions/changed-files@v40
        with:
          files: content/**

      - name: Deploy to AEM
        if: steps.changed.outputs.any_changed == 'true'
        env:
          AEM_AUTHOR_URL: ${{ secrets.AEM_AUTHOR_URL }}
          AEM_CLIENT_ID: ${{ secrets.AEM_CLIENT_ID }}
          AEM_CLIENT_SECRET: ${{ secrets.AEM_CLIENT_SECRET }}
        run: |
          # Get access token
          TOKEN=$(curl -s -X POST "https://ims-na1.adobelogin.com/ims/token/v3" \
            -d "grant_type=client_credentials" \
            -d "client_id=$AEM_CLIENT_ID" \
            -d "client_secret=$AEM_CLIENT_SECRET" \
            -d "scope=AdobeID,openid,aem.publish" | jq -r '.access_token')

          # Deploy each changed file
          for file in ${{ steps.changed.outputs.all_changed_files }}; do
            echo "Deploying: $file"
            curl -X POST "$AEM_AUTHOR_URL/api/content/deploy" \
              -H "Authorization: Bearer $TOKEN" \
              -H "Content-Type: application/json" \
              -d @"$file"
          done

      - name: Trigger Agent Validation
        uses: ./.github/actions/aem-agent
        with:
          prompt: |
            Validate recently deployed content:
            - Check all links are valid
            - Verify images load correctly
            - Run accessibility scan
            Report any issues found.
          agent: governance
```

### Content Validation on PR

```yaml
# .github/workflows/content-validate.yml
name: Validate Content PR

on:
  pull_request:
    paths:
      - 'content/**'

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Schema Validation
        run: |
          npm install
          npm run validate:schema

      - name: Preview Deploy
        id: preview
        uses: ./.github/actions/aem-agent
        with:
          prompt: |
            Deploy preview for PR #${{ github.event.pull_request.number }}
            Content changes:
            ${{ steps.changed.outputs.all_changed_files }}

            Create preview environment and return URL.
          agent: production

      - name: Run Governance Checks
        uses: ./.github/actions/aem-agent
        with:
          prompt: |
            Run full governance validation on preview:
            ${{ steps.preview.outputs.preview_url }}

            Check:
            - Brand compliance
            - Accessibility (WCAG 2.1 AA)
            - SEO requirements
            - Link validation

            Format results as GitHub check annotations.
          agent: governance

      - name: Comment Preview URL
        uses: actions/github-script@v7
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: `## Preview Ready 🚀

              **Preview URL:** ${{ steps.preview.outputs.preview_url }}

              ### Validation Results
              ${{ steps.governance.outputs.report }}

              ---
              _Deployed by Agentic CMS_`
            })
```

### Scheduled Content Operations

```yaml
# .github/workflows/scheduled-tasks.yml
name: Scheduled Content Operations

on:
  schedule:
    # Run daily at 6 AM UTC
    - cron: '0 6 * * *'
  workflow_dispatch:

jobs:
  content-audit:
    runs-on: ubuntu-latest
    steps:
      - name: Run Daily Content Audit
        uses: ./.github/actions/aem-agent
        with:
          prompt: |
            Run daily content audit:
            1. Find pages with broken links
            2. Identify images missing alt text
            3. Check for expired content
            4. Find drafts older than 30 days

            Generate report and save to /reports/daily-audit.md
          agent: discovery

      - name: Archive Report
        run: |
          DATE=$(date +%Y-%m-%d)
          mkdir -p reports/archive
          mv reports/daily-audit.md reports/archive/audit-$DATE.md
          git add reports/
          git commit -m "Add daily audit report for $DATE"
          git push

  expiry-check:
    runs-on: ubuntu-latest
    steps:
      - name: Check Expiring Content
        uses: ./.github/actions/aem-agent
        with:
          prompt: |
            Find all content expiring in the next 7 days.
            For each:
            - Notify content owner
            - Create Jira ticket for review
            - Add to expiring-content report
          agent: discovery

  performance-optimization:
    runs-on: ubuntu-latest
    if: github.event.schedule == '0 6 * * 0' # Sundays only
    steps:
      - name: Weekly Performance Scan
        uses: ./.github/actions/aem-agent
        with:
          prompt: |
            Run weekly performance optimization:
            1. Identify unoptimized images
            2. Find pages with slow load times
            3. Check for oversized assets
            4. Generate optimization recommendations

            Auto-fix issues where safe to do so.
          agent: content-optimization
```

### Preview Environment Management

```yaml
# .github/workflows/preview-deploy.yml
name: Preview Environment

on:
  pull_request:
    types: [opened, synchronize, reopened]
  pull_request_target:
    types: [closed]

jobs:
  deploy-preview:
    if: github.event.action != 'closed'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Create Preview
        id: preview
        uses: ./.github/actions/aem-agent
        with:
          prompt: |
            Create or update preview environment for PR #${{ github.event.pull_request.number }}

            Branch: ${{ github.head_ref }}
            Author: ${{ github.event.pull_request.user.login }}

            Deploy all content from this branch to preview tier.
            Return the preview URL.
          agent: production

      - name: Update PR Status
        uses: actions/github-script@v7
        with:
          script: |
            await github.rest.repos.createCommitStatus({
              owner: context.repo.owner,
              repo: context.repo.repo,
              sha: context.payload.pull_request.head.sha,
              state: 'success',
              target_url: '${{ steps.preview.outputs.preview_url }}',
              description: 'Preview deployed',
              context: 'Preview Environment'
            });

  cleanup-preview:
    if: github.event.action == 'closed'
    runs-on: ubuntu-latest
    steps:
      - name: Cleanup Preview
        uses: ./.github/actions/aem-agent
        with:
          prompt: |
            Clean up preview environment for PR #${{ github.event.pull_request.number }}
            Remove all preview content and free resources.
          agent: production
```

## Custom Action

### AEM Agent Action

```yaml
# .github/actions/aem-agent/action.yml
name: 'AEM Agent Action'
description: 'Execute Agentic CMS operations'
inputs:
  prompt:
    description: 'The prompt for the agent'
    required: true
  agent:
    description: 'Agent type (production, discovery, governance, etc.)'
    required: false
    default: 'auto'
  dry-run:
    description: 'Run without making changes'
    required: false
    default: 'false'
outputs:
  result:
    description: 'Agent execution result'
  preview_url:
    description: 'Preview URL if generated'
  report:
    description: 'Generated report if any'
runs:
  using: 'node16'
  main: 'index.js'
```

```javascript
// .github/actions/aem-agent/index.js
const core = require('@actions/core');
const axios = require('axios');

async function run() {
  try {
    const prompt = core.getInput('prompt');
    const agent = core.getInput('agent');
    const dryRun = core.getInput('dry-run') === 'true';

    // Execute agent
    const response = await axios.post(
      `${process.env.AGENT_API_URL}/execute`,
      {
        prompt,
        agent,
        options: {
          dryRun,
          context: {
            github: {
              repository: process.env.GITHUB_REPOSITORY,
              sha: process.env.GITHUB_SHA,
              ref: process.env.GITHUB_REF,
              actor: process.env.GITHUB_ACTOR
            }
          }
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.AGENT_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const result = response.data;

    // Set outputs
    core.setOutput('result', JSON.stringify(result));
    core.setOutput('preview_url', result.previewUrl || '');
    core.setOutput('report', result.report || '');

    // Log summary
    core.summary
      .addHeading('Agent Execution Result')
      .addTable([
        ['Status', result.status],
        ['Agent', agent],
        ['Duration', `${result.duration}ms`],
        ['Items Processed', result.itemsProcessed || '0']
      ])
      .write();

  } catch (error) {
    core.setFailed(error.message);
  }
}

run();
```

## Content-as-Code Patterns

### Content File Structure

```
content/
├── pages/
│   ├── homepage.json
│   ├── about/
│   │   ├── team.json
│   │   └── history.json
│   └── products/
│       ├── _template.json
│       └── widget.json
├── fragments/
│   ├── header.json
│   └── footer.json
└── schemas/
    ├── page.json
    └── fragment.json
```

### Content File Format

```json
// content/pages/products/widget.json
{
  "$schema": "../schemas/page.json",
  "path": "/content/mysite/en/products/widget",
  "template": "product-page",
  "properties": {
    "jcr:title": "Super Widget",
    "jcr:description": "The best widget ever made",
    "cq:tags": ["products:widgets", "featured"]
  },
  "components": {
    "hero": {
      "resourceType": "mysite/components/hero",
      "title": "Super Widget",
      "image": "/content/dam/products/widget-hero.jpg",
      "cta": {
        "text": "Buy Now",
        "link": "/products/widget/purchase"
      }
    },
    "features": {
      "resourceType": "mysite/components/feature-list",
      "items": [
        { "title": "Fast", "icon": "speed" },
        { "title": "Reliable", "icon": "shield" }
      ]
    }
  }
}
```

## Reusable Workflows

### Reusable Content Deploy

```yaml
# .github/workflows/reusable-deploy.yml
name: Reusable Content Deploy

on:
  workflow_call:
    inputs:
      environment:
        required: true
        type: string
      content-path:
        required: true
        type: string
    secrets:
      AEM_URL:
        required: true
      AEM_TOKEN:
        required: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: ${{ inputs.environment }}
    steps:
      - uses: actions/checkout@v4

      - name: Deploy Content
        run: |
          # Deploy to specified environment
          echo "Deploying ${{ inputs.content-path }} to ${{ inputs.environment }}"
```

### Usage

```yaml
# .github/workflows/deploy-staging.yml
name: Deploy to Staging

on:
  push:
    branches: [develop]

jobs:
  deploy:
    uses: ./.github/workflows/reusable-deploy.yml
    with:
      environment: staging
      content-path: /content/mysite
    secrets:
      AEM_URL: ${{ secrets.STAGING_AEM_URL }}
      AEM_TOKEN: ${{ secrets.STAGING_AEM_TOKEN }}
```

## Branch Protection Rules

### CODEOWNERS

```
# .github/CODEOWNERS
# Content requires approval from content team
/content/ @content-team

# Legal content requires legal approval
/content/**/legal/ @legal-team @content-team

# Product pages require product marketing
/content/**/products/ @product-marketing @content-team
```

### Branch Protection

```yaml
# Recommended branch protection settings
# Configure in GitHub Settings → Branches → Branch protection rules

main:
  required_reviews: 2
  dismiss_stale_reviews: true
  require_code_owner_reviews: true
  required_status_checks:
    - "Validate Content PR"
    - "Preview Environment"
  include_administrators: false
```

## Monitoring & Notifications

### Slack Notifications

```yaml
- name: Notify Slack
  if: failure()
  uses: slackapi/slack-github-action@v1
  with:
    channel-id: ${{ secrets.SLACK_CHANNEL }}
    slack-message: |
      :x: Content deployment failed
      *Repository:* ${{ github.repository }}
      *Branch:* ${{ github.ref }}
      *Commit:* ${{ github.sha }}
      *Author:* ${{ github.actor }}
  env:
    SLACK_BOT_TOKEN: ${{ secrets.SLACK_BOT_TOKEN }}
```

## Best Practices

1. **Use Environments** - Separate staging/production deployments
2. **Require Reviews** - Use CODEOWNERS for content approval
3. **Validate Early** - Run validation before deployment
4. **Cache Dependencies** - Speed up workflow execution
5. **Use Secrets** - Never commit credentials
6. **Monitor Failures** - Set up notifications for failed workflows
