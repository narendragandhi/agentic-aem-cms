# Experience Modernization Agent

> Migrate legacy AEM Sites content to Edge Delivery Services

## Overview

The Experience Modernization Agent automates the migration of traditional AEM Sites content to **Edge Delivery Services (EDS)**. It analyzes existing components, maps them to EDS blocks, and generates the necessary configurations for a seamless transition.

## Key Capabilities

| Capability | Description |
|------------|-------------|
| Component Analysis | Scans and catalogs existing AEM components |
| Block Mapping | Maps AEM components to EDS block equivalents |
| Content Transformation | Converts JCR content to document-based format |
| Spreadsheet Generation | Creates authoring spreadsheets for content teams |
| Preview Deployment | Deploys migrated content to EDS preview |

## Migration Workflow

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   1. Analyze    │───▶│   2. Map        │───▶│   3. Transform  │
│   Current Site  │    │   Components    │    │   Content       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                       │
┌─────────────────┐    ┌─────────────────┐    ┌───────▼─────────┐
│   6. Deploy     │◀───│   5. Generate   │◀───│   4. Create     │
│   to Preview    │    │   Blocks        │    │   Models        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Use Cases

### 1. Full Site Migration

```
User: "Migrate the product catalog section to Edge Delivery Services"

Agent: Phase 1: Analysis
       ✓ Scanning /content/mysite/en/products
       ✓ Found 234 pages across 12 templates
       ✓ Identified 18 unique component types

       Phase 2: Mapping
       ✓ hero → hero block
       ✓ product-card → cards block (variant: product)
       ✓ specifications-table → table block
       ✓ image-gallery → carousel block
       ⚠ custom-calculator → requires custom block

       Phase 3: Transformation
       ✓ Generated content models
       ✓ Created authoring spreadsheets
       ✓ Transformed 234 pages

       Phase 4: Deployment
       ✓ Deployed to preview environment
       → Review at: https://main--mysite--org.hlx.page/products
```

### 2. Component Migration Analysis

```
User: "Analyze which components can be migrated to EDS blocks"

Agent: Component Migration Analysis
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       ✅ Direct Mapping (15 components):
       • hero → hero block
       • teaser → cards block
       • text → default content
       • image → default content
       • button → buttons block
       • accordion → accordion block
       • tabs → tabs block
       • carousel → carousel block
       • columns → columns block
       • table → table block
       • embed → embed block
       • video → video block
       • list → list block
       • separator → section break
       • breadcrumb → breadcrumb block

       ⚠️ Requires Custom Block (3 components):
       • product-configurator (complex state)
       • mortgage-calculator (business logic)
       • store-locator (external API)

       ❌ Not Supported (2 components):
       • legacy-flash-player
       • activex-control
```

### 3. Incremental Migration

```
User: "Start with migrating just the blog section first"

Agent: Incremental Migration: Blog Section
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Scope: /content/mysite/en/blog
       Pages: 156 blog posts + 12 category pages

       ✓ Created blog content model
       ✓ Generated article spreadsheet
       ✓ Migrated content to /blog folder
       ✓ Created block definitions:
         - blocks/article-header/
         - blocks/author-bio/
         - blocks/related-posts/
       ✓ Set up preview environment

       Migration Summary:
       • Blog posts: 156/156 ✓
       • Categories: 12/12 ✓
       • Authors: 8 profiles created

       → Preview: https://main--mysite--org.hlx.page/blog
```

## Component to Block Mapping

### Standard Mappings

| AEM Component | EDS Block | Notes |
|---------------|-----------|-------|
| `hero` | `hero` | Direct mapping |
| `teaser` | `cards` | Multiple teasers → cards |
| `text` | Default content | Rendered as paragraphs |
| `image` | Default content | With picture element |
| `title` | Default content | Rendered as heading |
| `carousel` | `carousel` | Slide structure preserved |
| `accordion` | `accordion` | FAQ pattern |
| `tabs` | `tabs` | Tab panel structure |
| `table` | `table` | Direct mapping |
| `embed` | `embed` | YouTube, Vimeo, etc. |
| `experiencefragment` | `fragment` | XF → section |

### Custom Block Generation

When no standard mapping exists, the agent generates custom blocks:

```javascript
// Generated: blocks/product-card/product-card.js
export default function decorate(block) {
  const rows = [...block.children];

  rows.forEach((row) => {
    const [imageCol, contentCol] = [...row.children];

    if (imageCol) {
      imageCol.classList.add('product-image');
      const img = imageCol.querySelector('img');
      if (img) img.loading = 'lazy';
    }

    if (contentCol) {
      contentCol.classList.add('product-content');
      const price = contentCol.querySelector('.price');
      if (price) {
        price.classList.add('product-price');
      }
    }
  });

  block.classList.add('product-card-container');
}
```

## Content Transformation

### JCR to Document Format

**Before (JCR Structure)**:
```xml
<jcr:root>
  <hero jcr:primaryType="nt:unstructured"
        sling:resourceType="mysite/components/hero"
        title="Welcome to Our Site"
        description="Your journey starts here"
        ctaText="Get Started"
        ctaLink="/content/mysite/en/products"/>
</jcr:root>
```

**After (Document Format)**:
```markdown
# Welcome to Our Site

Your journey starts here

[Get Started](/products)
```

### Spreadsheet Generation

For structured content, the agent generates Google Sheets or Excel templates:

```
| title              | description           | cta-text    | cta-link   |
|--------------------|-----------------------|-------------|------------|
| Welcome to Our Site| Your journey starts   | Get Started | /products  |
| Summer Sale        | Save up to 50%        | Shop Now    | /sale      |
```

## Configuration

### Migration Settings

```json
{
  "agent": "experience-modernization",
  "settings": {
    "sourceRoot": "/content/mysite",
    "targetRepository": "github.com/org/mysite-eds",
    "previewDomain": "main--mysite--org.hlx.page",
    "componentMappings": {
      "mysite/components/hero": "hero",
      "mysite/components/product-card": "cards (product)"
    },
    "excludePaths": [
      "/content/mysite/en/internal",
      "/content/mysite/en/legacy"
    ],
    "assetMigration": {
      "enabled": true,
      "targetPath": "/media",
      "optimize": true
    }
  }
}
```

### Block Templates

```json
{
  "blockTemplates": {
    "hero": {
      "structure": "image + content",
      "fields": ["title", "description", "cta"]
    },
    "cards": {
      "structure": "repeatable rows",
      "fields": ["image", "title", "description", "link"]
    }
  }
}
```

## AEM Coder Integration

The Experience Modernization Agent integrates with [AEM Coder](https://aemcoder.adobe.io):

```
User: "Open the migration project in AEM Coder"

Agent: ✓ Opening AEM Coder
       ✓ Project: mysite-eds-migration
       ✓ Repository: github.com/org/mysite-eds

       Available actions in AEM Coder:
       • Edit block JavaScript
       • Modify block styles
       • Preview changes live
       • Deploy to production
```

## Validation & Testing

### Migration Validation

```
User: "Validate the migrated product pages"

Agent: Validation Report: Product Section
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Content Integrity:
       ✓ All 234 pages migrated
       ✓ All images transferred
       ✓ All links updated

       Visual Comparison:
       ✓ 198 pages match (98% similarity)
       ⚠ 36 pages have minor differences
         - Font rendering variations
         - Spacing adjustments needed

       Performance:
       ✓ Average LCP: 1.2s (was 3.4s)
       ✓ Average CLS: 0.02 (was 0.15)
       ✓ Average FID: 12ms (was 89ms)

       Accessibility:
       ✓ All pages pass WCAG 2.1 AA
```

## Rollback Support

```
User: "Rollback the blog migration"

Agent: Rollback: Blog Section Migration
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       This will:
       • Remove EDS blog content
       • Restore AEM Sites URLs
       • Revert DNS configuration

       Original content in AEM is unchanged.

       Proceed with rollback? [Confirm/Cancel]
```

## Best Practices

1. **Start Small**: Migrate a single section first
2. **Validate Mappings**: Review component-to-block mappings before proceeding
3. **Test Thoroughly**: Use preview environment extensively
4. **Preserve URLs**: Maintain URL structure for SEO
5. **Migrate Assets**: Include DAM assets in migration scope
6. **Train Authors**: Provide training on new authoring workflow

## Limitations

- Complex server-side logic requires custom solutions
- Some AEM features have no EDS equivalent
- Real-time personalization needs alternative approach
- Form submissions require backend integration

## Related Agents

- [Experience Production Agent](experience-production.md) - Create new EDS content
- [Content Optimization Agent](content-optimization.md) - Optimize migrated content
- [Development Agent](development.md) - Debug migration issues

## Resources

- [Edge Delivery Services](https://www.aem.live)
- [AEM Coder](https://aemcoder.adobe.io)
- [Block Collection](https://www.aem.live/developer/block-collection)
- [Migration Guide](https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/edge-delivery/using.html)
