# Agentic CMS with Adobe Experience Manager

> A showcase of AI-powered content management using Adobe Experience Manager as a Cloud Service and Adobe Experience Platform Agents.

## What is Agentic CMS?

**Agentic CMS** represents the next evolution of content management where AI agents autonomously perform complex content operations while humans maintain strategic oversight. Unlike traditional CMS workflows that require manual intervention at every step, an agentic CMS uses intelligent agents to:

- **Understand intent** through natural language prompts
- **Plan and execute** multi-step content workflows autonomously
- **Learn and adapt** based on feedback and context
- **Collaborate** with other agents and human operators

## Project Status

This repository currently contains:

- Conceptual documentation and examples for an agentic AEM workflow.
- A local Next.js playground demo for intent parsing and read-only AEM queries.

Notably, the production-grade orchestrator service, integrations, and MCP server described in the docs are **not** implemented in this repo yet. Write operations in the playground are placeholders and remain disabled unless explicitly enabled via `ENABLE_WRITE_OPERATIONS`.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        AGENTIC CMS ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                    Human Operators (Strategic Layer)                 │    │
│  │  • Content Strategy  • Brand Guidelines  • Governance Policies       │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                    │                                         │
│                                    ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                   AI Assistant (Conversational UI)                   │    │
│  │           Natural language interface for all agent interactions      │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                    │                                         │
│                                    ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                    Agent Orchestrator (Reasoning Engine)             │    │
│  │  • Intent Recognition  • Plan Generation  • Execution Management     │    │
│  │  • Error Recovery      • Context Awareness • Feedback Integration    │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                    │                                         │
│          ┌─────────────┬──────────┴──────────┬─────────────┐                │
│          ▼             ▼                     ▼             ▼                │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│  │  Experience  │ │   Content    │ │  Experience  │ │  Discovery   │       │
│  │  Production  │ │ Optimization │ │ Modernization│ │    Agent     │       │
│  │    Agent     │ │    Agent     │ │    Agent     │ │              │       │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘       │
│          │             │                     │             │                │
│          └─────────────┴──────────┬──────────┴─────────────┘                │
│                                   ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                         AEM as a Cloud Service                       │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌──────────┐   │    │
│  │  │  Sites  │  │  Assets │  │  Forms  │  │  EDS    │  │ Fragments│   │    │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘  └──────────┘   │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Adobe Experience Platform Agents

Adobe provides six specialized agents that power the agentic CMS experience:

| Agent | Primary Function | Status |
|-------|-----------------|--------|
| [Experience Production Agent](docs/agents/experience-production.md) | High-volume content creation and updates | Beta |
| [Experience Modernization Agent](docs/agents/experience-modernization.md) | Legacy to Edge Delivery Services migration | Beta |
| [Content Optimization Agent](docs/agents/content-optimization.md) | Dynamic content variants and optimization | Beta |
| [Discovery Agent](docs/agents/discovery.md) | Semantic search and content discovery | Beta |
| [Development Agent](docs/agents/development.md) | Pipeline troubleshooting and debugging | Beta |
| [Governance Agent](docs/agents/governance.md) | Compliance, brand validation, metadata | Beta |

## Key Capabilities

### 1. Natural Language Content Operations

```
User: "Update the hero banner on the homepage to promote our
       summer sale with 20% off messaging"

Agent: ✓ Located homepage at /content/mysite/en
       ✓ Identified hero component
       ✓ Updated headline to "Summer Sale - 20% Off"
       ✓ Applied summer campaign styling
       ✓ Created preview for review
```

### 2. Autonomous Multi-Step Workflows

```
User: "Migrate the product catalog section to Edge Delivery Services"

Agent: ✓ Analyzing current AEM Sites structure
       ✓ Mapping components to EDS blocks
       ✓ Generating block definitions
       ✓ Creating content models
       ✓ Setting up authoring spreadsheets
       ✓ Deploying to preview environment
       → Awaiting approval to publish
```

### 3. Intelligent Content Optimization

```
User: "Optimize product images for mobile performance"

Agent: ✓ Scanning /content/dam/products (847 assets)
       ✓ Identified 312 images needing optimization
       ✓ Applying smart crop for mobile viewports
       ✓ Generating WebP variants
       ✓ Updating image references
       ✓ Estimated bandwidth savings: 45%
```

## Getting Started

### Prerequisites

- AEM as a Cloud Service environment
- Adobe IMS Organization with Agent access
- Beta program enrollment (contact: aemagentsteam@adobe.com)

### Quick Start

1. **Access the AI Assistant**
   - Navigate to any AEM console (Sites, Assets, Forms)
   - Click the AI Assistant icon in the header
   - Or use keyboard shortcut: `Cmd/Ctrl + /`

2. **Start with Simple Prompts**
   ```
   "Show me all pages modified in the last week"
   "Find images without alt text in the DAM"
   "List content fragments using the Article model"
   ```

3. **Progress to Complex Operations**
   ```
   "Create a landing page for the Q2 campaign using the hero,
    feature grid, and CTA components"
   ```

## Project Structure

```
agentic-aem-cms/
├── README.md                    # This file
├── docs/
│   ├── agents/                  # Detailed agent documentation
│   │   ├── experience-production.md
│   │   ├── experience-modernization.md
│   │   ├── content-optimization.md
│   │   ├── discovery.md
│   │   ├── development.md
│   │   └── governance.md
│   ├── architecture/            # Architecture deep-dives
│   │   ├── agent-orchestrator.md
│   │   ├── reasoning-engine.md
│   │   └── knowledge-base.md
│   ├── use-cases/               # Real-world use cases
│   │   ├── content-migration.md
│   │   ├── bulk-updates.md
│   │   ├── form-generation.md
│   │   └── asset-optimization.md
│   └── best-practices/          # Implementation guides
│       ├── prompt-engineering.md
│       ├── governance-setup.md
│       └── workflow-design.md
├── examples/
│   ├── prompts/                 # Sample prompts library
│   ├── workflows/               # Workflow configurations
│   └── integrations/            # Integration examples
└── diagrams/                    # Architecture diagrams
```

## Use Cases

| Use Case | Agent | Documentation |
|----------|-------|---------------|
| Bulk content updates from Jira tickets | Experience Production | [View](docs/use-cases/bulk-updates.md) |
| AEM Sites to EDS migration | Experience Modernization | [View](docs/use-cases/content-migration.md) |
| Adaptive form generation | Experience Production | [View](docs/use-cases/form-generation.md) |
| DAM asset optimization | Content Optimization | [View](docs/use-cases/asset-optimization.md) |
| Semantic content search | Discovery | [View](docs/use-cases/semantic-search.md) |
| Brand compliance validation | Governance | [View](docs/use-cases/brand-compliance.md) |

## Agentic Patterns

### Pattern 1: Human-in-the-Loop

For critical content changes, agents pause for human approval:

```
┌──────────┐    ┌───────────┐    ┌──────────┐    ┌───────────┐
│  Prompt  │───▶│  Agent    │───▶│  Review  │───▶│  Publish  │
│          │    │  Executes │    │  (Human) │    │           │
└──────────┘    └───────────┘    └──────────┘    └───────────┘
```

### Pattern 2: Fully Autonomous

For low-risk, high-volume operations:

```
┌──────────┐    ┌───────────┐    ┌───────────┐    ┌───────────┐
│  Trigger │───▶│  Agent    │───▶│  Execute  │───▶│  Report   │
│  (Jira)  │    │  Plans    │    │  Changes  │    │  Results  │
└──────────┘    └───────────┘    └───────────┘    └───────────┘
```

### Pattern 3: Multi-Agent Collaboration

For complex workflows requiring multiple capabilities:

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Discovery  │───▶│  Production │───▶│ Optimization│
│  Find pages │    │  Update     │    │  Optimize   │
└─────────────┘    └─────────────┘    └─────────────┘
```

## Best Practices

### Prompt Engineering

**Be Specific**
```
❌ "Update the website"
✅ "Update the hero headline on /content/mysite/en/products
    to 'New Product Line Available Now'"
```

**Provide Context**
```
❌ "Add an image"
✅ "Add the product-hero.jpg image from /content/dam/products
    to the hero component, with alt text 'New product showcase'"
```

**Define Scope**
```
❌ "Fix all the images"
✅ "Optimize images in /content/dam/campaigns/summer-2024
    for web delivery (max 1200px width, WebP format)"
```

### Governance Setup

1. **Define approval workflows** for each content type
2. **Set up brand guidelines** in the Knowledge Base
3. **Configure content policies** for automated validation
4. **Establish audit logging** for agent actions

## Resources

### Official Documentation

- [AI in AEM Overview](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/ai-in-aem/home)
- [Agent Orchestrator](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/ai-in-aem/agent-orchestrator)
- [Experience Modernization Console](https://aemcoder.adobe.io)

### Beta Program

To join the AEM Agents beta program:
- Email: aemagentsteam@adobe.com
- Include your IMS Org ID and use case description

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) before submitting a PR.

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.

---

**Note**: Adobe Experience Platform Agents are currently in Beta. Features and capabilities may change.
