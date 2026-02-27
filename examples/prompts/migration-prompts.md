# Migration Prompt Templates

> Ready-to-use prompts for AEM to EDS migration tasks

## Site Migration

### Full Site Migration

```
Migrate [SITE_SECTION] from AEM Sites to Edge Delivery Services.

Source: /content/mysite/[SOURCE_PATH]
Target: https://[ORG]-[PROJECT].hlx.page/[TARGET_PATH]

Requirements:
- Map all components to EDS blocks
- Preserve URL structure
- Migrate all assets
- Generate authoring spreadsheets
- Deploy to preview

Configuration:
{
  "excludePaths": ["/content/mysite/[EXCLUDE]*"],
  "componentMappings": {
    "mysite/components/hero": "hero",
    "mysite/components/teaser": "cards"
  }
}
```

### Incremental Migration

```
Migrate only the [SECTION_NAME] section to EDS.

Source: /content/mysite/en/[SECTION]
Target: /[target-path]

Scope:
- [PAGE_COUNT] pages
- [COMPONENT_TYPES] component types
- [ASSET_COUNT] assets

Start with the most visited pages first.
```

---

## Component Migration

### Component Audit

```
Analyze all components under /apps/[PROJECT]/components for EDS migration.

Output:
- List of all components
- Component type (foundation/custom)
- Usage count across site
- Recommended EDS block mapping
- Complexity assessment (simple/complex/unsupported)

Sort by usage count descending.
```

### Custom Block Generation

```
Create an EDS block for [COMPONENT_NAME].

AEM Component:
- Resource type: [RESOURCE_PATH]
- Dialog fields: [FIELD_1], [FIELD_2], [FIELD_3]
- Usage: [COUNT] pages

Generate:
1. Block JavaScript (blocks/[name]/[name].js)
2. Block CSS (blocks/[name]/[name].css)
3. Block HTML structure
4. Example markdown
```

### Component Mapping Review

```
Review component mapping for [COMPONENT_PATH].

Questions:
1. What EDS block should this map to?
2. Are there any field mismatches?
3. Does it require custom JavaScript?
4. What content transformation is needed?

Provide mapping recommendation with justification.
```

---

## Content Operations

### Content Transformation

```
Transform JCR content at [PAGE_PATH] to EDS markdown.

Source format (JCR):
[INSERT JCR SNIPPET]

Target format:
- Use standard EDS blocks
- Preserve semantic meaning
- Convert inline styles to CSS classes
- Update internal links to relative paths
```

### Link Migration

```
Analyze and fix links in migrated content.

Scope: [PATH]
Issues to find:
- Broken internal links
- External links to deprecated domains
- Hardcoded URLs
- Damaged redirect chains

For each issue, provide:
- Current link
- Recommended fix
- Priority (high/medium/low)
```

### Asset Migration

```
Migrate assets from [DAM_PATH] to EDS.

Requirements:
- Preserve folder structure
- Convert to WebP with JPEG fallback
- Generate responsive variants
- Copy metadata to frontmatter
- Update references in content

Source: /content/dam/[FOLDER]
Target: /media/[FOLDER]
```

---

## Validation & Testing

### Pre-Launch Validation

```
Run comprehensive validation on migrated site.

Checklist:
- [ ] All pages render correctly
- [ ] Images load properly
- [ ] Links work (internal and external)
- [ ] Forms function correctly
- [ ] Mobile responsive
- [ ] Performance < 3s LCP
- [ ] Accessibility WCAG AA
- [ ] SEO meta tags present

Output: Validation report with pass/fail for each item.
```

### Visual Regression Test

```
Compare AEM original and EDS migration for [PATH].

Requirements:
1. Screenshot key pages from both environments
2. Highlight visual differences
3. Identify style issues to fix
4. Prioritize by page importance

Pages to test: [LIST]
```

### Performance Benchmark

```
Benchmark migrated EDS site against AEM original.

Metrics:
- Page load time (LCP)
- Time to interactive (TTI)
- First input delay (FID)
- Cumulative layout shift (CLS)

Compare [PAGE_LIST] between:
- AEM: https://[AEM_HOST]
- EDS: https://[ORG]-[PROJECT].hlx.page

Output: Comparison table with improvements.
```

---

## Configuration

### Migration Config Generator

```
Generate migration configuration for [PROJECT_NAME].

Inputs:
- AEM content root: /content/[PROJECT]
- AEM components: /apps/[PROJECT]/components
- Target repo: github.com/[ORG]/[PROJECT]-eds
- Preview domain: [PROJECT]--[ORG].hlx.page

Generate JSON config with:
- Source/target paths
- Component mappings (auto-detected)
- Asset migration settings
- Exclusion patterns
- Block templates
```

### Block Template Generator

```
Generate block templates for [BLOCK_TYPE].

Block type: [TYPE]
Fields:
- [FIELD_NAME]: [FIELD_TYPE]

Generate:
1. Default field structure
2. HTML template
3. CSS styling
4. JavaScript decoration
5. Example markdown
```

---

## Rollback & Recovery

### Rollback Request

```
Rollback [SCOPE] from EDS.

Scope options:
- Full site
- [SECTION] only
- Specific pages: [PAGE_LIST]

Confirm:
- Delete EDS content
- Restore AEM URLs
- Clear CDN cache

Estimated time: [X] minutes
```

### Recovery from Checkpoint

```
Resume migration from last checkpoint.

Last checkpoint:
- Time: [TIMESTAMP]
- Progress: [PERCENT]%
- Pages completed: [COUNT]
- Pages remaining: [COUNT]

Resume and continue migration.
```

---

## Integration

### AEM Coder Integration

```
Open migrated project in AEM Coder.

Project: [PROJECT]-eds
Repo: github.com/[ORG]/[PROJECT]-eds
Branch: [BRANCH]

Open AEM Coder at:
https://aemcoder.adobe.io/[ORG]/[PROJECT]-eds
```

### GitHub Actions Workflow

```
Set up GitHub Actions for EDS deployment.

Triggers:
- Push to main: Deploy to production
- Push to preview: Deploy to preview
- Pull request: Deploy to branch preview

Jobs:
1. Build blocks
2. Run tests
3. Deploy to [ENVIRONMENT]

Generate .github/workflows/deploy.yml
```

---

## Bulk Operations

### Batch Component Update

```
Update [COMPONENT] across all pages in [PATH].

Current value: [OLD_VALUE]
New value: [NEW_VALUE]

Scope:
- [PAGE_COUNT] pages affected
- Preview first, then publish

Confirmation required before execution.
```

### Bulk Content Export

```
Export content from [PATH] to [FORMAT].

Format options:
- Markdown (.md)
- JSON
- CSV
- Excel (.xlsx)

Include:
- Page content
- Metadata
- Component data
- Asset references

Output: [OUTPUT_PATH]
```

---

## Quick Reference

### Common Prompt Patterns

```
# Analyze
"Analyze [PATH] for migration readiness"

# Migrate
"Migrate [PATH] to EDS"

# Validate
"Validate migrated content at [PATH]"

# Fix
"Fix [ISSUE_TYPE] in [PATH]"

# Report
"Generate [REPORT_TYPE] report"
```

### Prompt Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `[PATH]` | Content/Component path | `/content/mysite/en/products` |
| `[PROJECT]` | Project name | `mysite` |
| `[ORG]` | Organization | `adobe` |
| `[COMPONENT]` | Component name | `hero` |
| `[BLOCK]` | EDS block name | `cards` |
| `[SECTION]` | Site section | `blog`, `products` |
| `[COUNT]` | Number | `150` |
| `[FORMAT]` | Output format | `json`, `csv`, `markdown` |

---

## Example Workflows

### Complete Migration Workflow

```
Step 1: Analyze
"Analyze /content/mysite and /apps/mysite/components for migration"

Step 2: Map
"Generate component mapping configuration for mysite"

Step 3: Migrate (pilot)
"Migrate /content/mysite/en/blog to EDS as pilot"

Step 4: Validate
"Run validation on migrated blog section"

Step 5: Fix
"Fix identified issues in migrated content"

Step 6: Migrate (full)
"Migrate remaining content to EDS"

Step 7: Final validation
"Run full pre-launch validation"

Step 8: Deploy
"Deploy to production and configure CDN"
```

### Incremental Migration Workflow

```
Step 1: Prioritize
"Analyze site sections and recommend migration order by traffic"

Step 2: Migrate section
"Migrate [HIGHEST_PRIORITY_SECTION] to EDS"

Step 3: Validate section
"Validate migrated section"

Step 4: Publish section
"Publish migrated section and update DNS"

Step 5: Repeat
"Repeat steps 2-4 for next section"
```
