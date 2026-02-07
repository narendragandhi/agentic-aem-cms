# Architecture Overview Diagrams

## Agentic CMS High-Level Architecture

```mermaid
flowchart TB
    subgraph Users["Human Operators"]
        CS[Content Strategist]
        CE[Content Editor]
        DEV[Developer]
    end

    subgraph AI["AI Layer"]
        Assistant[AI Assistant]
        Orchestrator[Agent Orchestrator]

        subgraph Agents["Specialized Agents"]
            EPA[Experience Production]
            EMA[Experience Modernization]
            COA[Content Optimization]
            DA[Discovery Agent]
            DVA[Development Agent]
            GA[Governance Agent]
        end
    end

    subgraph AEM["AEM as a Cloud Service"]
        Sites[AEM Sites]
        Assets[AEM Assets]
        Forms[AEM Forms]
        CF[Content Fragments]
        XF[Experience Fragments]
        EDS[Edge Delivery Services]
    end

    CS --> Assistant
    CE --> Assistant
    DEV --> Assistant

    Assistant --> Orchestrator
    Orchestrator --> EPA
    Orchestrator --> EMA
    Orchestrator --> COA
    Orchestrator --> DA
    Orchestrator --> DVA
    Orchestrator --> GA

    EPA --> Sites
    EPA --> Assets
    EPA --> CF
    EMA --> Sites
    EMA --> EDS
    COA --> Assets
    COA --> Sites
    DA --> Sites
    DA --> Assets
    DA --> CF
    DVA --> Sites
    GA --> Sites
    GA --> Assets
```

## Agent Orchestrator Components

```mermaid
flowchart LR
    subgraph Input["Input Layer"]
        UI[AEM UI Assistant]
        API[REST API]
        WH[Webhooks]
        CLI[CLI Tools]
    end

    subgraph Core["Reasoning Engine"]
        IP[Intent Parser]
        PG[Plan Generator]
        MM[Memory Manager]
        CT[Context Tracker]
    end

    subgraph Execution["Execution Layer"]
        AS[Agent Selector]
        TM[Task Manager]
        EM[Error Manager]
        AU[Audit Logger]
    end

    subgraph Output["Integration Layer"]
        AEMAPI[AEM APIs]
        Adobe[Adobe Services]
        Ext[External Systems]
    end

    UI --> IP
    API --> IP
    WH --> IP
    CLI --> IP

    IP --> PG
    PG --> MM
    MM --> CT
    CT --> AS

    AS --> TM
    TM --> EM
    EM --> AU

    TM --> AEMAPI
    TM --> Adobe
    TM --> Ext
```

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA FLOW                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  User Input                                                                  │
│      │                                                                       │
│      ▼                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     NATURAL LANGUAGE PROCESSING                      │    │
│  │  "Update the hero on homepage to show summer sale"                   │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│      │                                                                       │
│      ▼                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                        INTENT EXTRACTION                             │    │
│  │  Action: UPDATE │ Target: COMPONENT │ Path: /homepage │ Type: hero   │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│      │                                                                       │
│      ▼                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                        PLAN GENERATION                               │    │
│  │  1. Locate page  2. Find component  3. Create version  4. Update    │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│      │                                                                       │
│      ▼                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                        AGENT EXECUTION                               │    │
│  │  Experience Production Agent → AEM Sites API → JCR Update           │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│      │                                                                       │
│      ▼                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                        RESPONSE & PREVIEW                            │    │
│  │  ✓ Updated hero component │ Preview: https://preview.site.com       │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Security Architecture

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        User[User/System]
    end

    subgraph Auth["Authentication"]
        IMS[Adobe IMS]
        Token[Access Token]
    end

    subgraph Gateway["API Gateway"]
        Valid[Token Validation]
        Rate[Rate Limiting]
        Log[Audit Logging]
    end

    subgraph Authz["Authorization"]
        Perm[Permission Check]
        Policy[Policy Engine]
        RBAC[Role-Based Access]
    end

    subgraph Agents["Agent Layer"]
        Agent[AI Agents]
    end

    subgraph AEM["AEM Layer"]
        ACL[AEM ACLs]
        Content[Content Repository]
    end

    User --> IMS
    IMS --> Token
    Token --> Valid
    Valid --> Rate
    Rate --> Log
    Log --> Perm
    Perm --> Policy
    Policy --> RBAC
    RBAC --> Agent
    Agent --> ACL
    ACL --> Content
```
