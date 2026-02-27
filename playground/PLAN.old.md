# Agentic CMS Playground - Implementation Plan

## Overview

Build a working Next.js + TypeScript playground that connects to local AEM SDK and uses Ollama for AI-powered agent interactions.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript
- **UI**: Tailwind CSS + shadcn/ui components
- **Backend**: Next.js API Routes
- **AEM**: AEM as a Cloud Service SDK (localhost:4502)
- **LLM**: Ollama (localhost:11434)

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js Application                       │
├─────────────────────────────────────────────────────────────┤
│  Frontend (React)                                            │
│  ├── Prompt Editor (textarea + templates)                   │
│  ├── Agent Selector (6 agents)                              │
│  ├── Results Viewer (table/json/preview)                    │
│  └── Execution Trace (step-by-step log)                     │
├─────────────────────────────────────────────────────────────┤
│  API Routes (/api/*)                                         │
│  ├── /api/playground/run     → Execute prompt               │
│  ├── /api/playground/agents  → List agents                  │
│  ├── /api/aem/health        → Check AEM connection          │
│  ├── /api/aem/content       → Query AEM content             │
│  └── /api/ollama/health     → Check Ollama status           │
├─────────────────────────────────────────────────────────────┤
│  Services                                                    │
│  ├── AemClient (HTTP to AEM SDK)                            │
│  ├── OllamaClient (AI inference)                            │
│  └── AgentOrchestrator (intent → plan → execute)            │
└─────────────────────────────────────────────────────────────┘
         │                                    │
         ▼                                    ▼
┌─────────────────┐                ┌─────────────────┐
│   AEM SDK       │                │    Ollama       │
│ localhost:4502  │                │ localhost:11434 │
└─────────────────┘                └─────────────────┘
```

## File Structure

```
playground/
├── package.json
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── .env.example
├── .env.local
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    # Main playground UI
│   ├── api/
│   │   ├── playground/
│   │   │   ├── run/route.ts        # Execute prompt
│   │   │   └── templates/route.ts  # Get prompt templates
│   │   ├── aem/
│   │   │   ├── health/route.ts     # AEM connection check
│   │   │   └── query/route.ts      # Query content
│   │   └── ollama/
│   │       └── health/route.ts     # Ollama status
│   └── globals.css
├── components/
│   ├── prompt-editor.tsx
│   ├── agent-selector.tsx
│   ├── results-viewer.tsx
│   ├── execution-trace.tsx
│   ├── mode-toggle.tsx             # Sandbox/Live mode
│   └── connection-status.tsx       # AEM/Ollama status
├── lib/
│   ├── aem-client.ts              # AEM HTTP client
│   ├── ollama-client.ts           # Ollama client
│   ├── orchestrator.ts            # Agent orchestrator
│   ├── agents/
│   │   ├── discovery.ts           # Find content
│   │   ├── production.ts          # Create/update content
│   │   ├── optimization.ts        # Optimize content
│   │   ├── modernization.ts       # EDS migration
│   │   ├── development.ts         # Debug/troubleshoot
│   │   └── governance.ts          # Compliance checks
│   └── types.ts
└── public/
    └── templates/                  # Sample prompts
```

## Implementation Steps

### Step 1: Project Setup
- Initialize Next.js with TypeScript
- Install dependencies (tailwind, shadcn/ui, axios)
- Configure environment variables
- Create base layout

### Step 2: AEM Client
- HTTP client with Basic Auth
- Health check endpoint
- Content query (JCR SQL2 / QueryBuilder)
- Page CRUD operations

### Step 3: Ollama Client
- Connection to local Ollama
- Generate completions
- Intent parsing
- Plan generation

### Step 4: Agent Orchestrator
- Intent parser (extract action, target, filters)
- Plan generator (multi-step execution)
- Agent selector logic
- Execution engine with tracing

### Step 5: UI Components
- Prompt Editor with template dropdown
- Agent Selector (auto/manual)
- Mode Toggle (sandbox/live)
- Results Viewer (table/JSON/preview tabs)
- Execution Trace panel

### Step 6: API Routes
- POST /api/playground/run
- GET /api/playground/templates
- GET /api/aem/health
- POST /api/aem/query
- GET /api/ollama/health

### Step 7: Agent Implementations
- Discovery Agent (search, find, audit)
- Experience Production Agent (create, update, delete)
- Content Optimization Agent (optimize, test)
- Experience Modernization Agent (migrate EDS)
- Development Agent (debug, troubleshoot)
- Governance Agent (validate, compliance)

### Step 8: Integration Testing
- Test with real AEM SDK
- Test Ollama prompts
- End-to-end flow testing

## Environment Variables

```bash
# .env.local

# Mode: sandbox | live
PLAYGROUND_MODE=sandbox

# AEM Connection
AEM_AUTHOR_URL=http://localhost:4502
AEM_USERNAME=admin
AEM_PASSWORD=admin

# Ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2

# Feature Flags
ENABLE_WRITE_OPERATIONS=false
MAX_RESULTS=100
```

## Sample Prompts to Support

1. **Discovery**: "Find all pages modified in the last 7 days"
2. **Search**: "Find pages containing 'deprecated' in title"
3. **Audit**: "Show pages without meta descriptions"
4. **Create**: "Create a landing page at /content/mysite/campaigns/summer"
5. **Update**: "Update hero headline on homepage"
6. **Optimize**: "List images larger than 1MB"
7. **Compliance**: "Check accessibility on recent pages"

## Dependencies

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "axios": "^1.6.0",
    "tailwindcss": "^3.4.0",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-select": "^2.0.0",
    "lucide-react": "^0.300.0",
    "class-variance-authority": "^0.7.0"
  }
}
```

## Success Criteria

1. Playground UI loads with all components
2. AEM health check shows connected (green status)
3. Ollama health check shows available
4. Can execute "Find all pages" and see results
5. Execution trace shows step-by-step progress
6. Can switch between sandbox/live modes
7. Results display in table/JSON/preview formats
