# Use Case: Bulk Content Updates

Automate large-scale content modifications using AI agents.

## Scenario

A marketing team needs to update hundreds of product pages with new pricing, disclaimers, and promotional banners for a major campaign launch.

## Traditional Approach

### Manual Process
1. Export page list to spreadsheet
2. Manually update each page in AEM
3. Add components one by one
4. Review each change
5. Publish in batches

**Time Required**: ~40 hours for 200 pages
**Risk**: Human error, inconsistent updates

## Agentic Approach

### Single Prompt Execution

```
Update all product pages under /content/mysite/en/products to:
1. Add the campaign-banner component below the hero
2. Update the price component to show "Sale: $X" format
3. Add the legal disclaimer component to the footer
4. Tag all pages with "summer-sale-2024"
```

### Agent Response

```
Bulk Update: Product Pages
━━━━━━━━━━━━━━━━━━━━━━━━━

Scope: /content/mysite/en/products
Pages Found: 234

Planned Operations:
├── Add campaign-banner (234 pages)
├── Update price format (234 pages)
├── Add legal disclaimer (234 pages)
└── Apply tags (234 pages)

Preview Created:
→ https://preview.mysite.com/products/sample-product-1

Proceed with update? [Confirm/Cancel]
```

## Workflow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        BULK UPDATE WORKFLOW                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │  Prompt  │───▶│  Scan    │───▶│  Plan    │───▶│  Preview │  │
│  │  Input   │    │  Pages   │    │  Changes │    │  Sample  │  │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘  │
│                                                        │         │
│                                                        ▼         │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │  Report  │◀───│  Verify  │◀───│  Execute │◀───│  Approve │  │
│  │  Results │    │  Changes │    │  Updates │    │  Plan    │  │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Implementation Steps

### Step 1: Define the Update Scope

```yaml
scope:
  path: /content/mysite/en/products
  recursive: true
  filters:
    - template: product-page
    - excludePaths:
        - /*/archive/*
        - /*/discontinued/*
```

### Step 2: Configure Components

```yaml
components:
  add:
    - type: campaign-banner
      position: after:hero
      properties:
        campaign: summer-sale-2024
        headline: "Summer Sale - Up to 30% Off!"
        endDate: "2024-08-31"

    - type: legal-disclaimer
      position: footer
      properties:
        variant: product-pricing

  update:
    - type: price-display
      properties:
        format: "Sale: ${price}"
        showOriginal: true
        originalFormat: "Was: ${originalPrice}"
```

### Step 3: Execute with Batching

```yaml
execution:
  batchSize: 50
  delayBetweenBatches: 5s
  continueOnError: true
  createVersions: true
  versionLabel: "Pre-summer-sale-update"
```

### Step 4: Monitor Progress

```
Progress: Bulk Update
━━━━━━━━━━━━━━━━━━━━

Batch 1/5: ████████████████████ 100% (50/50)
Batch 2/5: ████████████████████ 100% (50/50)
Batch 3/5: ████████████░░░░░░░░  60% (30/50)
Batch 4/5: ░░░░░░░░░░░░░░░░░░░░   0% (0/50)
Batch 5/5: ░░░░░░░░░░░░░░░░░░░░   0% (0/34)

Completed: 130/234
Errors: 0
Estimated time remaining: 3 minutes
```

## Error Handling

### Common Issues

| Issue | Agent Response |
|-------|---------------|
| Component doesn't exist | Skip page, log error, continue |
| Locked page | Queue for retry, notify owner |
| Template mismatch | Skip page, add to exception report |
| Permission denied | Log error, escalate to admin |

### Rollback Capability

```
User: "Rollback the bulk update"

Agent: Rollback: Bulk Update
       ━━━━━━━━━━━━━━━━━━━━

       Found version "Pre-summer-sale-update" on 234 pages

       Options:
       1. Full rollback (all 234 pages)
       2. Selective rollback (choose pages)
       3. Export change log for review

       Select option: [1/2/3]
```

## Validation & QA

### Automated Checks

```
Post-Update Validation
━━━━━━━━━━━━━━━━━━━━━━

Component Presence:
✓ campaign-banner: 234/234 pages
✓ legal-disclaimer: 234/234 pages

Content Integrity:
✓ Price format applied: 234/234 pages
✓ Tags applied: 234/234 pages

Visual Comparison:
✓ No layout breaks detected
⚠ 3 pages with minor spacing issues
  → /products/widget-pro
  → /products/gadget-plus
  → /products/device-max

Accessibility:
✓ All components pass WCAG checks

Links:
✓ 0 broken links introduced
```

## Results

| Metric | Traditional | Agentic |
|--------|-------------|---------|
| Time to complete | 40 hours | 45 minutes |
| Human errors | 5-10% | 0% |
| Consistency | Variable | 100% |
| Rollback time | 20+ hours | 5 minutes |
| Documentation | Manual | Automatic |

## Best Practices

1. **Always preview** before confirming bulk operations
2. **Create versions** before making changes
3. **Use filters** to target specific pages
4. **Set batch sizes** appropriate to your infrastructure
5. **Monitor progress** and pause if issues arise
6. **Validate results** with automated checks
7. **Document changes** for audit trail

## Related Use Cases

- [Content Migration](content-migration.md) - Migrate to new templates
- [Asset Optimization](asset-optimization.md) - Bulk image updates
- [Brand Compliance](brand-compliance.md) - Apply brand standards
