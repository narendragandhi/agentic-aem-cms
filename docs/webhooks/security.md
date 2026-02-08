# Webhook Security

Best practices and implementation patterns for secure webhook handling.

## Signature Verification

All webhook payloads are signed using HMAC-SHA256. Always verify signatures before processing.

### How Signatures Work

```
┌─────────────────────────────────────────────────────────────┐
│                    SIGNATURE FLOW                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. Webhook Created                                          │
│     └── Secret generated: "whsec_abc123..."                 │
│                                                              │
│  2. Event Occurs                                             │
│     └── Payload: {"type": "content.published", ...}         │
│                                                              │
│  3. Signature Generated                                      │
│     └── HMAC-SHA256(payload, secret) = "sha256=xyz789..."   │
│                                                              │
│  4. Request Sent                                             │
│     Headers:                                                 │
│       X-AEM-Signature: sha256=xyz789...                     │
│       X-AEM-Timestamp: 1710499800                           │
│       X-AEM-Event-ID: evt_123                               │
│     Body: {"type": "content.published", ...}                │
│                                                              │
│  5. Your Server Verifies                                     │
│     └── Recompute HMAC, compare signatures                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Node.js Implementation

```javascript
const crypto = require('crypto');

function verifyWebhookSignature(req, secret) {
  const signature = req.headers['x-aem-signature'];
  const timestamp = req.headers['x-aem-timestamp'];

  if (!signature || !timestamp) {
    throw new Error('Missing signature headers');
  }

  // Prevent replay attacks - reject if timestamp is too old
  const now = Math.floor(Date.now() / 1000);
  const tolerance = 300; // 5 minutes

  if (Math.abs(now - parseInt(timestamp)) > tolerance) {
    throw new Error('Timestamp outside tolerance window');
  }

  // Compute expected signature
  const payload = `${timestamp}.${JSON.stringify(req.body)}`;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  const expectedSignature = `sha256=${expected}`;

  // Constant-time comparison
  if (!crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )) {
    throw new Error('Invalid signature');
  }

  return true;
}

// Express middleware
function webhookAuth(req, res, next) {
  try {
    verifyWebhookSignature(req, process.env.WEBHOOK_SECRET);
    next();
  } catch (error) {
    console.error('Webhook auth failed:', error.message);
    res.status(401).json({ error: 'Unauthorized' });
  }
}

app.post('/webhooks/aem', webhookAuth, (req, res) => {
  // Process verified webhook
});
```

### Python Implementation

```python
import hmac
import hashlib
import time
from flask import Flask, request, abort

app = Flask(__name__)

def verify_webhook_signature(request, secret):
    signature = request.headers.get('X-AEM-Signature')
    timestamp = request.headers.get('X-AEM-Timestamp')

    if not signature or not timestamp:
        raise ValueError('Missing signature headers')

    # Check timestamp
    now = int(time.time())
    if abs(now - int(timestamp)) > 300:
        raise ValueError('Timestamp outside tolerance')

    # Compute expected signature
    payload = f"{timestamp}.{request.get_data(as_text=True)}"
    expected = hmac.new(
        secret.encode(),
        payload.encode(),
        hashlib.sha256
    ).hexdigest()

    expected_signature = f"sha256={expected}"

    # Constant-time comparison
    if not hmac.compare_digest(signature, expected_signature):
        raise ValueError('Invalid signature')

    return True

@app.route('/webhooks/aem', methods=['POST'])
def webhook_handler():
    try:
        verify_webhook_signature(request, os.environ['WEBHOOK_SECRET'])
    except ValueError as e:
        abort(401)

    # Process verified webhook
    return 'OK', 200
```

### Go Implementation

```go
package main

import (
    "crypto/hmac"
    "crypto/sha256"
    "encoding/hex"
    "fmt"
    "net/http"
    "strconv"
    "time"
)

func verifySignature(r *http.Request, secret string) error {
    signature := r.Header.Get("X-AEM-Signature")
    timestamp := r.Header.Get("X-AEM-Timestamp")

    if signature == "" || timestamp == "" {
        return fmt.Errorf("missing signature headers")
    }

    // Check timestamp
    ts, err := strconv.ParseInt(timestamp, 10, 64)
    if err != nil {
        return fmt.Errorf("invalid timestamp")
    }

    now := time.Now().Unix()
    if abs(now-ts) > 300 {
        return fmt.Errorf("timestamp outside tolerance")
    }

    // Read body
    body, _ := io.ReadAll(r.Body)
    r.Body = io.NopCloser(bytes.NewBuffer(body))

    // Compute expected signature
    payload := fmt.Sprintf("%s.%s", timestamp, string(body))
    h := hmac.New(sha256.New, []byte(secret))
    h.Write([]byte(payload))
    expected := "sha256=" + hex.EncodeToString(h.Sum(nil))

    // Constant-time comparison
    if !hmac.Equal([]byte(signature), []byte(expected)) {
        return fmt.Errorf("invalid signature")
    }

    return nil
}
```

---

## IP Allowlisting

Restrict webhook endpoints to known source IPs.

### Adobe AEM Cloud IP Ranges

```json
{
  "aem_cloud_ips": [
    "52.41.0.0/16",
    "34.208.0.0/16",
    "35.160.0.0/16"
  ],
  "note": "Check Adobe documentation for current IP ranges"
}
```

### Express Middleware

```javascript
const ipRangeCheck = require('ip-range-check');

const ALLOWED_IPS = [
  '52.41.0.0/16',
  '34.208.0.0/16',
  '127.0.0.1' // Local development
];

function ipAllowlist(req, res, next) {
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0] || req.ip;

  if (!ipRangeCheck(clientIp, ALLOWED_IPS)) {
    console.warn(`Blocked request from ${clientIp}`);
    return res.status(403).json({ error: 'Forbidden' });
  }

  next();
}

app.post('/webhooks/aem', ipAllowlist, webhookAuth, handler);
```

---

## Rate Limiting

Protect your webhook endpoints from abuse.

### Express Rate Limiter

```javascript
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL);

const webhookLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args)
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 1000, // 1000 requests per minute
  keyGenerator: (req) => {
    // Rate limit per webhook source
    return req.headers['x-aem-webhook-id'] || req.ip;
  },
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many requests',
      retryAfter: res.getHeader('Retry-After')
    });
  }
});

app.post('/webhooks/aem', webhookLimiter, webhookAuth, handler);
```

---

## Idempotency

Handle duplicate webhook deliveries safely.

### Implementation

```javascript
const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);

async function ensureIdempotent(eventId, handler) {
  const key = `webhook:processed:${eventId}`;

  // Try to set key with NX (only if not exists)
  const wasSet = await redis.set(key, '1', 'NX', 'EX', 86400); // 24h TTL

  if (!wasSet) {
    console.log(`Duplicate event ${eventId}, skipping`);
    return { duplicate: true };
  }

  try {
    const result = await handler();
    return { duplicate: false, result };
  } catch (error) {
    // Remove key on failure to allow retry
    await redis.del(key);
    throw error;
  }
}

app.post('/webhooks/aem', webhookAuth, async (req, res) => {
  const eventId = req.headers['x-aem-event-id'];

  const { duplicate, result } = await ensureIdempotent(eventId, async () => {
    return processWebhook(req.body);
  });

  if (duplicate) {
    return res.status(200).json({ status: 'already_processed' });
  }

  res.status(200).json(result);
});
```

---

## Secret Rotation

Rotate webhook secrets without downtime.

### Dual-Secret Verification

```javascript
// Store current and previous secrets
const WEBHOOK_SECRETS = [
  process.env.WEBHOOK_SECRET_CURRENT,
  process.env.WEBHOOK_SECRET_PREVIOUS
].filter(Boolean);

function verifyWithRotation(req) {
  const errors = [];

  for (const secret of WEBHOOK_SECRETS) {
    try {
      verifyWebhookSignature(req, secret);
      return true; // Success with this secret
    } catch (e) {
      errors.push(e.message);
    }
  }

  throw new Error(`All secrets failed: ${errors.join(', ')}`);
}
```

### Rotation Process

```
1. Generate new secret in AEM webhook config
2. Set WEBHOOK_SECRET_PREVIOUS = current secret
3. Set WEBHOOK_SECRET_CURRENT = new secret
4. Deploy application
5. Update webhook in AEM to use new secret
6. After 24h, remove WEBHOOK_SECRET_PREVIOUS
```

---

## TLS Requirements

Webhook URLs must use HTTPS with valid certificates.

### Requirements

| Requirement | Details |
|-------------|---------|
| Protocol | HTTPS only (HTTP rejected) |
| TLS Version | 1.2 or higher |
| Certificate | Valid, not self-signed |
| Expiry | Not expired |
| Chain | Complete certificate chain |

### Testing Your Endpoint

```bash
# Check TLS configuration
openssl s_client -connect your-domain.com:443 -tls1_2

# Verify certificate chain
curl -v https://your-domain.com/webhooks/aem

# Test with webhook payload
curl -X POST https://your-domain.com/webhooks/aem \
  -H "Content-Type: application/json" \
  -H "X-AEM-Signature: sha256=test" \
  -H "X-AEM-Timestamp: $(date +%s)" \
  -d '{"type": "test"}'
```

---

## Logging and Monitoring

Track all webhook activity for security auditing.

### Structured Logging

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'webhooks.log' })
  ]
});

app.post('/webhooks/aem', (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    logger.info('webhook_processed', {
      eventId: req.headers['x-aem-event-id'],
      eventType: req.body?.type,
      sourceIp: req.ip,
      statusCode: res.statusCode,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString()
    });
  });

  next();
});
```

### Alert on Anomalies

```javascript
const ALERT_THRESHOLDS = {
  failedSignatures: { count: 10, windowMs: 60000 },
  errorRate: { percentage: 10, windowMs: 300000 }
};

// Track in Redis
async function trackMetric(metric, value) {
  const key = `webhook:metrics:${metric}`;
  await redis.lpush(key, JSON.stringify({ value, ts: Date.now() }));
  await redis.ltrim(key, 0, 999);

  // Check thresholds
  const threshold = ALERT_THRESHOLDS[metric];
  if (threshold) {
    const recent = await redis.lrange(key, 0, -1);
    const inWindow = recent
      .map(JSON.parse)
      .filter(r => Date.now() - r.ts < threshold.windowMs);

    if (inWindow.length >= threshold.count) {
      await sendSecurityAlert(metric, inWindow.length);
    }
  }
}
```

---

## Security Checklist

- [ ] Signature verification on all endpoints
- [ ] Timestamp validation (5-minute tolerance)
- [ ] IP allowlisting configured
- [ ] Rate limiting enabled
- [ ] Idempotency handling
- [ ] TLS 1.2+ required
- [ ] Secrets stored securely (not in code)
- [ ] Secret rotation process documented
- [ ] Logging enabled
- [ ] Monitoring and alerting configured
- [ ] Error responses don't leak internal details
