# Contributing to Agentic CMS

Thank you for your interest in contributing to Agentic CMS! This document provides guidelines and information for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Style Guidelines](#style-guidelines)
- [Community](#community)

## Code of Conduct

This project adheres to a Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to the maintainers.

### Our Standards

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

### Prerequisites

- Familiarity with Adobe Experience Manager (AEM)
- Understanding of AI/LLM concepts
- Experience with RESTful APIs
- Knowledge of Markdown for documentation

### First-Time Contributors

1. **Fork the repository** - Click the Fork button on GitHub
2. **Clone your fork** - `git clone https://github.com/YOUR-USERNAME/agentic-aem-cms.git`
3. **Add upstream remote** - `git remote add upstream https://github.com/narendragandhi/agentic-aem-cms.git`
4. **Create a branch** - `git checkout -b feature/your-feature-name`

## How to Contribute

### Types of Contributions

| Type | Description | Label |
|------|-------------|-------|
| **Documentation** | Improve or add new documentation | `docs` |
| **Agent Specs** | Define new agent capabilities | `agent` |
| **Use Cases** | Add real-world implementation examples | `use-case` |
| **Integrations** | Add new integration patterns | `integration` |
| **Bug Reports** | Report issues in documentation or examples | `bug` |
| **Feature Requests** | Suggest new features or improvements | `enhancement` |

### Good First Issues

Look for issues labeled `good first issue` - these are specifically curated for new contributors.

### Reporting Bugs

When reporting bugs, please include:

```markdown
## Bug Description
A clear description of the bug.

## Expected Behavior
What you expected to happen.

## Actual Behavior
What actually happened.

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See error

## Environment
- AEM Version:
- Browser (if applicable):
- OS:
```

### Feature Requests

For feature requests, please describe:

```markdown
## Problem Statement
What problem does this solve?

## Proposed Solution
How should this work?

## Alternatives Considered
What other solutions did you consider?

## Additional Context
Any other relevant information.
```

## Development Setup

### Documentation Development

```bash
# Clone the repository
git clone https://github.com/narendragandhi/agentic-aem-cms.git
cd agentic-aem-cms

# Install documentation preview tools (optional)
npm install -g markserv
markserv ./docs

# Or use VS Code with Markdown preview
code .
```

### Mermaid Diagrams

For diagram development:

```bash
# Install Mermaid CLI for local rendering
npm install -g @mermaid-js/mermaid-cli

# Preview a diagram
mmdc -i diagrams/architecture-overview.md -o preview.png
```

### Validation Scripts

```bash
# Check for broken links
npm install -g markdown-link-check
find . -name "*.md" -exec markdown-link-check {} \;

# Lint Markdown files
npm install -g markdownlint-cli
markdownlint "**/*.md"
```

## Pull Request Process

### Before Submitting

1. **Sync with upstream**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Test your changes**
   - Verify all links work
   - Check Mermaid diagrams render
   - Ensure code examples are syntactically correct

3. **Update documentation**
   - Add entries to relevant README files
   - Update table of contents if needed

### PR Template

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Documentation update
- [ ] New agent specification
- [ ] New use case
- [ ] New integration
- [ ] Bug fix
- [ ] Other (describe)

## Checklist
- [ ] I have read the CONTRIBUTING guide
- [ ] My changes follow the style guidelines
- [ ] I have tested my changes locally
- [ ] I have updated relevant documentation
- [ ] I have added appropriate labels
```

### Review Process

1. **Automated Checks** - GitHub Actions run validation
2. **Maintainer Review** - A maintainer will review within 5 business days
3. **Address Feedback** - Make requested changes
4. **Approval & Merge** - Once approved, a maintainer will merge

### Commit Message Format

Use conventional commits:

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `docs`: Documentation changes
- `feat`: New feature or content
- `fix`: Bug fixes
- `refactor`: Code/content restructuring
- `chore`: Maintenance tasks

Examples:
```
docs(agents): add discovery agent semantic search examples

feat(integrations): add Workfront integration guide

fix(webhooks): correct signature verification code example
```

## Style Guidelines

### Markdown

- Use ATX-style headers (`#` not underlines)
- One sentence per line (for better diffs)
- Use fenced code blocks with language specified
- Include alt text for images

### Code Examples

```javascript
// Good: Include comments explaining key concepts
async function processWebhook(event) {
  // Verify signature before processing
  if (!verifySignature(event)) {
    throw new Error('Invalid signature');
  }

  // Process the event
  return handleEvent(event);
}
```

### Diagrams

- Use Mermaid for simple diagrams (GitHub renders natively)
- Use ASCII art for complex layouts
- Include a text description for accessibility

### File Naming

- Use kebab-case: `content-migration.md`
- Be descriptive: `slack-approval-workflow.md` not `slack.md`
- Group related files in directories

## Directory Structure

```
agentic-aem-cms/
├── docs/
│   ├── agents/           # Agent specifications
│   ├── architecture/     # System architecture
│   ├── best-practices/   # Guidelines and patterns
│   ├── integrations/     # Integration guides
│   ├── use-cases/        # Real-world scenarios
│   └── webhooks/         # Webhook recipes
├── examples/
│   ├── integrations/     # Code examples
│   ├── prompts/          # Sample prompts
│   └── workflows/        # Workflow definitions
├── diagrams/             # Architecture diagrams
└── playground/           # Interactive demos
```

## Community

### Getting Help

- **GitHub Discussions** - Ask questions and share ideas
- **Issues** - Report bugs and request features
- **Pull Requests** - Contribute code and documentation

### Recognition

Contributors are recognized in:
- The [Contributors](https://github.com/narendragandhi/agentic-aem-cms/graphs/contributors) page
- Release notes for significant contributions
- The Hall of Fame (coming soon)

### Maintainers

- [@narendragandhi](https://github.com/narendragandhi) - Project Lead

---

## Questions?

If you have questions about contributing, please:
1. Check existing [Issues](https://github.com/narendragandhi/agentic-aem-cms/issues) and [Discussions](https://github.com/narendragandhi/agentic-aem-cms/discussions)
2. Open a new Discussion if your question isn't answered
3. Reach out to maintainers

Thank you for contributing!
