# Migration Troubleshooting Guide

> Common issues and solutions for AEM to Edge Delivery Services migrations

## Quick Diagnostics

### Run Full Diagnostic

```
User: "Run full diagnostic on the migration"

Agent: Migration Diagnostic Report
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       ✓ Component Mapping: Complete
       ✓ Content Transformation: 89%
       ✓ Asset Migration: Complete
       ✓ Preview Deployment: Failed

       Issues Found: 4
       ├── Critical: 1
       ├── High: 2
       └── Medium: 1

       → Show detailed report? [Y/N]
```

## Common Issues

### Issue 1: Component Mapping Failures

**Symptom**: "Unable to map component to EDS block"

**Diagnosis**:
```
User: "Debug component mapping for mysite/components/custom-product"

Agent: Component Mapping Analysis
       ━━━━━━━━━━━━━━━━━━━━━━━━━━

       Source: mysite/components/custom-product
       Resource Type: custom/product

       Issues:
       1. No direct EDS block equivalent
       2. Contains dynamic server-side logic
       3. References external services

       Options:
       1. Create custom block (recommended)
       2. Replace with standard block combination
       3. Use iframe embed for complex components

       → Generate custom block template? [Y/N]
```

**Solution**:
```javascript
// blocks/custom-product/custom-product.js
export default function decorate(block) {
  const [config, ...items] = [...block.children];
  
  items.forEach(item => {
    item.classList.add('product-item');
  });
  
  block.classList.add('custom-product-list');
}
```

---

### Issue 2: Content Transformation Errors

**Symptom**: "JCR to document transformation failed"

**Diagnosis**:
```
User: "Why did transformation fail for /content/mysite/en/products/legacy"

Agent: Transformation Error Analysis
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Page: /content/mysite/en/products/legacy
       Error: Invalid content structure

       Root Causes:
       1. Nested components exceeding 3 levels
       2. Unsupported resource type: parsys
       3. Reference to deleted asset

       Affected Components:
       • hero → OK
       • content → OK
       • nested/paragraphs → ERROR: Nested parsys
       • footer → OK

       Recommendation:
       Flatten nested structure or use multiple blocks
```

**Solution**:
```markdown
<!-- Before (nested) -->
<div class="nested">
  <div class="paragraphs">
    <p>Content here</p>
  </div>
</div>

<!-- After (flattened) -->
<p>Content here</p>
```

---

### Issue 3: Broken Links After Migration

**Symptom**: Links return 404 on EDS

**Diagnosis**:
```
User: "Find broken links in migrated content"

Agent: Link Analysis Report
       ━━━━━━━━━━━━━━━━━━━

       Total Links: 1,247
       Checked: 1,247

       Results:
       ┌─────────────┬────────┐
       │ Status      │ Count  │
       ├─────────────┼────────┤
       │ ✓ Valid     │ 1,198  │
       │ ⚠ Warning  │ 34     │
       │ ✗ Broken   │ 15     │
       └─────────────┴────────┘

       Broken Links:
       • /content/mysite/en/old-page (deleted)
       • /content/dam/deleted-image.jpg (missing)
       • /products/legacy-item (moved)

       Fix Options:
       1. Remove broken links
       2. Create redirect mappings
       3. Restore missing content
```

**Solution**:
```yaml
# redirects.yaml
# Add to fstab.yaml
redirects:
  - from: /old-page
    to: /new-page
  - from: /products/legacy-item
    to: /products/current-item
```

---

### Issue 4: Image Asset Not Found

**Symptom**: Images show as broken in EDS preview

**Diagnosis**:
```
User: "Debug missing image on /content/mysite/en/home"

Agent: Image Resolution Debug
       ━━━━━━━━━━━━━━━━━━━━━

       Page: /content/mysite/en/home
       Component: hero
       Image Path: /content/dam/products/hero.png

       Resolution Path:
       /content/dam/products/hero.png
           ↓ (published)
       /publish/content/dam/products/hero.png
           ↓ (EDS)
       https://main--site--org.hlx.media/dam/products/hero.png

       Issue: Asset not published to target

       Resolution:
       1. Publish asset in AEM
       2. Or add to migration manifest
```

**Solution**:
```json
{
  "assetMigration": {
    "includeUnpublished": true,
    "autoPublish": true
  }
}
```

---

### Issue 5: Preview Deployment Fails

**Symptom**: "Preview deployment failed"

**Diagnosis**:
```
User: "Why did preview deployment fail?"

Agent: Deployment Error Analysis
       ━━━━━━━━━━━━━━━━━━━━━

       Error: Build failed

       Build Log:
       ┌─────────────────────────────────────┐
       │ 12:34:01 Building blocks...         │
       │ 12:34:15 ERROR: Block not found     │
       │            blocks/hero/hero.js       │
       │ 12:34:16 Build failed               │
       └─────────────────────────────────────┘

       Missing Files:
       • blocks/hero/hero.js
       • blocks/hero/hero.css

       Resolution:
       1. Run: aem-migration generate-blocks
       2. Or manually create block files
```

**Solution**:
```bash
# Generate missing blocks
aem-migration generate-blocks --component hero
```

---

### Issue 6: Style Mismatch

**Symptom**: EDS page looks different from AEM original

**Diagnosis**:
```
User: "Why does the migrated page look different?"

Agent: Style Comparison Analysis
       ━━━━━━━━━━━━━━━━━━━━━

       AEM Original vs EDS Migration:

       Element          │ AEM        │ EDS        │ Match
       ─────────────────┼────────────┼────────────┼──────
       Hero bg          │ #0066CC    │ #0066CC    │ ✓
       Font family      │ Helvetica  │ Arial      │ ✗
       Button radius    │ 4px        │ 0px        │ ✗
       Spacing          │ 24px       │ 16px       │ ✗

       Style Differences: 12

       Top Issues:
       1. CSS not fully migrated
       2. Missing font imports
       3. Responsive breakpoints differ
```

**Solution**:
```css
/* Add to styles.css */
.hero {
  background-color: #0066CC;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  border-radius: 4px;
  padding: 24px;
}

@media (min-width: 768px) {
  .hero {
    padding: 48px;
  }
}
```

---

### Issue 7: Large Content Migration Timeout

**Symptom**: Migration times out for large sites

**Diagnosis**:
```
User: "Migration timed out after 2 hours"

Agent: Performance Analysis
       ━━━━━━━━━━━━━━━━━━━

       Site Size: 50,000 pages
       Migration Time: 2 hours (timeout at 2h)
       
       Bottlenecks:
       1. Image processing: 45 minutes (38%)
       2. Component mapping: 30 minutes (25%)
       3. Content transformation: 25 minutes (21%)
       4. Other: 20 minutes (16%)

       Recommendations:
       1. Enable parallel processing
       2. Skip image optimization (do post-migration)
       3. Split into multiple migrations
```

**Solution**:
```json
{
  "migration": {
    "parallelWorkers": 8,
    "skipImageOptimization": true,
    "batchSize": 100,
    "timeout": 7200000
  }
}
```

---

## Debug Commands

### Component Analysis

```bash
# Analyze specific component
aem-migration analyze-component /apps/mysite/components/hero

# List all components
aem-migration list-components --path /apps/mysite/components

# Check component usage
aem-migration component-usage --component hero
```

### Content Validation

```bash
# Validate specific path
aem-migration validate --path /content/mysite/en/products

# Full content audit
aem-migration audit --full

# Check link health
aem-migration check-links --scope /content/mysite/en
```

### Deployment Debug

```bash
# Check deployment status
aem-migration deployment status

# View build logs
aem-migration deployment logs --last

# Force redeploy
aem-migration deploy --force
```

---

## Error Code Reference

| Code | Meaning | Solution |
|------|---------|----------|
| `E001` | Component not found | Run component analysis |
| `E002` | Invalid content structure | Flatten nested components |
| `E003` | Missing asset | Publish asset or update reference |
| `E004` | Build failed | Check block JavaScript syntax |
| `E005` | Preview timeout | Split migration into batches |
| `E006` | Authentication failed | Re-run auth setup |
| `E007` | Rate limited | Wait and retry |
| `E008` | Repository full | Clean up old branches |

---

## Recovery Procedures

### Full Rollback

```
User: "Rollback entire migration"

Agent: Migration Rollback
       ━━━━━━━━━━━━━━━━━

       This will:
       • Delete EDS content branch
       • Restore AEM URLs
       • Clear CDN cache

       Estimated time: 5 minutes

       WARNING: This cannot be undone.

       → Type "ROLLBACK" to confirm:
```

### Partial Rollback

```
User: "Rollback only the blog section"

Agent: Partial Rollback: Blog
       ━━━━━━━━━━━━━━━━━━━━

       Scope: /content/mysite/en/blog
       Pages: 156

       This will:
       • Delete blog content from EDS
       • Preserve other migrated content

       → Proceed? [Y/N]
```

### Resume Failed Migration

```
User: "Resume migration after failure"

Agent: Migration Resume
       ━━━━━━━━━━━━━━━━

       Last Status: Failed at 45%
       Completed: 2,234 pages
       Remaining: 2,734 pages

       Resume from checkpoint? [Y/N]
```

---

## Getting Help

### Generate Support Bundle

```
User: "Generate support bundle"

Agent: Support Bundle Created
       ━━━━━━━━━━━━━━━━━━━

       Files included:
       • migration-log.txt
       • component-analysis.json
       • content-audit.csv
       • build-logs.log

       Location: /tmp/aem-migration-support.zip

       → Upload to support portal? [Y/N]
```

### Export Debug Info

```
User: "Export debug information"

Agent: Debug Export
       ━━━━━━━━━━━━━

       Exporting:
       ✓ Configuration
       ✓ Component mappings
       ✓ Transformation logs
       ✓ Error details

       → Download debug.json? [Y/N]
```
