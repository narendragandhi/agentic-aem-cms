# Agentic CMS Playground

An interactive environment for experimenting with AI agents for AEM content operations.

## Overview

The playground provides a safe, sandboxed environment to:
- Test agent prompts before production use
- Explore agent capabilities
- Validate integration patterns
- Train team members on agentic workflows

## Quick Start

### Option 1: Web Playground (Coming Soon)

Visit [playground.agentic-cms.dev](https://playground.agentic-cms.dev) for a hosted interactive environment.

### Option 2: Local Development

```bash
# Clone the repository
git clone https://github.com/narendragandhi/agentic-aem-cms.git
cd agentic-aem-cms/playground

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your AEM credentials

# Start the playground
npm run dev
```

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      PLAYGROUND                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                   Web Interface                      │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐             │    │
│  │  │ Prompt  │  │ Agent   │  │ Results │             │    │
│  │  │ Editor  │  │ Selector│  │ Viewer  │             │    │
│  │  └─────────┘  └─────────┘  └─────────┘             │    │
│  └─────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Orchestrator Simulator                  │    │
│  │  • Intent Parsing    • Plan Generation              │    │
│  │  • Agent Selection   • Execution Trace              │    │
│  └─────────────────────────────────────────────────────┘    │
│                          │                                   │
│              ┌───────────┴───────────┐                      │
│              ▼                       ▼                       │
│  ┌─────────────────────┐  ┌─────────────────────┐          │
│  │   Mock AEM APIs     │  │   Real AEM APIs     │          │
│  │   (Sandbox Mode)    │  │   (Live Mode)       │          │
│  └─────────────────────┘  └─────────────────────┘          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Features

### Prompt Editor

Write and test natural language prompts:

```
┌─────────────────────────────────────────────────────────┐
│ Prompt Editor                                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Find all product pages under /content/mysite/products  │
│  that haven't been modified in the last 90 days and     │
│  create a report showing their last modified date,      │
│  author, and current publish status.                    │
│                                                          │
│  [Run ▶]  [Save Template]  [Share]                      │
└─────────────────────────────────────────────────────────┘
```

### Agent Selector

Choose which agent(s) to use:

| Agent | Description | Best For |
|-------|-------------|----------|
| Experience Production | Content CRUD | Creating, updating pages |
| Experience Modernization | EDS Migration | Converting to Edge Delivery |
| Content Optimization | Performance | A/B tests, image optimization |
| Discovery | Search & Analysis | Finding content, reports |
| Development | Technical | Debugging, logs, builds |
| Governance | Compliance | Validation, accessibility |
| Auto | Let orchestrator decide | General queries |

### Execution Trace

See exactly what happens:

```json
{
  "trace": {
    "intent": {
      "action": "SEARCH",
      "target": "pages",
      "filters": {
        "path": "/content/mysite/products",
        "lastModified": { "olderThan": "90d" }
      },
      "output": "report"
    },
    "plan": [
      { "step": 1, "action": "query_content", "agent": "discovery" },
      { "step": 2, "action": "enrich_metadata", "agent": "discovery" },
      { "step": 3, "action": "generate_report", "agent": "discovery" }
    ],
    "execution": [
      { "step": 1, "status": "complete", "duration": 1250, "results": 47 },
      { "step": 2, "status": "complete", "duration": 890 },
      { "step": 3, "status": "complete", "duration": 340 }
    ]
  }
}
```

### Results Viewer

View and export results:

- **Table View** - Spreadsheet-style data
- **JSON View** - Raw API responses
- **Preview** - Visual content preview
- **Export** - CSV, JSON, PDF

## Modes

### Sandbox Mode (Default)

Uses mock AEM APIs - safe for experimentation:
- No real content changes
- Instant responses
- Simulated data
- Rate limit testing

### Live Mode

Connects to real AEM instance:
- Requires authentication
- Read-only by default
- Write operations need explicit approval
- Audit logging enabled

## Configuration

### Environment Variables

```bash
# .env file

# Mode: sandbox | live
PLAYGROUND_MODE=sandbox

# AEM Connection (for live mode)
AEM_AUTHOR_URL=https://author-p12345-e67890.adobeaemcloud.com
AEM_PUBLISH_URL=https://publish-p12345-e67890.adobeaemcloud.com

# Authentication
AEM_CLIENT_ID=your-client-id
AEM_CLIENT_SECRET=your-client-secret
AEM_IMS_ORG=your-org@AdobeOrg

# AI Provider
AI_PROVIDER=anthropic
AI_API_KEY=your-api-key
AI_MODEL=claude-3-opus

# Features
ENABLE_WRITE_OPERATIONS=false
ENABLE_PUBLISH_OPERATIONS=false
MAX_ITEMS_PER_OPERATION=100
```

## Sample Prompts

### Content Discovery

```
Find all pages containing the word "deprecated" in their title
or description, excluding anything under /content/dam
```

### Bulk Operations

```
For all product pages with empty meta descriptions,
generate a description based on the page title and first
paragraph, then show me a preview before applying
```

### Migration Analysis

```
Analyze the components used on /content/mysite/en/homepage
and show me which ones have EDS block equivalents and
which need custom block development
```

### Governance Check

```
Run accessibility validation on all pages published
in the last 7 days and generate a report grouped
by severity level
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + Enter` | Run prompt |
| `Cmd/Ctrl + S` | Save as template |
| `Cmd/Ctrl + K` | Open command palette |
| `Cmd/Ctrl + /` | Toggle comments |
| `Escape` | Cancel operation |

## API Reference

### Run Prompt

```bash
POST /api/playground/run

{
  "prompt": "Find all draft pages",
  "agent": "auto",
  "mode": "sandbox",
  "options": {
    "dryRun": true,
    "maxResults": 50
  }
}
```

### Get Templates

```bash
GET /api/playground/templates

Response:
{
  "templates": [
    {
      "id": "content-audit",
      "name": "Content Audit",
      "prompt": "...",
      "agent": "discovery"
    }
  ]
}
```

### Save Template

```bash
POST /api/playground/templates

{
  "name": "My Template",
  "prompt": "...",
  "agent": "auto",
  "tags": ["audit", "governance"]
}
```

## Troubleshooting

### Common Issues

**"Connection refused" in live mode**
- Check AEM URLs are correct
- Verify firewall allows connection
- Confirm credentials are valid

**"Rate limit exceeded"**
- Reduce batch size
- Add delays between operations
- Use sandbox mode for testing

**"Agent not responding"**
- Check AI API key is valid
- Verify model is available
- Check network connectivity

## Coming Soon

- [ ] Collaborative sessions
- [ ] Prompt version history
- [ ] Performance benchmarks
- [ ] Custom agent definitions
- [ ] Integration testing mode
- [ ] Workflow recording

## Feedback

Report issues or suggest features at [GitHub Issues](https://github.com/narendragandhi/agentic-aem-cms/issues).
