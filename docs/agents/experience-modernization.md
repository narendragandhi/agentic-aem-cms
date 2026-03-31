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

[Get Started](https://example.com/products)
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

## Additional Use Cases

### 4. Multi-language/Multi-region Migration

```
User: "Migrate our multilingual site (English, Spanish, French) to EDS"

Agent: Multi-language Migration Analysis
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Source Languages:
       • English (en) - 450 pages - Primary
       • Spanish (es) - 234 pages
       • French (fr) - 198 pages

       Language Copy Structure Found:
       /content/mysite/en (master)
         └── /content/mysite/es
         └── /content/mysite/fr

       Migration Strategy: Language Master First
       ✓ English: Full migration (baseline)
       ✓ Spanish: Copy from English + translate
       ✓ French: Copy from English + translate

       EDS Locale Structure:
       /en/ (default)
       /es/
       /fr/

       Generated Locale Configuration:
       • Root folders: /en, /es, /fr
       • Navigation: Auto-detected from URL
       • hreflang tags: Configured
       • Fallback: en → es → fr

       Spreadsheet Templates Created:
       • en/ (450 rows)
       • es/ (234 rows) 
       • fr/ (198 rows)

       → Preview: https://main--mysite--org.hlx.page/en
       → Preview: https://main--mysite--org.hlx.page/es
       → Preview: https://main--mysite--org.hlx.page/fr
```

**Configuration for multilingual:**

```json
{
  "agent": "experience-modernization",
  "settings": {
    "languages": ["en", "es", "fr"],
    "sourceRoot": "/content/mysite",
    "languageCopyStrategy": "language-master-first",
    "translationWorkflow": {
      "enabled": true,
      "provider": "adobe-translation",
      "targetLocales": ["es", "fr"]
    },
    "hreflang": {
      "enabled": true,
      "defaultLocale": "en"
    }
  }
}
```

### 5. Content Fragment to EDS Model Migration

```
User: "Migrate our product Content Fragments to EDS"

Agent: Content Fragment Migration Analysis
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Found Content Fragment Models:
       • Product (45 fragments)
       • Author (23 fragments)
       • Location (12 fragments)
       • Event (34 fragments)

       Migration Mapping:
       ━━━━━━━━━━━━━━━━━━━━━━

       Product CFM → Franklin Model
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       • name (text) → name field
       • sku (text) → sku field
       • price (number) → price field
       • description (rich text) → description (multiline)
       • images (asset[]) → images (gallery)
       •规格 (fragment[]) → specifications (nested)
       • variants (fragment[]) → variants (repeatable)
       
       ✓ Generated: models/product.yaml
       ✓ Generated: blocks/product-detail/
       
       Author CFM → Franklin Model
       ━━━━━━━━━━━━━━━━━━━━━━━━━━
       • name (text) → author field
       • bio (text) → bio (multiline)
       • photo (asset) → photo (image)
       • socialLinks (text[]) → social (links)
       
       ✓ Generated: models/author.yaml
       ✓ Generated: blocks/author-bio/
```

**Content Fragment to Model Mapping:**

| CFM Field Type | EDS Model Field | Notes |
|----------------|-----------------|-------|
| `text` | `text` | Single line |
| `text` (multiline) | `multiline` | Multi-line text |
| `richtext` | `multiline (html)` | Rich text with formatting |
| `number` | `number` | Integer or decimal |
| `boolean` | `select` | true/false options |
| `date` | `date` | Date picker |
| `asset` | `image` | Single image reference |
| `asset[]` | `gallery` | Multiple images |
| `fragment` | `select (page)` | Single fragment reference |
| `fragment[]` | `multiline (paths)` | Multiple fragment references |
| `tag` | `select (tags)` | Tags/metadata |
| `option` | `select` | Dropdown selection |

### 6. DAM Asset Migration with Metadata

```
User: "Migrate product images from DAM to EDS with metadata"

Agent: DAM Asset Migration Report
       ━━━━━━━━━━━━━━━━━━━━━━━━━━

       Source: /content/dam/products (1,247 assets)
       
       Asset Types Found:
       • Images: 892 (jpg, png, webp)
       • Videos: 45 (mp4, webm)
       • Documents: 310 (pdf)

       Metadata to Preserve:
       ✓ Title (845 assets)
       ✓ Description (723 assets)
       ✓ Keywords/Tags (1,102 assets)
       ✓ Copyright (892 assets)
       ✓ Create Date (all)
       
       Migration Strategy:
       ━━━━━━━━━━━━━━━━━━━━
       • Folder structure: /content/dam → /media
       • Image optimization: WebP + responsive
       • Video: Transcode to HLS
       • PDF: Keep original + generate thumbnail
       
       Processing Assets...
       ━━━━━━━━━━━━━━━━━━━━
       ✓ Optimized: 892 images → WebP
       ✓ Generated: 2,676 responsive variants
       ✓ Transcoded: 45 videos → HLS
       ✓ Thumbnails: 310 PDFs
       
       Metadata Mapping:
       • dc:title → alt text
       • dc:description → caption
       • cq:tags → keywords (frontmatter)
       
       Generated Frontmatter Example:
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       ---
       title: "Summer Collection Hero"
       description: "Featured product from summer 2024"
       keywords: ["summer", "2024", "featured"]
       copyright: "© 2024 Company Name"
       ---
       
       → Preview: https://main--mysite--org.hlx.page/media
       → Assets: 1,247 migrated
```

**DAM Migration Configuration:**

```json
{
  "assetMigration": {
    "enabled": true,
    "sourceRoot": "/content/dam",
    "targetRoot": "/media",
    "strategy": {
      "images": {
        "format": "webp",
        "quality": 80,
        "responsive": true,
        "breakpoints": [400, 800, 1200, 1600, 2000]
      },
      "videos": {
        "transcode": true,
        "formats": ["hls", "mp4"]
      },
      "documents": {
        "keepOriginal": true,
        "generateThumbnail": true
      }
    },
    "metadata": {
      "preserve": ["dc:title", "dc:description", "cq:tags", "dc:rights"],
      "mapToFrontmatter": true
    }
  }
}
```

## Migration Playbooks

### Retail/E-commerce Migration Playbook

| Phase | Tasks | Duration |
|-------|-------|----------|
| 1. Assessment | Component audit, traffic analysis | 1 week |
| 2. Design | Block design, mobile-first approach | 1 week |
| 3. Migration | Products, categories, content | 2 weeks |
| 4. Integration | Cart, checkout, payment | 2 weeks |
| 5. Testing | UAT, performance, security | 1 week |
| 6. Launch | DNS switch, monitoring | 1 week |

### Publishing/Media Migration Playbook

| Phase | Tasks | Duration |
|-------|-------|----------|
| 1. Assessment | Article types, asset volume | 3 days |
| 2. Model Design | Article, author, category models | 1 week |
| 3. Content Migration | Articles, authors, archives | 1 week |
| 4. SEO Preservation | Redirects, metadata, sitemap | 3 days |
| 5. Launch | Go-live, monitoring | 3 days |

## Related Agents

- [Experience Production Agent](experience-production.md) - Create new EDS content
- [Content Optimization Agent](content-optimization.md) - Optimize migrated content
- [Development Agent](development.md) - Debug migration issues

## Resources

- [Edge Delivery Services](https://www.aem.live)
- [AEM Coder](https://aemcoder.adobe.io)
- [Block Collection](https://www.aem.live/developer/block-collection)
- [Migration Guide](https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/edge-delivery/using.html)
