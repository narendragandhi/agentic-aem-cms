# Prompt Engineering Best Practices

Guidelines for crafting effective prompts when working with AEM AI Agents.

## Core Principles

### 1. Be Specific

**Poor Prompt:**
```
Update the website
```

**Better Prompt:**
```
Update the hero headline on /content/mysite/en to "Summer Sale - Save 30%"
and change the CTA button text to "Shop Now"
```

**Why:** Specific prompts reduce ambiguity and lead to accurate, predictable results.

### 2. Provide Context

**Poor Prompt:**
```
Add an image
```

**Better Prompt:**
```
Add the product-hero.jpg image from /content/dam/products
to the hero component on the homepage, with alt text
"New product showcase featuring our latest innovation"
```

**Why:** Context helps the agent understand where, what, and how to perform the operation.

### 3. Define Scope

**Poor Prompt:**
```
Fix all the images
```

**Better Prompt:**
```
Optimize images in /content/dam/campaigns/summer-2024 for web delivery:
- Maximum width: 1200px
- Format: WebP with JPEG fallback
- Quality: 80%
- Apply smart crop for mobile (1:1 ratio)
```

**Why:** Clear scope prevents unintended changes and makes operations predictable.

## Prompt Patterns

### Pattern 1: Location + Action + Details

```
[WHERE] Update the footer component on all product pages
[WHAT] to include the new disclaimer text
[HOW] positioned below the copyright notice
```

### Pattern 2: Action + Target + Constraints

```
[ACTION] Create a landing page
[TARGET] at /content/mysite/en/campaigns/black-friday
[CONSTRAINTS] using the campaign-landing template with
hero, promo-grid, and countdown components
```

### Pattern 3: Conditional Operations

```
For all product pages under /content/mysite/en/products:
  IF price > $100
    THEN add "Free Shipping" badge
  IF inventory < 10
    THEN add "Limited Stock" notice
```

## Component Operations

### Adding Components

```
Add the newsletter-signup component to the footer section
of all pages under /content/mysite/en that don't already have it
```

### Updating Components

```
Update the hero component on /content/mysite/en/about:
- Change headline to "Our Story"
- Update background image to about-hero-2024.jpg
- Set CTA text to "Meet the Team"
- Set CTA link to /content/mysite/en/about/team
```

### Removing Components

```
Remove all instances of the deprecated promo-banner-v1 component
from pages under /content/mysite/en/products
and replace with promo-banner-v2 using the same content
```

## Content Fragment Operations

### Creating Fragments

```
Create an Article content fragment at /content/dam/mysite/articles/ai-trends
using the Article model with:
- Title: "AI Trends to Watch in 2024"
- Author: "Marketing Team"
- Category: Technology
- Tags: ai, trends, 2024
- Status: Draft
```

### Bulk Fragment Updates

```
Update all FAQ content fragments under /content/dam/mysite/faqs:
- Set reviewDate to today's date
- Add tag "reviewed-2024"
- If lastModified > 1 year ago, set status to "needs-review"
```

## DAM Operations

### Asset Organization

```
Organize assets in /content/dam/mysite/uploads:
- Move images to /content/dam/mysite/images/{year}/{month}
- Move documents to /content/dam/mysite/documents/{category}
- Move videos to /content/dam/mysite/videos/{project}
- Tag all moved assets with source folder name
```

### Asset Metadata

```
For all assets in /content/dam/mysite/stock-photos:
- Add copyright: "© 2024 Adobe Stock"
- Add license: "Standard License"
- Generate AI alt text if missing
- Tag with detected objects/subjects
```

## Search and Discovery

### Finding Content

```
Find all pages that:
- Are under /content/mysite/en
- Use the product-page template
- Were last modified more than 6 months ago
- Don't have a meta description
- Contain the word "discontinued"
```

### Content Relationships

```
Show me:
- All pages that link to /content/mysite/en/products/widget-pro
- All experience fragments used on the homepage
- All assets referenced by the blog section
- Any orphaned content fragments not used in pages
```

## Workflow Operations

### Publishing

```
Preview the following pages before publishing:
1. /content/mysite/en/products/new-product
2. /content/mysite/en/news/announcement

After preview approval, publish to production.
```

### Scheduled Operations

```
Schedule the following for Monday March 18, 2024 at 9:00 AM EST:
- Publish /content/mysite/en/campaigns/spring-sale
- Update homepage hero to spring theme
- Activate spring promotion banner site-wide
```

## Multi-Step Operations

### Sequential Steps

```
Migration workflow:

1. Create backup version of all pages under /products
2. Find all pages using legacy-template
3. For each page:
   a. Convert to new-template
   b. Map old components to new equivalents
   c. Preserve content and metadata
4. Generate comparison report
5. Preview all migrated pages
6. Wait for approval before proceeding
```

### Conditional Branching

```
Quality check workflow:

1. Scan all pages under /content/mysite/en/blog

2. For each page, check:
   - Meta description present and < 160 chars
   - All images have alt text
   - No broken internal links
   - Reading time calculated

3. Generate report categorizing pages:
   - PASS: All checks passed
   - WARN: Minor issues (auto-fixable)
   - FAIL: Major issues (needs review)

4. For WARN pages: Apply auto-fixes
5. For FAIL pages: Create review tasks
```

## Error Prevention

### Confirmation Requests

```
Before making any changes, show me:
- List of all pages that will be affected
- Summary of changes to be made
- Preview of one sample page

Wait for my approval before proceeding.
```

### Dry Run Mode

```
DRY RUN: Update copyright year from 2023 to 2024
across all pages. Show what would change without
making actual modifications.
```

### Scope Limitations

```
Update product prices but:
- ONLY in /content/mysite/en/products (not /de, /fr, /es)
- ONLY for products in "Electronics" category
- SKIP any products marked as "archived"
- MAXIMUM 100 pages per batch
- CREATE versions before each update
```

## Response Format Requests

### Structured Output

```
Find all pages missing SEO metadata.

Format the response as:
| Page Path | Missing Fields | Priority |
|-----------|----------------|----------|

Group by section and sort by priority (high to low).
```

### Summary Reports

```
Analyze the /content/mysite/en section.

Provide:
1. Content inventory (page count by template)
2. Content health score (1-100)
3. Top 5 issues to address
4. Recommended improvements

Keep summary under 500 words.
```

## Common Mistakes to Avoid

### ❌ Vague Paths

```
# Bad
Update the product page

# Good
Update /content/mysite/en/products/widget-pro
```

### ❌ Ambiguous Actions

```
# Bad
Fix the images

# Good
Optimize images in /content/dam/products for web:
- Convert to WebP
- Max width 1920px
- Add missing alt text
```

### ❌ Missing Constraints

```
# Bad
Delete old content

# Good
Archive (move to /archive) pages under /content/mysite/en/news
that were last modified before January 1, 2022 and have
fewer than 100 pageviews in the last year
```

### ❌ Undefined Behavior

```
# Bad
Make the site faster

# Good
Optimize Core Web Vitals for /content/mysite/en:
- Defer non-critical JavaScript
- Optimize LCP images (hero, featured)
- Add explicit dimensions to images
- Preload critical fonts
```

## Templates for Common Tasks

### Page Creation Template

```
Create a [PAGE TYPE] page at [PATH] with:

Template: [TEMPLATE NAME]
Title: [PAGE TITLE]
Navigation Title: [NAV TITLE]
Description: [META DESCRIPTION]

Components:
1. [COMPONENT TYPE] - [CONFIGURATION]
2. [COMPONENT TYPE] - [CONFIGURATION]
...

Tags: [TAG1], [TAG2]
```

### Bulk Update Template

```
Update [CONTENT TYPE] in [PATH] where [CONDITIONS]:

Changes:
- [PROPERTY]: [OLD VALUE] → [NEW VALUE]
- [COMPONENT]: [ACTION]

Options:
- Create versions: [YES/NO]
- Preview before apply: [YES/NO]
- Batch size: [NUMBER]
```

### Migration Template

```
Migrate [SOURCE PATH] to [TARGET]:

Source analysis:
- Templates to map: [LIST]
- Components to convert: [LIST]
- Assets to include: [YES/NO]

Transformation rules:
- [OLD ELEMENT] → [NEW ELEMENT]

Validation:
- Visual comparison: [YES/NO]
- Link checking: [YES/NO]
- SEO preservation: [YES/NO]
```
