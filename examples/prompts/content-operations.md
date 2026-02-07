# Content Operations Prompts

A curated collection of effective prompts for AEM content operations using AI agents.

## Page Operations

### Creating Pages

```
Create a product landing page at /content/mysite/en/products/new-widget
using the product-page template with hero, features, and pricing sections
```

```
Duplicate the homepage structure to /content/mysite/de/home for German localization,
keeping all components but clearing the text content
```

```
Create a campaign microsite with 5 pages: landing, products, testimonials,
pricing, and contact under /content/mysite/en/campaigns/summer-2024
```

### Modifying Pages

```
Update the hero headline on /content/mysite/en to "Summer Sale - Save 30%"
and change the CTA button text to "Shop Now"
```

```
Add the newsletter-signup component to the footer of all product pages
under /content/mysite/en/products
```

```
Replace all instances of the legacy-button component with the new cta-button
component across the entire site
```

### Bulk Operations

```
Update the copyright year in the footer component from 2023 to 2024
across all pages in /content/mysite
```

```
Add the cookie-consent banner component to all pages that don't already have it
```

```
Remove the promotional-banner component from all pages under
/content/mysite/en/blog as the campaign has ended
```

## Content Fragments

### Creating Fragments

```
Create an Article content fragment at /content/dam/mysite/articles/ai-trends-2024
with title "AI Trends to Watch in 2024" using the Article model
```

```
Create 10 FAQ content fragments from this list of questions and answers:
[paste Q&A list]
```

```
Generate a Product content fragment for SKU-12345 with data from our PIM system
```

### Managing Fragments

```
Update the author field to "Marketing Team" in all Article fragments
under /content/dam/mysite/articles
```

```
Find all content fragments using the deprecated Event model and list them
for migration review
```

```
Export all FAQ content fragments to JSON format for backup
```

## Experience Fragments

### Creating XFs

```
Create a promotional banner experience fragment for the Black Friday campaign
with headline, image, and CTA variations for web and email
```

```
Convert the header component on the homepage into a reusable
experience fragment at /content/experience-fragments/mysite/header
```

### Managing XFs

```
Update the logo in all header experience fragment variations
to use the new brand logo
```

```
List all pages using the promo-banner experience fragment
so we can assess impact before updating
```

## DAM Operations

### Asset Organization

```
Create a folder structure under /content/dam/mysite/campaigns/summer-2024
with subfolders for images, videos, and documents
```

```
Move all assets tagged with "winter-campaign" to the archive folder
at /content/dam/mysite/archive/2023
```

### Asset Metadata

```
Add the tag "hero-image" to all images in /content/dam/mysite/heroes
that are at least 1920px wide
```

```
Update the copyright metadata on all stock photos to include
"Licensed from Adobe Stock - 2024"
```

```
Find all assets without alt text metadata and generate descriptions using AI
```

### Asset Processing

```
Generate square crop renditions (1:1) for all product images
to use in social media posts
```

```
Convert all PNG images over 500KB in the product folder to WebP format
while preserving originals
```

## Multi-Site Operations

### Language Copies

```
Create French language copies for all pages under /content/mysite/en/products
at /content/mysite/fr/products
```

```
Sync the page structure from /content/mysite/en to /content/mysite/de
without overwriting existing translations
```

### Live Copies

```
Roll out the updated footer component from the blueprint to all live copies
```

```
Show me which live copy pages have local overrides that would block rollout
```

## Workflow Operations

```
Start the content-approval workflow for all pages modified today
under /content/mysite/en/news
```

```
Cancel all pending approval workflows for pages under /content/mysite/archive
as they're being deprecated
```

```
List all pages stuck in "Pending Review" workflow state for over 7 days
```

## Search and Discovery

```
Find all pages that reference the product-hero.jpg image
so I can update them before replacing it
```

```
Show me all pages modified by John Smith in the last 30 days
```

```
List all pages using the deprecated teaser-v1 component
that need migration to teaser-v2
```

## Publishing Operations

```
Preview all pages under /content/mysite/en/campaigns/summer-2024
before publishing
```

```
Schedule publish for /content/mysite/en/news/announcement
at 9:00 AM EST on Monday
```

```
Unpublish all pages under /content/mysite/en/events/2023
as the events have concluded
```

## Best Practices for Prompts

1. **Be Specific**: Include exact paths, component names, and property values
2. **Provide Context**: Explain why you're making the change when relevant
3. **Define Scope**: Clearly state which pages/assets to include or exclude
4. **Request Preview**: Ask to preview changes before applying to production
5. **Batch Wisely**: Group related operations but keep them manageable
