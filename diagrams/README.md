# Diagrams

This folder contains architectural and workflow diagrams for the Agentic CMS project.

## Contents

| File | Description |
|------|-------------|
| [architecture-overview.md](architecture-overview.md) | High-level system architecture, components, data flow, and security |
| [agent-workflows.md](agent-workflows.md) | Agent collaboration, content creation, migration, and error recovery flows |
| [api-sequences.md](api-sequences.md) | API authentication, request/response flows, and batch processing |

## Diagram Format

Diagrams are created using:

1. **Mermaid** - Rendered natively by GitHub
   - Flowcharts
   - Sequence diagrams
   - State diagrams

2. **ASCII Art** - Universal compatibility
   - Complex layouts
   - Data flow diagrams

## Viewing Diagrams

### On GitHub
Mermaid diagrams render automatically when viewing `.md` files on GitHub.

### Locally
Use a Markdown viewer with Mermaid support:
- VS Code with Mermaid extension
- Obsidian
- Typora

### Export to Images
Use Mermaid CLI to export:

```bash
npm install -g @mermaid-js/mermaid-cli
mmdc -i architecture-overview.md -o architecture.png
```

## Quick Reference

### Architecture Overview
```
Users → AI Assistant → Orchestrator → Agents → AEM
```

### Agent Types
- **Experience Production** - Content CRUD
- **Experience Modernization** - EDS migration
- **Content Optimization** - Performance & testing
- **Discovery** - Search & analysis
- **Development** - Debugging & builds
- **Governance** - Compliance & validation

### Key Flows
1. Sync operations: < 30s response
2. Async operations: Job queue + webhooks
3. Batch operations: Chunked processing with progress
