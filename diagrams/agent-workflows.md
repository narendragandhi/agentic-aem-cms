# Agent Workflow Diagrams

## Multi-Agent Collaboration

```mermaid
sequenceDiagram
    participant U as User
    participant O as Orchestrator
    participant D as Discovery Agent
    participant P as Production Agent
    participant C as Optimization Agent
    participant G as Governance Agent

    U->>O: "Find outdated products, update prices, optimize images, validate"

    O->>D: Find outdated product pages
    D-->>O: Found 45 pages

    O->>P: Update pricing on 45 pages
    P-->>O: 45 pages updated

    O->>C: Optimize product images
    C-->>O: 180 images optimized

    O->>G: Validate brand compliance
    G-->>O: All pages pass

    O->>U: Complete: 45 pages updated, 180 images optimized, all compliant
```

## Content Creation Workflow

```mermaid
flowchart TD
    A[User Prompt] --> B{Parse Intent}
    B --> C[Identify Template]
    B --> D[Extract Content]
    B --> E[Determine Path]

    C --> F[Create Page Structure]
    D --> F
    E --> F

    F --> G[Add Components]
    G --> H[Apply Content]
    H --> I[Set Metadata]

    I --> J{Approval Required?}
    J -->|Yes| K[Create Preview]
    J -->|No| L[Publish]

    K --> M[Wait for Approval]
    M -->|Approved| L
    M -->|Rejected| N[Revise]
    N --> G

    L --> O[Complete]
```

## EDS Migration Workflow

```mermaid
flowchart TB
    subgraph Analysis["Phase 1: Analysis"]
        A1[Scan AEM Sites]
        A2[Catalog Components]
        A3[Identify Dependencies]
        A4[Generate Report]
        A1 --> A2 --> A3 --> A4
    end

    subgraph Mapping["Phase 2: Mapping"]
        M1[Map Components to Blocks]
        M2[Identify Custom Blocks]
        M3[Create Block Definitions]
        M1 --> M2 --> M3
    end

    subgraph Transform["Phase 3: Transform"]
        T1[Extract JCR Content]
        T2[Convert to Documents]
        T3[Generate Spreadsheets]
        T4[Migrate Assets]
        T1 --> T2 --> T3 --> T4
    end

    subgraph Deploy["Phase 4: Deploy"]
        D1[Push to GitHub]
        D2[Deploy to Preview]
        D3[Validate & Test]
        D4[Go Live]
        D1 --> D2 --> D3 --> D4
    end

    Analysis --> Mapping --> Transform --> Deploy
```

## Bulk Update Workflow

```mermaid
stateDiagram-v2
    [*] --> ParsePrompt
    ParsePrompt --> ScanContent
    ScanContent --> GeneratePlan

    GeneratePlan --> Preview
    Preview --> WaitApproval

    WaitApproval --> Execute: Approved
    WaitApproval --> Revise: Changes Requested
    Revise --> GeneratePlan

    Execute --> BatchProcess
    BatchProcess --> Validate

    Validate --> Complete: All Pass
    Validate --> HandleErrors: Errors Found

    HandleErrors --> Retry: Retryable
    HandleErrors --> Report: Not Retryable
    Retry --> BatchProcess

    Report --> Complete
    Complete --> [*]
```

## Governance Validation Flow

```mermaid
flowchart LR
    subgraph Input
        Content[Content Submission]
    end

    subgraph Checks["Validation Checks"]
        Brand[Brand Compliance]
        A11y[Accessibility]
        Meta[Metadata]
        Legal[Legal/Compliance]
        SEO[SEO Rules]
    end

    subgraph Decision
        Pass{All Pass?}
    end

    subgraph Actions
        Approve[Approve for Publish]
        Review[Send to Review Queue]
        Reject[Reject with Issues]
    end

    Content --> Brand
    Content --> A11y
    Content --> Meta
    Content --> Legal
    Content --> SEO

    Brand --> Pass
    A11y --> Pass
    Meta --> Pass
    Legal --> Pass
    SEO --> Pass

    Pass -->|Yes| Approve
    Pass -->|Minor Issues| Review
    Pass -->|Critical Issues| Reject
```

## Error Recovery Pattern

```
┌─────────────────────────────────────────────────────────────────┐
│                     ERROR RECOVERY FLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Operation Start                                                 │
│       │                                                          │
│       ▼                                                          │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐                     │
│  │ Create  │───▶│ Execute │───▶│ Verify  │                     │
│  │ Version │    │ Changes │    │ Result  │                     │
│  └─────────┘    └────┬────┘    └────┬────┘                     │
│       │              │              │                           │
│       │              ▼              ▼                           │
│       │         ┌─────────┐   ┌─────────┐                      │
│       │         │  Error  │   │ Success │                      │
│       │         └────┬────┘   └─────────┘                      │
│       │              │                                          │
│       │              ▼                                          │
│       │    ┌──────────────────┐                                │
│       │    │ Retryable Error? │                                │
│       │    └────────┬─────────┘                                │
│       │             │                                           │
│       │      ┌──────┴──────┐                                   │
│       │      │             │                                    │
│       │      ▼             ▼                                    │
│       │    Retry      Rollback                                 │
│       │   (max 3)    to Version                                │
│       │      │             │                                    │
│       │      └──────┬──────┘                                   │
│       │             │                                           │
│       │             ▼                                           │
│       │      Log & Notify                                       │
│       │                                                         │
└───────┴─────────────────────────────────────────────────────────┘
```
