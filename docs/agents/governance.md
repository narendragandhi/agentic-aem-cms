# Governance Agent

> Compliance validation, brand enforcement, and content governance

## Overview

The Governance Agent ensures **content compliance, brand consistency, and policy enforcement** across the content repository. It validates content against defined rules, flags violations, and can automatically remediate issues.

## Key Capabilities

| Capability | Description |
|------------|-------------|
| Brand Validation | Check content against brand guidelines |
| Compliance Checking | Validate regulatory and policy compliance |
| Metadata Enforcement | Ensure required metadata is present |
| Accessibility Audit | WCAG compliance validation |
| Content Policies | Enforce content standards and rules |

## Use Cases

### 1. Brand Compliance Validation

```
User: "Check the new campaign pages for brand compliance"

Agent: Brand Compliance Audit: Q2 Campaign
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Scanned: 23 pages under /content/mysite/en/campaigns/q2

       Brand Guidelines Checked:
       ✓ Logo usage (all pages)
       ✓ Color palette (all pages)
       ⚠ Typography violations (5 pages)
       ⚠ Image style inconsistencies (3 pages)
       ✓ Tone of voice (all pages)

       Violations Found:

       1. Typography (5 pages)
          Issue: Using Arial instead of brand font Helvetica Neue
          Pages:
          - /campaigns/q2/landing
          - /campaigns/q2/product-a
          - /campaigns/q2/product-b
          - /campaigns/q2/promo-1
          - /campaigns/q2/promo-2

          Auto-fix available: Update CSS to use correct font

       2. Image Style (3 pages)
          Issue: Product images missing brand overlay
          Pages:
          - /campaigns/q2/product-a
          - /campaigns/q2/product-b
          - /campaigns/q2/product-c

          Recommendation: Apply brand image preset

       Compliance Score: 78/100
       → Apply auto-fixes? [Y/N]
```

### 2. Accessibility Audit

```
User: "Run an accessibility audit on the main website"

Agent: Accessibility Audit: Main Website
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Standard: WCAG 2.1 Level AA
       Pages Scanned: 156

       Summary:
       ┌─────────────────┬───────┬────────┐
       │ Category        │ Pass  │ Fail   │
       ├─────────────────┼───────┼────────┤
       │ Perceivable     │ 142   │ 14     │
       │ Operable        │ 148   │ 8      │
       │ Understandable  │ 154   │ 2      │
       │ Robust          │ 151   │ 5      │
       └─────────────────┴───────┴────────┘

       Critical Issues (14):

       1. Missing Alt Text (67 images across 14 pages)
          Impact: Screen readers cannot describe images
          Fix: Add descriptive alt text
          Auto-fix: AI-generated alt text available

       2. Low Color Contrast (8 pages)
          Elements: CTAs, secondary text
          Current ratio: 3.2:1 (required: 4.5:1)
          Fix: Adjust text or background colors

       3. Missing Form Labels (2 pages)
          Forms: Contact, Newsletter signup
          Fix: Associate labels with inputs

       4. Keyboard Navigation (5 pages)
          Issue: Modal dialogs trap focus
          Fix: Add proper focus management

       5. Missing Skip Links (All pages)
          Fix: Add "Skip to main content" link

       Remediation Plan:
       • Auto-fix 67 images with AI alt text
       • Update brand colors for contrast
       • Add form labels and skip links

       Estimated effort: 4 hours (with auto-fixes)
       → Generate detailed remediation report? [Y/N]
```

### 3. Metadata Compliance

```
User: "Ensure all pages have required metadata"

Agent: Metadata Compliance Check
       ━━━━━━━━━━━━━━━━━━━━━━━━━━

       Required Metadata Fields:
       - Page Title (jcr:title)
       - Meta Description (jcr:description)
       - Keywords (cq:tags)
       - Author (cq:lastModifiedBy)
       - Last Review Date (reviewDate)

       Scanned: 234 pages

       Compliance Status:
       ┌────────────────────┬─────────┬─────────┬──────────┐
       │ Field              │ Present │ Missing │ Invalid  │
       ├────────────────────┼─────────┼─────────┼──────────┤
       │ Page Title         │ 234     │ 0       │ 3        │
       │ Meta Description   │ 198     │ 36      │ 12       │
       │ Keywords           │ 167     │ 67      │ 0        │
       │ Author             │ 234     │ 0       │ 0        │
       │ Last Review Date   │ 89      │ 145     │ 0        │
       └────────────────────┴─────────┴─────────┴──────────┘

       Issues by Category:

       Missing Meta Descriptions (36 pages):
       - Mostly in /products section
       - Auto-generation available from page content

       Invalid Titles (3 pages):
       - Titles exceeding 60 characters
       - Titles containing special characters

       Invalid Descriptions (12 pages):
       - Descriptions exceeding 160 characters
       - Duplicate descriptions

       Missing Review Dates (145 pages):
       - Content older than 6 months without review
       - Workflow: Assign to content owners

       Auto-Fix Options:
       1. Generate missing meta descriptions (AI)
       2. Truncate long titles/descriptions
       3. Assign review tasks to owners

       → Apply which fixes?
```

### 4. Content Policy Enforcement

```
User: "Check for policy violations across the site"

Agent: Content Policy Enforcement Report
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Policies Checked:

       1. Expired Content Policy
          Rule: Content older than 2 years must be archived
          Violations: 45 pages

          Sample violations:
          - /news/2021/* (23 pages)
          - /events/2021/* (12 pages)
          - /blog/archive/* (10 pages)

          Action: Move to /archive or delete

       2. Unpublished Draft Policy
          Rule: Drafts older than 30 days require review
          Violations: 12 pages

          - 8 pages: Never completed
          - 4 pages: Abandoned after preview

          Action: Notify authors or delete

       3. External Link Policy
          Rule: No links to unapproved domains
          Violations: 7 instances

          Unapproved links found:
          - competitor-site.com (2 links)
          - suspicious-tracker.io (1 link)
          - expired-promo.net (4 links)

          Action: Remove or replace links

       4. Image Rights Policy
          Rule: All images must have license metadata
          Violations: 89 assets

          Assets without license info:
          - /content/dam/stock/* (67 assets)
          - /content/dam/uploads/* (22 assets)

          Action: Add license metadata or remove

       5. Legal Disclaimer Policy
          Rule: Product pages must include disclaimer
          Violations: 8 pages

          Missing disclaimer component:
          - /products/financial/* (8 pages)

          Action: Add disclaimer component

       Total Violations: 161
       Auto-remediable: 98 (61%)
       Requires review: 63 (39%)

       → Generate remediation workflow? [Y/N]
```

### 5. Legal and Regulatory Compliance

```
User: "Check GDPR compliance for the website"

Agent: GDPR Compliance Audit
       ━━━━━━━━━━━━━━━━━━━━━━

       Scanning for personal data handling...

       Cookie Consent:
       ⚠ Cookie banner present but incomplete
         Missing: Granular consent options
         Missing: "Reject All" button
         Fix: Update consent management component

       Privacy Policy:
       ✓ Privacy policy exists at /privacy
       ⚠ Last updated: 18 months ago
         Recommendation: Review and update

       Data Collection Forms:
       ┌─────────────────────┬─────────────┬────────────┐
       │ Form                │ Consent     │ Purpose    │
       ├─────────────────────┼─────────────┼────────────┤
       │ Newsletter Signup   │ ✓ Present   │ ✓ Stated   │
       │ Contact Form        │ ✓ Present   │ ⚠ Vague    │
       │ Account Creation    │ ⚠ Missing   │ ⚠ Missing  │
       │ Support Request     │ ✓ Present   │ ✓ Stated   │
       └─────────────────────┴─────────────┴────────────┘

       Third-Party Services:
       ⚠ Google Analytics without consent check
       ⚠ Facebook Pixel loading before consent
       ✓ YouTube embeds with privacy-enhanced mode

       Data Retention:
       ⚠ No automated data deletion policy
       ⚠ User data retention beyond stated period

       Right to Erasure:
       ⚠ No self-service deletion option
       ⚠ Deletion workflow not documented

       Compliance Score: 62/100

       Priority Fixes:
       1. Update cookie consent (High)
       2. Add consent to account creation (High)
       3. Implement consent-before-tracking (High)
       4. Add data deletion workflow (Medium)
       5. Update privacy policy (Medium)

       → Generate compliance remediation plan?
```

## Content Rules Engine

### Rule Definition

```yaml
# governance-rules.yaml
rules:
  - id: title-length
    name: "Page Title Length"
    type: metadata
    selector: jcr:title
    condition: length > 60
    severity: warning
    message: "Title exceeds recommended 60 characters"
    autofix: truncate

  - id: alt-text-required
    name: "Image Alt Text"
    type: content
    selector: "//img"
    condition: "not(@alt) or @alt=''"
    severity: error
    message: "Image missing alt text"
    autofix: ai-generate

  - id: brand-colors
    name: "Brand Color Compliance"
    type: style
    selector: ".cta-button"
    condition: "background-color not in ['#0066CC', '#FF6600']"
    severity: warning
    message: "CTA button using non-brand color"

  - id: content-freshness
    name: "Content Review Required"
    type: metadata
    selector: cq:lastModified
    condition: "daysAgo > 180"
    severity: info
    message: "Content not reviewed in 6 months"
    action: create-task
```

### Rule Categories

| Category | Purpose | Examples |
|----------|---------|----------|
| Brand | Brand consistency | Colors, fonts, logos, tone |
| Legal | Legal compliance | Disclaimers, copyright, terms |
| Accessibility | WCAG compliance | Alt text, contrast, labels |
| SEO | Search optimization | Titles, descriptions, headings |
| Security | Security policies | External links, forms, scripts |
| Quality | Content quality | Spelling, grammar, formatting |

## Configuration

### Agent Settings

```json
{
  "agent": "governance",
  "settings": {
    "brandGuidelines": {
      "source": "/content/dam/brand/guidelines.pdf",
      "colors": ["#0066CC", "#FF6600", "#333333"],
      "fonts": ["Helvetica Neue", "Arial"],
      "logoPath": "/content/dam/brand/logo.svg"
    },
    "compliance": {
      "wcagLevel": "AA",
      "gdprEnabled": true,
      "customPolicies": "/conf/mysite/governance/policies"
    },
    "metadata": {
      "requiredFields": [
        "jcr:title",
        "jcr:description",
        "cq:tags"
      ],
      "validationRules": "/conf/mysite/governance/validation"
    },
    "scheduling": {
      "fullAuditFrequency": "weekly",
      "incrementalCheckFrequency": "daily",
      "reportRecipients": ["governance@example.com"]
    }
  }
}
```

## Workflow Integration

### Approval Workflow

```
Content Submission
       │
       ▼
┌──────────────────┐
│ Governance Check │
└────────┬─────────┘
         │
    ┌────┴────┐
    │ Pass?   │
    └────┬────┘
         │
    ┌────┴────┬──────────────┐
    │         │              │
    ▼         ▼              ▼
  Pass     Warning        Error
    │         │              │
    ▼         ▼              ▼
 Publish   Review        Reject
           Queue         with Issues
```

### Pre-Publish Validation

```
User: "Publish the new product page"

Agent: Pre-Publish Governance Check
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Page: /content/mysite/en/products/new-widget

       Validation Results:
       ✓ Brand compliance: Pass
       ✓ Metadata complete: Pass
       ✓ Accessibility: Pass
       ⚠ Legal disclaimer: Missing
       ✓ Image licenses: Valid
       ✓ External links: Approved

       Blocking Issue:
       Legal disclaimer component required for product pages.

       Options:
       1. Add disclaimer component (recommended)
       2. Request exception from legal team
       3. Cancel publish

       → Select option:
```

## Reporting

### Governance Dashboard

```
User: "Show me the governance summary for this quarter"

Agent: Governance Summary: Q1 2024
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Overall Compliance Score: 87% (+5% from last quarter)

       Category Breakdown:
       ┌────────────────────┬───────┬─────────┐
       │ Category           │ Score │ Trend   │
       ├────────────────────┼───────┼─────────┤
       │ Brand Compliance   │ 92%   │ ↑ +3%   │
       │ Accessibility      │ 85%   │ ↑ +8%   │
       │ Metadata Quality   │ 88%   │ ↑ +2%   │
       │ Legal Compliance   │ 78%   │ ↓ -2%   │
       │ Content Freshness  │ 82%   │ ↑ +7%   │
       └────────────────────┴───────┴─────────┘

       Top Issues Resolved:
       • Fixed 234 accessibility violations
       • Added 156 missing meta descriptions
       • Updated 89 expired content pieces

       Open Issues:
       • 45 pages pending legal review
       • 23 images need license verification
       • 12 forms missing privacy consent

       Recommendations:
       1. Focus on legal compliance (lowest score)
       2. Schedule Q2 content review cycle
       3. Implement automated accessibility checks
```

## Best Practices

1. **Define Clear Rules**: Document all governance policies clearly
2. **Automate Checks**: Integrate validation into workflows
3. **Regular Audits**: Schedule periodic comprehensive audits
4. **Training**: Educate content authors on policies
5. **Iterative Improvement**: Review and update rules regularly

## Advanced Use Cases

### 6. Security Headers Validation

```
User: "Validate security headers across the site"

Agent: Security Headers Audit
       ━━━━━━━━━━━━━━━━━━━━━

       Pages Scanned: 156

       Headers Analysis:
       ┌─────────────────────┬─────────┬─────────┬─────────┐
       │ Header              │ Present │ Correct│ Issues │
       ├─────────────────────┼─────────┼────────┼─────────┤
       │ Strict-Transport    │ ✓ 100%  │ 89%    │ 17      │
       │ Content-Security    │ ✓ 92%   │ 45%    │ 134     │
       │ X-Frame-Options    │ ✓ 78%   │ 78%    │ 34      │
       │ X-Content-Type     │ ✓ 95%   │ 95%    │ 8       │
       │ Referrer-Policy   │ ✓ 67%   │ 45%    │ 51      │
       │ Permissions-Policy│ ✓ 23%   │ 23%    │ 120     │
       └─────────────────────┴─────────┴────────┴─────────┘

       Critical Issues:

       1. Missing CSP (Content-Security-Policy)
          Pages affected: 14
          Risk: XSS attacks
          
          Recommended CSP:
          default-src 'self'; script-src 'self' 'unsafe-inline' https://analytics.example.com

       2. Weak HSTS (Strict-Transport-Security)
          Pages affected: 17
          Current: max-age=3600
          Recommended: max-age=31536000; includeSubDomains

       3. Missing X-Frame-Options
          Pages affected: 34
          Risk: Clickjacking
          
          Recommended: DENY

       → Generate Apache config patch? [Y/N]
```

### 7. API Rate Limiting Validation

```
User: "Check if API endpoints have proper rate limiting"

Agent: API Rate Limiting Audit
       ━━━━━━━━━━━━━━━━━━━━━

       APIs Found: 23 endpoints

       Rate Limiting Status:
       ┌─────────────────────┬────────────┬────────────┐
       │ Endpoint            │ Rate Limit │ Configured │
       ├─────────────────────┼────────────┼────────────┤
       │ /api/v1/products    │ 100/min    │ ✓ Yes      │
       │ /api/v1/search     │ 50/min     │ ✓ Yes      │
       │ /api/v1/orders     │ 200/min    │ ✓ Yes      │
       │ /api/v1/users      │ -          │ ✗ No       │
       │ /graphql           │ 100/min    │ ✓ Yes      │
       │ /api/v1/assets     │ -          │ ✗ No       │
       └─────────────────────┴────────────┴────────────┘

       Issues Found:

       1. Unprotected: /api/v1/users
          Risk: User enumeration attacks
          Fix: Add rate limit 10/min
          
       2. Unprotected: /api/v1/assets
          Risk: DDoS via large file requests
          Fix: Add rate limit 20/min

       3. Missing response headers
          Endpoint: /api/v1/*
          Headers needed:
          • X-RateLimit-Limit
          • X-RateLimit-Remaining
          • X-RateLimit-Reset

       → Update API gateway config? [Y/N]
```

### 8. JavaScript Dependency Security Scan

```
User: "Scan client-side JavaScript for security vulnerabilities"

Agent: JS Dependency Security Scan
       ━━━━━━━━━━━━━━━━━━━━━━━━━━

       Files Scanned: 45 JS files
       Libraries Found: 178

       Vulnerabilities Found: 12

       Critical (2):
       ┌────────────────────────────────────────────┐
       │ lodash < 4.17.21                           │
       │ CVE-2021-23337                             │
       │ Impact: Prototype pollution                │
       │ Files: 3                                   │
       │ Fix: npm install lodash@4.17.21            │
       └────────────────────────────────────────────┘

       High (4):
       ┌────────────────────────────────────────────┐
       │ moment < 2.29.4                             │
       │ CVE-2022-31129                             │
       │ Impact: Path traversal                     │
       │ Fix: npm install moment@2.29.4            │
       └────────────────────────────────────────────┘

       Medium (6):
       • jquery < 3.6.0 (XSS)
       • vue < 2.6.14 (XSS)
       • axios < 0.21.1 (SSRF)

       → Generate npm audit fix script? [Y/N]
```

### 9. Sensitive Data Detection

```
User: "Find any sensitive data accidentally committed to content"

Agent: Sensitive Data Detection
       ━━━━━━━━━━━━━━━━━━━━━━

       Scanned: /content/mysite

       Patterns Searched:
       • Email addresses
       • Credit card numbers
       • API keys / tokens
       • AWS credentials
       • Private keys
       • SSN / Tax IDs

       Findings: 47 instances

       1. Email Addresses in Public Content
          Count: 23
          Example: /content/mysite/en/team/john
          Issue: Personal email visible publicly
          
       2. API Keys in Code
          Count: 12
          Example: /apps/mysite/js/api-config.js
          Issue: Hardcoded API key found
          
       3. Potential Credentials
          Count: 7
          Example: /content/dam/docs/config.json
          Issue: Password field in JSON

       4. Test Data in Production
          Count: 5
          Example: /content/mysite/en/test-*
          Issue: Test pages still live

       Remediation:
       1. Replace personal emails with contact forms
       2. Move API keys to environment variables
       3. Remove or encrypt config credentials
       4. Delete test pages or move to /content/test

       → Generate remediation tasks? [Y/N]
```

### 10. Third-Party Script Compliance

```
User: "Audit all third-party scripts on the site"

Agent: Third-Party Script Audit
       ━━━━━━━━━━━━━━━━━━━━━━━━━

       Pages Scanned: 50

       Scripts Found: 89

       Summary:
       ┌─────────────────────┬─────────┬─────────┐
       │ Category            │ Count   │ Approved│
       ├─────────────────────┼─────────┼─────────┤
       │ Analytics           │ 4       │ 4       │
       │ Advertising         │ 12      │ 8       │
       │ Marketing           │ 8       │ 6       │
       │ Social              │ 5       │ 5       │
       │ Utilities           │ 15      │ 12      │
       │ Unknown             │ 45      │ 0       │
       └─────────────────────┴─────────┴─────────┘

       Unapproved Scripts (12):
       
       1. Tracking Pixel (advertising)
          Domain: tracker-ad.example.com
          Found on: 34 pages
          Issue: Not in approved vendor list
          Risk: Privacy compliance
          
       2. Chat Widget (utility)
          Domain: chat-support.io
          Found on: 12 pages
          Issue: Missing consent check
          
       3. Analytics Clone (analytics)
          Domain: analytics-backup.net
          Found on: 8 pages
          Issue: Unknown origin, potential malware

       Compliance Actions:
       1. Request approval for 4 legitimate scripts
       2. Remove 8 unapproved tracking scripts
       3. Investigate "analytics-backup.net" (potential threat)

       → Generate script removal patch? [Y/N]
```

## Related Agents

- [Experience Production Agent](experience-production.md) - Apply fixes to content
- [Discovery Agent](discovery.md) - Find content to audit
- [Content Optimization Agent](content-optimization.md) - Optimize compliant content

## Resources

- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [GDPR Requirements](https://gdpr.eu/)
- [AEM Governance](https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/sites/administering/governance.html)
- [Brand Management](https://experienceleague.adobe.com/docs/experience-manager-brand-portal/using/introduction/brand-portal.html)
