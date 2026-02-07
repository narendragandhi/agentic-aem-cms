# Discovery Agent

> Semantic search, content discovery, and intelligent content retrieval

## Overview

The Discovery Agent provides **intelligent content discovery** capabilities using semantic search and AI-powered understanding. It helps users find content, understand relationships, and surface insights across the entire content repository.

## Key Capabilities

| Capability | Description |
|------------|-------------|
| Semantic Search | Natural language content queries |
| Content Relationships | Understand content connections |
| Asset Discovery | Find assets by description or visual similarity |
| Content Audit | Analyze content inventory and gaps |
| Metadata Enrichment | Auto-tag and categorize content |

## Use Cases

### 1. Natural Language Search

```
User: "Find all content about sustainability from the last quarter"

Agent: Search Results: Sustainability Content (Q4 2023)
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Pages (12 results):
       ├── /content/mysite/en/sustainability/report-2023
       │   "Annual Sustainability Report 2023"
       │   Last modified: Dec 15, 2023
       │
       ├── /content/mysite/en/blog/green-initiatives
       │   "Our Green Initiatives: A Year in Review"
       │   Last modified: Nov 28, 2023
       │
       ├── /content/mysite/en/about/environment
       │   "Environmental Commitment"
       │   Last modified: Oct 10, 2023
       │
       └── ... (9 more results)

       Assets (45 results):
       ├── /content/dam/sustainability/solar-panels.jpg
       ├── /content/dam/reports/sustainability-2023.pdf
       └── ... (43 more results)

       Content Fragments (8 results):
       ├── /content/dam/fragments/eco-initiatives
       └── ... (7 more results)
```

### 2. Content Gap Analysis

```
User: "What topics are we missing content for in our product documentation?"

Agent: Content Gap Analysis: Product Documentation
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Current Coverage:
       ✓ Getting Started (15 articles)
       ✓ Installation (8 articles)
       ✓ Configuration (22 articles)
       ✓ Troubleshooting (12 articles)

       Gaps Identified:
       ⚠ API Reference
         - Only 3 of 15 APIs documented
         - Missing: Authentication, Webhooks, GraphQL

       ⚠ Integration Guides
         - No content for top 5 integrations
         - Competitors have 3x more integration docs

       ⚠ Video Tutorials
         - Only 2 videos vs. 25 text articles
         - User feedback requests video content

       ⚠ Localization
         - English only (12 markets need translations)

       Recommendations:
       1. Prioritize API documentation (high search volume)
       2. Create integration guides for Salesforce, SAP
       3. Develop video series for complex workflows
```

### 3. Asset Discovery by Description

```
User: "Find images of people using laptops in office settings"

Agent: Visual Asset Search Results
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Found 34 matching assets:

       High Relevance (90%+):
       ├── /content/dam/stock/office-collaboration-01.jpg
       │   Tags: office, laptop, teamwork, professional
       │   Dimensions: 4000x2667
       │
       ├── /content/dam/lifestyle/remote-work-03.jpg
       │   Tags: laptop, home-office, professional
       │   Dimensions: 3840x2560
       │
       └── ... (12 more)

       Medium Relevance (70-90%):
       ├── /content/dam/events/conference-room-meeting.jpg
       └── ... (20 more)

       Filters available:
       • Orientation (landscape/portrait)
       • Minimum resolution
       • License type
       • Date range
```

### 4. Content Relationship Mapping

```
User: "Show me how the homepage content relates to other pages"

Agent: Content Relationship Map: Homepage
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       /content/mysite/en (Homepage)
       │
       ├── References (outgoing links):
       │   ├── /content/mysite/en/products (Hero CTA)
       │   ├── /content/mysite/en/about (Navigation)
       │   ├── /content/mysite/en/contact (Footer)
       │   └── /content/mysite/en/blog (Featured Articles)
       │
       ├── Experience Fragments Used:
       │   ├── /content/experience-fragments/header
       │   ├── /content/experience-fragments/footer
       │   └── /content/experience-fragments/promo-banner
       │
       ├── Assets Used:
       │   ├── /content/dam/heroes/hero-main.jpg
       │   ├── /content/dam/logos/company-logo.svg
       │   └── /content/dam/products/featured-*.jpg (5 images)
       │
       └── Incoming References (linking to homepage):
           ├── 45 internal pages link here
           ├── 12 external sites link here
           └── Google: Position 1 for brand terms
```

### 5. Duplicate Content Detection

```
User: "Find duplicate or near-duplicate content across the site"

Agent: Duplicate Content Analysis
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Exact Duplicates (5 sets):
       ⚠ Set 1 (3 pages, identical):
         - /content/mysite/en/legal/privacy
         - /content/mysite/en/about/privacy-policy
         - /content/mysite/fr/legal/privacy (should be translated)

       ⚠ Set 2 (2 pages, identical):
         - /content/mysite/en/products/widget-a
         - /content/mysite/en/products/widget-a-copy

       Near Duplicates (12 sets, >80% similar):
       ⚠ Set 1 (90% similar):
         - /content/mysite/en/blog/intro-to-ai
         - /content/mysite/en/resources/ai-overview
         Difference: Minor rewording, same core content

       Recommendations:
       1. Consolidate privacy pages → single canonical
       2. Delete product-widget-a-copy (orphan page)
       3. Merge AI articles with redirects

       → Total potential pages to consolidate: 23
```

## Search Syntax

### Query Examples

```
# Natural language
"product pages updated last week"

# Specific content types
type:page path:/content/mysite/en/products

# Asset searches
type:asset format:pdf author:"John Smith"

# Content fragments
type:fragment model:article tag:featured

# Complex queries
type:page modified:>2024-01-01 tag:campaign NOT path:*/archive/*

# Semantic similarity
similar:/content/mysite/en/products/widget-a

# By component
component:hero contains:"summer sale"
```

### Filter Options

| Filter | Description | Example |
|--------|-------------|---------|
| `type:` | Content type | `type:page`, `type:asset`, `type:fragment` |
| `path:` | Content path | `path:/content/mysite/en/*` |
| `modified:` | Last modified date | `modified:>2024-01-01` |
| `created:` | Creation date | `created:2023-*` |
| `author:` | Content author | `author:"Jane Doe"` |
| `tag:` | Content tags | `tag:featured` |
| `template:` | Page template | `template:product-page` |
| `model:` | CF model | `model:article` |
| `format:` | Asset format | `format:jpg,png` |
| `status:` | Workflow status | `status:published` |

## Content Intelligence

### Auto-Tagging

```
User: "Auto-tag all untagged assets in the product folder"

Agent: Auto-Tagging: /content/dam/products
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Processing: 234 untagged assets

       Tags Applied:
       ✓ Product category tags (234 assets)
       ✓ Color tags (198 assets)
       ✓ Composition tags (234 assets)
       ✓ Subject detection (189 assets)

       Sample Results:
       product-laptop-01.jpg:
         → laptop, technology, silver, studio-shot, no-people

       team-photo-03.jpg:
         → people, group, professional, office, diverse

       → All assets tagged and indexed
```

### Content Summarization

```
User: "Summarize the content in our annual report section"

Agent: Content Summary: Annual Report Section
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Overview:
       The annual report section contains 15 pages and 45 assets
       covering company performance, strategy, and financials
       for fiscal year 2023.

       Key Topics:
       • Financial Performance (5 pages)
         - Revenue growth: +15% YoY
         - Market expansion highlights

       • Strategic Initiatives (4 pages)
         - Digital transformation progress
         - Sustainability commitments

       • Leadership Messages (3 pages)
         - CEO letter, CFO commentary

       • Data & Visualizations (3 pages)
         - Interactive charts, infographics

       Reading Time: ~45 minutes total
       Last Updated: March 2024
```

## Configuration

### Agent Settings

```json
{
  "agent": "discovery",
  "settings": {
    "searchScope": [
      "/content/mysite",
      "/content/dam/mysite"
    ],
    "indexing": {
      "fullTextSearch": true,
      "semanticSearch": true,
      "imageRecognition": true,
      "pdfExtraction": true
    },
    "autoTagging": {
      "enabled": true,
      "confidence": 0.8,
      "taxonomies": [
        "/content/cq:tags/mysite"
      ]
    },
    "duplicateDetection": {
      "similarityThreshold": 0.8,
      "excludePaths": ["/content/*/archive/*"]
    }
  }
}
```

## API Access

### Search API

```
POST /api/agent/discovery/search
Content-Type: application/json

{
  "query": "product documentation about APIs",
  "filters": {
    "type": ["page", "fragment"],
    "path": "/content/mysite/en/docs",
    "modified": ">2024-01-01"
  },
  "options": {
    "limit": 20,
    "offset": 0,
    "highlight": true,
    "facets": ["tag", "template", "author"]
  }
}
```

### Response

```json
{
  "total": 45,
  "results": [
    {
      "path": "/content/mysite/en/docs/api-guide",
      "title": "API Developer Guide",
      "excerpt": "Complete guide to our <em>REST APIs</em>...",
      "score": 0.95,
      "metadata": {
        "type": "page",
        "template": "documentation",
        "modified": "2024-02-15T10:30:00Z",
        "author": "Technical Writing Team"
      }
    }
  ],
  "facets": {
    "tag": [
      { "value": "api", "count": 23 },
      { "value": "developer", "count": 18 }
    ]
  }
}
```

## Best Practices

1. **Structured Metadata**: Better metadata = better search results
2. **Consistent Tagging**: Use controlled vocabularies
3. **Regular Audits**: Run content gap analysis quarterly
4. **Clean Duplicates**: Consolidate similar content
5. **Index Optimization**: Configure search scope appropriately

## Related Agents

- [Experience Production Agent](experience-production.md) - Create content based on gaps
- [Content Optimization Agent](content-optimization.md) - Optimize discovered content
- [Governance Agent](governance.md) - Validate content compliance

## Resources

- [Oak Search](https://jackrabbit.apache.org/oak/docs/query/lucene.html)
- [AEM Assets Smart Tags](https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/assets/manage/smart-tags.html)
- [Content Fragment Search](https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/headless/content-fragments-search.html)
