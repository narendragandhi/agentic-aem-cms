# Retail Industry Use Case

AI-powered content operations for retail and e-commerce on AEM.

## Industry Challenges

| Challenge | Impact | Agent Solution |
|-----------|--------|----------------|
| High SKU volume | Manual updates take weeks | Bulk operations in minutes |
| Seasonal campaigns | Tight deadlines | Rapid content deployment |
| Price changes | Accuracy critical | Automated validation |
| Multi-channel | Consistency across touchpoints | Single source of truth |
| Personalization | Complex targeting rules | AI-driven recommendations |

## Use Case 1: Product Catalog Management

### Scenario

A retailer has 50,000 SKUs with product pages in AEM. Quarterly, they need to:
- Update pricing from PIM feed
- Refresh product images
- Update inventory status
- Sync promotional badges

### Traditional Approach

- 2-3 content specialists
- 4-6 weeks effort
- High error rate
- Delayed time-to-market

### Agentic Approach

```
Prompt: Import the Q2 product updates from our PIM feed.
For each product:
1. Update the price if changed
2. Replace the hero image if a new one exists in DAM
3. Add the "Summer Sale" badge to items with >20% discount
4. Mark out-of-stock items as "Coming Soon"
Preview changes for the first 10 items before bulk applying.
```

**Agent Workflow:**

```mermaid
sequenceDiagram
    participant U as User
    participant O as Orchestrator
    participant D as Discovery Agent
    participant P as Production Agent
    participant G as Governance Agent

    U->>O: Import Q2 product updates
    O->>D: Fetch PIM delta feed
    D-->>O: 3,247 products need updates

    O->>P: Generate update plan
    P-->>O: Plan created

    O->>U: Preview: 10 sample updates
    U->>O: Approved

    loop Batch of 100
        O->>P: Apply updates
        P->>G: Validate pricing rules
        G-->>P: Validated
        P-->>O: Batch complete
    end

    O->>U: Complete: 3,247 updated, 12 flagged for review
```

### Results

| Metric | Before | After |
|--------|--------|-------|
| Time to complete | 4 weeks | 2 hours |
| Error rate | 3.2% | 0.1% |
| Staff required | 3 FTE | 0.1 FTE |
| Time to market | 30 days | Same day |

---

## Use Case 2: Flash Sale Deployment

### Scenario

Marketing needs to launch a 48-hour flash sale across 500 product pages with:
- Updated hero banners
- Price strike-through
- Countdown timer component
- Sale ends messaging

### Agentic Approach

```
Prompt: Set up flash sale for the "Summer Blowout" campaign:
- Target: All products in /content/mysite/products/clearance
- Start: Tomorrow 6am EST
- End: 48 hours later
- Add flash-sale hero with countdown timer
- Enable strike-through pricing
- Add urgency messaging component
- Schedule automatic revert after sale ends
```

**Components Added:**

```yaml
Flash Sale Components:
  - Hero Banner:
      background: summer-sale-hero.jpg
      headline: "48-Hour Flash Sale"
      countdown: true
      countdownEnd: "2024-07-15T06:00:00-05:00"

  - Price Display:
      showOriginal: true
      strikethrough: true
      saleLabel: "Flash Sale Price"

  - Urgency Bar:
      message: "Sale ends in {countdown}"
      style: urgent
      position: sticky-top

Scheduling:
  publish: "2024-07-13T06:00:00-05:00"
  unpublish: "2024-07-15T06:00:00-05:00"
  revert: true
```

---

## Use Case 3: Seasonal Content Swap

### Scenario

Retail site needs to transition from Spring to Summer theme:
- 1,200 pages need hero image updates
- Color scheme changes
- Promotional messaging updates
- Category page refreshes

### Agentic Approach

```
Prompt: Execute seasonal content swap from Spring to Summer:

1. Find all pages using spring-hero-* images
2. Replace with corresponding summer-hero-* images from DAM
3. Update the seasonal-promo component messaging:
   - Old: "Spring Into Savings"
   - New: "Summer Sizzle Sale"
4. Update color theme from "spring-fresh" to "summer-bright"
5. Generate before/after preview for 20 random pages
6. Apply to all pages after approval
```

---

## Use Case 4: Inventory-Based Content

### Scenario

Automatically adjust content based on real-time inventory:
- Hide out-of-stock products from collections
- Show "Low Stock" warnings
- Promote overstocked items
- Update delivery messaging

### Integration Pattern

```javascript
// Webhook handler for inventory updates
app.post('/webhooks/inventory', async (req, res) => {
  const { sku, quantity, previousQuantity } = req.body;

  // Determine action based on stock level
  let prompt;

  if (quantity === 0 && previousQuantity > 0) {
    prompt = `Product ${sku} is now out of stock.
      1. Add "out-of-stock" overlay to product images
      2. Change CTA from "Add to Cart" to "Notify When Available"
      3. Remove from all collection pages
      4. Add to "Back Soon" collection`;
  } else if (quantity < 10 && quantity > 0) {
    prompt = `Product ${sku} is low stock (${quantity} remaining).
      Add "Only ${quantity} left!" urgency badge`;
  } else if (quantity > 500 && previousQuantity < 100) {
    prompt = `Product ${sku} is overstocked (${quantity} units).
      1. Add to "Deals" collection
      2. Enable promotional pricing component
      3. Increase visibility in category pages`;
  }

  if (prompt) {
    await executeAgentPrompt(prompt);
  }

  res.status(200).send('OK');
});
```

---

## Use Case 5: Localization at Scale

### Scenario

Global retailer launching in 5 new markets needs to:
- Clone 2,000 product pages
- Localize pricing/currency
- Adapt imagery for local markets
- Translate and adapt messaging

### Agentic Approach

```
Prompt: Expand product catalog to new APAC markets:

Markets: Japan (ja), Korea (ko), Thailand (th), Vietnam (vi), Indonesia (id)

For each market:
1. Clone all pages from /content/mysite/en/products
2. Update currency display:
   - ja: JPY with ¥ symbol
   - ko: KRW with ₩ symbol
   - th: THB with ฿ symbol
   - vi: VND with ₫ symbol
   - id: IDR with Rp symbol
3. Apply regional pricing from pricing-matrix.xlsx
4. Flag products not available in each region
5. Queue text content for translation workflow
6. Generate launch readiness report per market
```

---

## Integration Patterns

### PIM Integration

```yaml
# Webhook from PIM system
Event: product.updated
Payload:
  sku: "PROD-12345"
  changes:
    - field: price
      old: 29.99
      new: 24.99
    - field: name
      old: "Summer T-Shirt"
      new: "Premium Summer T-Shirt"
    - field: images
      added: ["hero-v2.jpg"]

Agent Action:
  1. Find AEM page for SKU PROD-12345
  2. Update price component
  3. Update page title and H1
  4. Replace hero image with hero-v2.jpg
  5. Trigger preview generation
```

### Commerce Platform Sync

```mermaid
flowchart LR
    subgraph Commerce
        Magento[Magento/Shopify]
    end

    subgraph Integration
        Webhook[Webhook Handler]
        Queue[Message Queue]
        Agent[Agent Orchestrator]
    end

    subgraph AEM
        Sites[AEM Sites]
        DAM[AEM DAM]
    end

    Magento -->|Product Events| Webhook
    Webhook -->|Queue Tasks| Queue
    Queue -->|Execute| Agent
    Agent -->|Update| Sites
    Agent -->|Sync Assets| DAM
```

---

## Sample Prompts Library

### Catalog Management

```
List all products with missing images and generate a report
for the merchandising team
```

```
Find products where the AEM price doesn't match the commerce
price and create a reconciliation report
```

```
Update all products in category "Electronics" to use the
new product-detail-v2 template
```

### Campaign Management

```
Clone last year's Black Friday campaign pages, update dates
to this year, and flag content that needs creative refresh
```

```
Create landing pages for all items in the "Gift Guide"
spreadsheet using the gift-collection template
```

### Quality Assurance

```
Check all product pages for broken images, missing prices,
or empty descriptions and generate a fix-it report
```

```
Validate that all product pages have required SEO metadata:
title, description, og:image, and structured data
```

---

## ROI Calculator

| Metric | Manual Process | With Agents | Savings |
|--------|---------------|-------------|---------|
| Product updates/day | 50 | 5,000 | 100x |
| Campaign setup | 2 weeks | 2 hours | 99% |
| Error rate | 5% | 0.5% | 90% |
| Content specialists | 5 FTE | 1 FTE | 80% |
| Time to market | 2 weeks | Same day | 93% |

**Annual Savings Estimate:** $500K - $2M (depending on catalog size)
