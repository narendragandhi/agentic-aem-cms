# API Sequence Diagrams

## Authentication Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant IMS as Adobe IMS
    participant GW as API Gateway
    participant O as Orchestrator
    participant AEM as AEM APIs

    C->>IMS: Request Token (client credentials)
    IMS-->>C: Access Token + Refresh Token

    C->>GW: API Request + Bearer Token
    GW->>IMS: Validate Token
    IMS-->>GW: Token Valid + Scopes

    GW->>O: Authorized Request
    O->>AEM: Execute with User Context
    AEM-->>O: Result
    O-->>GW: Response
    GW-->>C: API Response
```

## Synchronous Operation Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant O as Orchestrator
    participant A as Agent
    participant AEM as AEM

    C->>O: POST /api/agent/execute
    Note over O: Parse intent<br/>Generate plan

    O->>A: Execute task
    A->>AEM: API calls
    AEM-->>A: Results
    A-->>O: Task complete

    O-->>C: 200 OK + Result

    Note over C,AEM: Total time < 30s
```

## Asynchronous Operation Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant O as Orchestrator
    participant Q as Job Queue
    participant W as Worker
    participant AEM as AEM
    participant WH as Webhook

    C->>O: POST /api/agent/bulk-execute
    O->>Q: Queue job
    O-->>C: 202 Accepted + Operation ID

    Note over C: Client continues...

    Q->>W: Process job
    W->>AEM: Execute operations
    AEM-->>W: Results
    W->>Q: Update status

    alt Webhook configured
        Q->>WH: POST completion event
    end

    C->>O: GET /api/operations/{id}
    O-->>C: Status + Results
```

## Content Creation API Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant O as Orchestrator
    participant EPA as Experience Production Agent
    participant Sites as AEM Sites API
    participant DAM as AEM DAM API

    C->>O: Create landing page request

    O->>EPA: Execute content creation

    EPA->>Sites: POST /api/sites/pages
    Sites-->>EPA: Page created

    EPA->>DAM: GET /api/assets (find images)
    DAM-->>EPA: Asset references

    EPA->>Sites: PUT /api/sites/pages/{id}/components
    Sites-->>EPA: Components added

    EPA->>Sites: POST /api/sites/pages/{id}/preview
    Sites-->>EPA: Preview URL

    EPA-->>O: Creation complete
    O-->>C: Success + Preview URL
```

## Search and Discovery Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant O as Orchestrator
    participant DA as Discovery Agent
    participant Oak as Oak Search
    participant AI as AI Services

    C->>O: Natural language search query

    O->>DA: Process search

    DA->>AI: Parse query semantics
    AI-->>DA: Structured query

    DA->>Oak: Execute search
    Oak-->>DA: Raw results

    DA->>AI: Rank and summarize
    AI-->>DA: Enhanced results

    DA-->>O: Search results
    O-->>C: Formatted response
```

## Webhook Event Flow

```mermaid
sequenceDiagram
    participant AEM as AEM
    participant O as Orchestrator
    participant Q as Event Queue
    participant WH as Webhook Endpoint
    participant C as Client System

    AEM->>O: Content event (publish, modify)
    O->>Q: Queue event

    loop Retry up to 3 times
        Q->>WH: POST event payload
        alt Success
            WH-->>Q: 200 OK
            Q->>Q: Mark delivered
        else Failure
            WH-->>Q: Error
            Q->>Q: Schedule retry
        end
    end

    alt All retries failed
        Q->>C: Dead letter notification
    end
```

## Rate Limiting Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     RATE LIMITING                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Request Arrives                                                 │
│       │                                                          │
│       ▼                                                          │
│  ┌─────────────────────────────────┐                            │
│  │  Check Token Bucket             │                            │
│  │  (per user / per org / global)  │                            │
│  └───────────────┬─────────────────┘                            │
│                  │                                               │
│         ┌────────┴────────┐                                     │
│         │                 │                                      │
│         ▼                 ▼                                      │
│    Tokens Available   No Tokens                                  │
│         │                 │                                      │
│         ▼                 ▼                                      │
│    ┌─────────┐      ┌─────────────────────┐                    │
│    │ Process │      │ 429 Too Many        │                    │
│    │ Request │      │ Requests            │                    │
│    └─────────┘      │                     │                    │
│         │           │ Headers:            │                    │
│         ▼           │ X-RateLimit-Limit   │                    │
│    ┌─────────┐      │ X-RateLimit-Remain  │                    │
│    │ Consume │      │ X-RateLimit-Reset   │                    │
│    │ Token   │      │ Retry-After         │                    │
│    └─────────┘      └─────────────────────┘                    │
│         │                                                        │
│         ▼                                                        │
│    Return Response                                               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Batch Processing Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant O as Orchestrator
    participant BM as Batch Manager
    participant A as Agent
    participant AEM as AEM

    C->>O: Bulk update request (500 items)
    O->>BM: Create batch job

    loop For each batch of 50
        BM->>A: Process batch
        A->>AEM: Execute updates
        AEM-->>A: Results
        A-->>BM: Batch complete
        BM->>BM: Update progress

        opt Progress webhook
            BM->>C: Progress update
        end
    end

    BM-->>O: All batches complete
    O-->>C: Final results summary
```

## Error Response Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Component not found at specified path",
    "details": {
      "path": "/content/mysite/en/homepage",
      "component": "hero-banner",
      "suggestion": "Did you mean 'hero' component?"
    },
    "requestId": "req-abc123",
    "timestamp": "2024-03-15T10:30:00Z",
    "documentation": "https://docs.example.com/errors/VALIDATION_ERROR"
  }
}
```

## Success Response Format

```json
{
  "status": "success",
  "operationId": "op-xyz789",
  "result": {
    "action": "page_created",
    "path": "/content/mysite/en/campaigns/summer-2024",
    "components": ["hero", "feature-grid", "cta"],
    "previewUrl": "https://preview.mysite.com/campaigns/summer-2024"
  },
  "metadata": {
    "duration": 2340,
    "agentUsed": "experience-production",
    "tokensUsed": 1250
  }
}
```
