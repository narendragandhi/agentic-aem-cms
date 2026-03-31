# Agentic CMS Playground

An interactive environment for experimenting with AI-powered AEM content operations.

## Features

- **6 AI Agents**: Discovery, Production, Optimization, Modernization, Development, Governance
- **Natural Language Interface**: Describe what you want in plain English
- **Real AEM Integration**: Connect to your local AEM SDK
- **AI-Powered Intent Parsing**: Uses Ollama for intelligent prompt understanding
- **Sandbox Mode**: Test with mock data without affecting your AEM instance
- **Prompt History**: Save and reuse your favorite prompts
- **Advanced Results**: Filtering, sorting, pagination, and export (JSON/CSV)
- **Safety First**: Write operations require an allowlist and confirmation phrase

## Quick Start

### Prerequisites

- Node.js 18+
- AEM as a Cloud Service SDK (optional, for live mode)
- Ollama (optional, for AI-powered parsing)

### Installation

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env.local

# Start development server
npm run dev
```

The playground will be available at **http://localhost:3000**

## Configuration

### Environment Variables

Edit `.env.local` to configure:

```bash
# Mode: sandbox | live
PLAYGROUND_MODE=live

# AEM Connection (for live mode)
AEM_AUTHOR_URL=http://localhost:4502
AEM_USERNAME=admin
AEM_PASSWORD=admin

# Authentication mode: basic | oauth
AEM_AUTH_MODE=basic

# OAuth (AEM as a Cloud Service)
IMS_TOKEN_URL=https://ims-na1.adobelogin.com/ims/token/v3
IMS_CLIENT_ID=
IMS_CLIENT_SECRET=
IMS_SCOPE=
AEM_IMS_ORG=
AEM_API_KEY=

# Create mode: wcmcommand | sling
AEM_CREATE_MODE=wcmcommand

# Ollama (for AI parsing)
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2

# Feature Flags
ENABLE_WRITE_OPERATIONS=false
MAX_RESULTS=100

# Write safety
WRITE_PATH_ALLOWLIST=/content
WRITE_CONFIRMATION_PHRASE=CONFIRM WRITE

# UI (public) safety display
NEXT_PUBLIC_ENABLE_WRITE_OPERATIONS=false
NEXT_PUBLIC_WRITE_PATH_ALLOWLIST=/content
NEXT_PUBLIC_WRITE_CONFIRMATION_PHRASE=CONFIRM WRITE
NEXT_PUBLIC_AEM_AUTH_MODE=basic
```

### Notes on Live Mode

- Live mode uses basic authentication against the local AEM SDK.
- For AEM as a Cloud Service, set `AEM_AUTH_MODE=oauth` and provide IMS credentials.
- Write operations are enforced by the allowlist and confirmation phrase.

### Setting Up AEM SDK

1. Download AEM as a Cloud Service SDK from [Software Distribution](https://experience.adobe.com/#/downloads)

2. Start the Author instance:
   ```bash
   java -jar aem-author-p4502.jar
   ```

3. Access AEM at http://localhost:4502 (admin/admin)

4. Create sample content under `/content/mysite`

### Setting Up Ollama

1. Install Ollama from [ollama.ai](https://ollama.ai)

2. Pull a model:
   ```bash
   ollama pull llama3.2
   ```

3. Start Ollama:
   ```bash
   ollama serve
   ```

The playground works without Ollama using fallback intent parsing.

## Usage

### Sample Prompts

**Discovery Agent:**
- "Find all pages modified in the last 7 days"
- "Find pages containing 'deprecated' in their title"
- "List all pages under /content/mysite/products"

**Optimization Agent:**
- "Analyze images in the DAM"
- "Check performance of product pages"
- "List images larger than 1MB"

**Governance Agent:**
- "Check compliance of recent pages"
- "Validate accessibility on homepage"
- "Run brand compliance check"

**Modernization Agent:**
- "Analyze pages for EDS migration"
- "Check which components are EDS-ready"
- "Show migration effort for product pages"

**Development Agent:**
- "Debug replication queue"
- "Check bundle status"
- "Show recent error logs"

### Write Operations

To create, update, delete, or publish content:

- Set `ENABLE_WRITE_OPERATIONS=true`
- Ensure the target path is under `WRITE_PATH_ALLOWLIST`
- Enter the confirmation phrase in the UI (default: `CONFIRM WRITE`)
- Use the modal toggle for dry-run delete (no changes)

### Smoke Test

With the dev server running:

```bash
npm run smoke:api
```

### Cypress

With the dev server running:

```bash
npm run cypress:run
```

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + Enter` | Run prompt |
| `Cmd/Ctrl + K` | Focus prompt editor |
| `Escape` | Close dropdowns |

### Modes

**Sandbox Mode (Orange)**
- Uses mock data
- No AEM connection required
- Safe for testing prompts

**Live Mode (Green)**
- Connects to real AEM SDK
- Returns actual content
- Write operations disabled by default

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Next.js Frontend                   │
├─────────────────────────────────────────────────────┤
│  Prompt Editor → Agent Selector → Results Viewer   │
│         ↓              ↓              ↑            │
├─────────────────────────────────────────────────────┤
│                  API Routes                         │
│  /api/playground/run  →  Orchestrator  →  Agents   │
├─────────────────────────────────────────────────────┤
│              External Services                      │
│     AEM SDK (4502)    |    Ollama (11434)         │
└─────────────────────────────────────────────────────┘
```

### Agents

| Agent | Description | Actions |
|-------|-------------|---------|
| Discovery | Search and analyze content | search, find, list, audit |
| Production | Create and modify content | create, update, delete, publish |
| Optimization | Performance and optimization | optimize, analyze-performance |
| Modernization | EDS migration analysis | migrate, transform, convert |
| Development | Debugging and troubleshooting | debug, troubleshoot, build |
| Governance | Compliance and validation | validate, check-compliance |

## API Reference

### POST /api/playground/run

Execute a prompt.

**Request:**
```json
{
  "prompt": "Find all pages modified in the last 7 days",
  "agent": "auto",
  "mode": "live"
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "path": "/content/mysite/en/products",
      "title": "Products",
      "type": "page",
      "lastModified": "2024-03-15T10:30:00Z"
    }
  ],
  "trace": {
    "intent": { "action": "search", "target": "pages" },
    "plan": { "steps": [...] },
    "status": "completed"
  }
}
```

### GET /api/aem/health

Check AEM connection status.

### GET /api/ollama/health

Check Ollama connection status.

## Development

### Project Structure

```
playground/
├── app/
│   ├── page.tsx              # Main UI
│   ├── layout.tsx            # App layout
│   └── api/                  # API routes
├── components/
│   ├── prompt-editor.tsx     # Prompt input
│   ├── agent-selector.tsx    # Agent selection
│   ├── results-viewer.tsx    # Results display
│   ├── execution-trace.tsx   # Trace visualization
│   ├── connection-status.tsx # Status indicators
│   └── mode-toggle.tsx       # Sandbox/Live toggle
├── lib/
│   ├── aem-client.ts         # AEM HTTP client
│   ├── ollama-client.ts      # Ollama client
│   ├── orchestrator.ts       # Agent orchestration
│   └── agents/               # Agent implementations
└── public/
```

### Building for Production

```bash
npm run build
npm start
```

### Running Tests

```bash
npm test
```

## Troubleshooting

### "Connection refused" to AEM

1. Ensure AEM SDK is running on port 4502
2. Check credentials in `.env.local`
3. Verify CORS is configured in AEM

### "Ollama not responding"

1. Check if Ollama is running: `ollama list`
2. Verify model is downloaded: `ollama pull llama3.2`
3. The playground will use fallback parsing if Ollama is unavailable

### "No results returned"

1. Ensure content exists at the queried path
2. Check AEM QueryBuilder is enabled
3. Verify user has read permissions

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

## License

Apache 2.0 - See [LICENSE](../LICENSE)
