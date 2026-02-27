# Development Agent

> Pipeline troubleshooting, debugging, and development assistance

## Overview

The Development Agent assists AEM developers with **debugging, troubleshooting, and development tasks**. It analyzes logs, diagnoses build failures, and provides intelligent assistance for coding and configuration issues.

## Key Capabilities

| Capability | Description |
|------------|-------------|
| Pipeline Debugging | Analyze and fix Cloud Manager build failures |
| Log Analysis | Parse and interpret AEM logs intelligently |
| Code Assistance | Help with AEM-specific coding patterns |
| Configuration Validation | Verify OSGi configs, dispatchers, etc. |
| Dependency Analysis | Resolve bundle and package issues |

## Use Cases

### 1. Cloud Manager Pipeline Debugging

```
User: "The production pipeline failed, help me debug it"

Agent: Pipeline Analysis: Production Deploy
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Pipeline: prod-deploy-123
       Stage Failed: Build

       Error Found:
       ┌─────────────────────────────────────────────────────┐
       │ [ERROR] Failed to execute goal on project ui.apps: │
       │ Could not resolve dependencies for project         │
       │ com.example:ui.apps:1.0.0-SNAPSHOT                  │
       │                                                     │
       │ Missing: com.adobe.aem:uber-jar:6.5.15              │
       └─────────────────────────────────────────────────────┘

       Root Cause:
       The uber-jar version 6.5.15 doesn't exist.
       Latest available version is 6.5.17.

       Fix:
       Update parent pom.xml line 45:
       - <aem.version>6.5.15</aem.version>
       + <aem.version>6.5.17</aem.version>

       Would you like me to apply this fix?
```

### 2. Log Analysis

```
User: "There are errors in the error log, what's happening?"

Agent: Log Analysis: error.log
       ━━━━━━━━━━━━━━━━━━━━━━━━

       Time Range: Last 24 hours
       Total Errors: 847
       Unique Errors: 12

       Critical Issues:

       1. ResourceNotFoundException (423 occurrences)
          Path: /content/dam/missing-assets/*
          Impact: Images not rendering on 15 pages
          Fix: Upload missing assets or fix references

       2. NullPointerException (312 occurrences)
          Class: com.example.core.models.ProductModel:45
          Impact: Product pages showing blank sections
          Fix: Add null check for getResource()

       3. ReplicationException (89 occurrences)
          Message: "Unable to replicate to publisher"
          Impact: Content not appearing on publish
          Fix: Check replication agent configuration

       4. QueryLimitException (23 occurrences)
          Query: /jcr:root/content//element(*)
          Impact: Search timeouts
          Fix: Add path restrictions to query

       Recommendations:
       1. Fix NPE in ProductModel (quick fix)
       2. Audit missing DAM references
       3. Review replication agent health
```

### 3. OSGi Bundle Resolution

```
User: "My custom bundle won't start"

Agent: Bundle Analysis: com.example.core (v1.0.0)
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Status: Installed (not Active)

       Missing Dependencies:
       ┌─────────────────────────────────────────────────┐
       │ Package                    │ Version │ Status  │
       ├─────────────────────────────────────────────────┤
       │ org.apache.commons.lang3   │ 3.12.0  │ Missing │
       │ com.google.gson            │ 2.9.0   │ Missing │
       └─────────────────────────────────────────────────┘

       Resolution Options:

       Option 1: Embed dependencies (recommended)
       Add to core/pom.xml:
       <Embed-Dependency>commons-lang3,gson</Embed-Dependency>

       Option 2: Install as separate bundles
       Required bundles:
       - Apache Commons Lang 3.12.0
       - Google Gson 2.9.0

       Option 3: Use AEM-provided versions
       These packages are available in AEM:
       - org.apache.commons.lang (3.4) - older version

       Would you like me to update the pom.xml?
```

### 4. Query Performance Analysis

```
User: "Our search is running slow"

Agent: Query Performance Analysis
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Slow Queries Detected (>1000ms):

       1. ProductSearchServlet (avg: 4.2s)
          Query: SELECT * FROM [cq:Page] WHERE
                 CONTAINS(*, 'product') AND
                 [jcr:path] LIKE '/content/%'

          Issues:
          ⚠ Full-text search without index
          ⚠ Path restriction too broad
          ⚠ No result limit

          Optimized Query:
          SELECT * FROM [cq:Page] AS p WHERE
          ISDESCENDANTNODE(p, '/content/mysite/en/products')
          AND CONTAINS(p.*, 'product')
          OPTION(LIMIT 100)

          Index Recommendation:
          Create oak:index for path + fulltext

       2. NavigationModel (avg: 2.1s)
          Issue: N+1 query pattern
          Fix: Use single query with descendants

       Estimated improvement: 80% reduction in query time
```

### 5. Dispatcher Configuration Validation

```
User: "Validate my dispatcher configuration"

Agent: Dispatcher Configuration Validation
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Scanning: dispatcher/src/conf.d/

       ✓ Configuration Syntax: Valid
       ✓ Virtual Hosts: 3 defined
       ✓ Rewrite Rules: 45 rules validated

       Issues Found:

       1. Security Warning (High)
          File: dispatcher.any:234
          Issue: /glob "*" allows all requests
          Fix: Use explicit allow patterns

       2. Cache Configuration (Medium)
          File: publish-farm.any:89
          Issue: /statfileslevel set to 0
          Impact: Full cache invalidation on any publish
          Fix: Set /statfileslevel "2" for granular invalidation

       3. Missing Headers (Low)
          File: clientheaders.any
          Issue: X-Request-ID not forwarded
          Impact: No request correlation in logs
          Fix: Add "X-Request-ID" to allowed headers

       4. Unused Rules (Info)
          Files with unused rules: 3
          - rewrite_legacy.rules (12 unused)
          - redirect_old.rules (8 unused)

       Validation complete. Apply fixes? [Y/N]
```

### 6. Component Development Assistance

```
User: "Help me create a new Sling Model for a testimonial component"

Agent: I'll help you create a Sling Model for the testimonial component.

       Generated Code:
       ━━━━━━━━━━━━━━━━━

       // TestimonialModel.java

       package com.example.core.models;

       import org.apache.sling.api.resource.Resource;
       import org.apache.sling.models.annotations.*;
       import org.apache.sling.models.annotations.injectorspecific.*;

       import javax.annotation.PostConstruct;
       import java.util.Optional;

       @Model(
           adaptables = Resource.class,
           defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
       )
       public class TestimonialModel {

           @ValueMapValue
           private String quote;

           @ValueMapValue
           private String authorName;

           @ValueMapValue
           private String authorTitle;

           @ValueMapValue
           private String authorImage;

           @ValueMapValue
           private int rating;

           public String getQuote() {
               return quote;
           }

           public String getAuthorName() {
               return authorName;
           }

           public String getAuthorTitle() {
               return authorTitle;
           }

           public String getAuthorImage() {
               return authorImage;
           }

           public int getRating() {
               return Math.min(Math.max(rating, 0), 5);
           }

           public boolean isEmpty() {
               return quote == null || quote.isEmpty();
           }
       }

       Files to create:
       1. core/src/main/java/.../models/TestimonialModel.java
       2. ui.apps/.../testimonial/_cq_dialog/.content.xml
       3. ui.apps/.../testimonial/testimonial.html

       Would you like me to create all files?
```

## Code Analysis

### Static Analysis

```
User: "Analyze my core bundle for issues"

Agent: Static Code Analysis: core bundle
       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       Files Analyzed: 87 Java files

       Critical (3):
       ⊗ ResourceResolverLeak.java:45
         ResourceResolver not closed in finally block

       ⊗ UnsafeQuery.java:67
         XPath query susceptible to injection

       ⊗ HardcodedCredentials.java:23
         Password found in source code

       Warnings (12):
       △ Missing @Override annotations (8 instances)
       △ Deprecated API usage (4 instances)

       Suggestions (25):
       ○ Consider using Optional instead of null checks
       ○ Replace anonymous classes with lambdas

       AEM Best Practices:
       ⚠ 5 Sling Models not using injector annotations
       ⚠ 3 Services missing @Designate for config
       ⚠ 2 Servlets not using new annotations

       → Full report: /target/analysis-report.html
```

## Configuration

### Agent Settings

```json
{
  "agent": "development",
  "settings": {
    "logAnalysis": {
      "logPaths": [
        "/logs/error.log",
        "/logs/request.log"
      ],
      "retentionDays": 7,
      "alertThresholds": {
        "errorsPerHour": 100,
        "slowRequests": 50
      }
    },
    "codeAssistance": {
      "projectPath": "/apps/myproject",
      "javaVersion": "11",
      "aemVersion": "2024.1"
    },
    "cicd": {
      "cloudManager": {
        "programId": "12345",
        "autoAnalyze": true
      }
    }
  }
}
```

## IDE Integration

### VS Code Extension

```json
// settings.json
{
  "aem.development.agent": {
    "enabled": true,
    "autoComplete": true,
    "inlineDiagnostics": true,
    "quickFixes": true
  }
}
```

### IntelliJ Plugin

```
Agent Actions in IDE:
• Explain this AEM code
• Suggest improvements
• Generate Sling Model
• Create test class
• Fix OSGi annotations
```

## Best Practices

1. **Proactive Monitoring**: Set up alerts for common error patterns
2. **Version Control**: Always commit fixes before deploying
3. **Test First**: Use agent suggestions in dev environment first
4. **Documentation**: Agent can generate documentation from code
5. **CI Integration**: Integrate analysis into build pipeline

## Advanced Use Cases

### 7. Memory Leak Detection

```
User: "Investigate potential memory leaks in the AEM instance"

Agent: Memory Leak Analysis
       ━━━━━━━━━━━━━━━━━

       Time Range: Last 7 days
       Heap Dumps Analyzed: 3

       Memory Trend:
       Day 1: 2.1 GB used (of 4 GB)
       Day 3: 2.8 GB used
       Day 5: 3.4 GB used
       Day 7: 3.9 GB used (and growing)

       Detected Leaks:

       1. ResourceResolver Leak (High)
          Location: com.example.core.servlets.ProductServlet:89
          Issue: ResourceResolver not closed in finally block
          Evidence: 234 unclosed ResourceResolver instances
          Impact: ~500MB heap retained

          Fix:
          ```java
          // Before
          ResourceResolver rr = resolverFactory.getResourceResolver();
          Resource r = rr.getResource(path);
          // Missing: rr.close()

          // After
          try (ResourceResolver rr = resolverFactory.getResourceResolver()) {
              Resource r = rr.getResource(path);
          }
          ```

       2. Cache Growing Unbounded (Medium)
          Location: com.example.core.services.ProductCache
          Issue: Cache has no eviction policy
          Entries: 15,234 cached products
          Impact: ~800MB heap

          Fix: Add LRU eviction or size limit

       3. Event Listener Not Unregistered (Low)
          Location: com.example.core.listeners.PageEventListener
          Issue: Not cleaning up on deactivate
          Events queued: 45,000 unprocessed

       → Generate fix patches? [Y/N]
```

### 8. Performance Profiling

```
User: "Profile the homepage load time"

Agent: Performance Profile: Homepage
       ━━━━━━━━━━━━━━━━━━━━━━━━━

       URL: https://mysite.com/
       Runs: 5
       Average: 3.2s

       Waterfall Analysis:
       ┌─────────────────────────────────────┬──────────┐
       │ Stage                               │ Duration │
       ├─────────────────────────────────────┼──────────┤
       │ DNS Lookup                          │ 45ms     │
       │ TCP Connect                         │ 32ms     │
       │ SSL Handshake                      │ 89ms     │
       │ TTFB (Time to First Byte)          │ 890ms    │
       │ HTML Download                      │ 120ms    │
       │ JS Execution                       │ 1,450ms  │
       │ CSS Processing                     │ 234ms    │
       │ DOM Build                          │ 156ms    │
       │ Image Loading                      │ 890ms    │
       └─────────────────────────────────────┴──────────┘

       Bottlenecks Identified:

       1. JS Execution (1,450ms) - Critical
          Top culprits:
          • analytics.js: 450ms
          • product-service.js: 380ms
          • recommendations.js: 290ms
          • ui-framework.js: 330ms

          Recommendations:
          • Defer analytics.js (no above-fold dependency)
          • Lazy-load recommendations
          • Code-split ui-framework

       2. TTFB (890ms) - High
          Root cause: Sling Model execution
          Slowest model: NavigationModel (340ms)
          Queries executed: 23 per request

          Recommendations:
          • Add caching to NavigationModel
          • Optimize Sightly calls

       → Generate optimization tasks? [Y/N]
```

### 9. Index Health Check

```
User: "Analyze Oak index health"

Agent: Oak Index Analysis
       ━━━━━━━━━━━━━━━━━

       Indexes Found: 47

       Index Health Report:
       ┌────────────────────────┬────────────┬───────────┐
       │ Index                 │ Size       │ Status    │
       ├────────────────────────┼────────────┼───────────�┤
       │ default-g             │ 2.4 GB     │ Healthy   │
       │ pages-g               │ 890 MB     │ Healthy   │
       │ assets-g              │ 1.1 GB     │ Healthy   │
       │ product-search        │ 45 MB      │ ⚠ Warning │
       │ dynamic-find          │ 12 MB      │ ⚠ Warning │
       └────────────────────────┴────────────┴───────────┘

       Issues:

       1. product-search index (Warning)
          Problem: Missing index for filter query
          Query using: /jcr:root/content//*[filter]
          Solution: Add property index for "filter"

       2. dynamic-find (Warning)
          Problem: Full-text index on large property
          Suggestion: Use property index instead

       3. Unused indexes (2)
          • legacy-products (not queried in 30 days)
          • old-search (replaced by product-search

       Recommendations:
       1. Add property indexes for frequently filtered fields
       2. Remove unused legacy indexes (~57 MB)
       3. Consider index suggestions for slow queries

       → Apply index changes? [Y/N]
```

### 10. Dispatcher Cache Invalidation Analysis

```
User: "Why is the dispatcher cache not invalidating properly?"

Agent: Dispatcher Cache Analysis
       ━━━━━━━━━━━━━━━━━━━━━━━━━

       Recent Invalidation Requests: 234
       Successful: 189 (81%)
       Failed: 45 (19%)

       Failure Analysis:

       1. Invalid Paths (23 failures)
          Invalidated: /content/not-exist
          Reason: Path doesn't exist in AEM

       2. Permission Denied (12 failures)
          User: anonymous
          Issue: Invalidation requires admin session

       3. Regex Pattern Mismatch (10 failures)
          Pattern: /content/mysite/*.html
          Tried: /content/mysite/products/item.html
          Issue: Glob syntax incorrect

       Current Configuration:
       /statfileslevel = "2"
       /invalidate = ["/content/mysite/"]
       
       Recommendations:
       1. Fix glob patterns: * → **
       2. Use service user for invalidation
       3. Add path validation before invalidation

       → Update dispatcher configuration? [Y/N]
```

## Related Agents

- [Experience Production Agent](experience-production.md) - Create content after fixing issues
- [Discovery Agent](discovery.md) - Find affected content
- [Governance Agent](governance.md) - Validate code quality standards

## Resources

- [Cloud Manager](https://experienceleague.adobe.com/docs/cloud-manager/content/introduction.html)
- [AEM Debugging](https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/implementing/developing/logging.html)
- [Dispatcher Documentation](https://experienceleague.adobe.com/docs/experience-manager-dispatcher/using/dispatcher.html)
- [Oak Query Engine](https://jackrabbit.apache.org/oak/docs/query/query-engine.html)
