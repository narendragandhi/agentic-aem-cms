# Agent Event Webhook Recipes

Recipes for integrating with AI agent task lifecycle events.

## Agent Event Payload

```json
{
  "id": "evt_agent_123",
  "type": "agent.task.completed",
  "timestamp": "2024-03-15T10:30:00Z",
  "payload": {
    "taskId": "task_abc789",
    "agentType": "experience-production",
    "operation": "bulk-update",
    "status": "success",
    "summary": {
      "itemsProcessed": 45,
      "itemsFailed": 0,
      "duration": 12500
    },
    "results": [
      {
        "path": "/content/mysite/en/products/widget",
        "action": "updated",
        "changes": ["price", "description"]
      }
    ],
    "initiatedBy": "editor@company.com",
    "prompt": "Update all widget prices to $29.99"
  }
}
```

---

## Recipe 1: Task Status Dashboard

Update a real-time dashboard with agent task status.

### Webhook Configuration

```json
{
  "name": "task-dashboard",
  "url": "https://your-app.com/webhooks/dashboard",
  "events": [
    "agent.task.started",
    "agent.task.progress",
    "agent.task.completed",
    "agent.task.failed"
  ]
}
```

### Handler (WebSocket Broadcast)

```javascript
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

// Store connected dashboard clients
const dashboardClients = new Set();

wss.on('connection', (ws) => {
  dashboardClients.add(ws);
  ws.on('close', () => dashboardClients.delete(ws));
});

app.post('/webhooks/dashboard', async (req, res) => {
  const event = req.body;

  // Transform for dashboard display
  const dashboardEvent = {
    taskId: event.payload.taskId,
    type: event.type.replace('agent.task.', ''),
    agent: event.payload.agentType,
    user: event.payload.initiatedBy,
    timestamp: event.timestamp,
    progress: event.payload.summary?.progress || null,
    itemsProcessed: event.payload.summary?.itemsProcessed || 0
  };

  // Broadcast to all connected dashboards
  const message = JSON.stringify(dashboardEvent);
  dashboardClients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });

  res.status(200).send('OK');
});
```

---

## Recipe 2: Slack Progress Updates

Send Slack updates for long-running agent tasks.

### Handler

```javascript
const axios = require('axios');

// Track ongoing tasks
const taskMessages = new Map();

app.post('/webhooks/slack-progress', async (req, res) => {
  const { type, payload } = req.body;
  const { taskId, summary, agentType, prompt } = payload;

  switch (type) {
    case 'agent.task.started':
      // Post initial message
      const response = await axios.post(process.env.SLACK_WEBHOOK_URL, {
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `:robot_face: *Agent Task Started*\n> ${prompt}\n\nAgent: \`${agentType}\`\nStatus: :hourglass: Processing...`
            }
          }
        ]
      });
      taskMessages.set(taskId, response.data.ts);
      break;

    case 'agent.task.progress':
      // Update message with progress
      const progress = Math.round((summary.itemsProcessed / summary.totalItems) * 100);
      const progressBar = createProgressBar(progress);

      await axios.post(process.env.SLACK_WEBHOOK_URL, {
        replace_original: true,
        ts: taskMessages.get(taskId),
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `:robot_face: *Agent Task In Progress*\n> ${prompt}\n\n${progressBar} ${progress}%\nProcessed: ${summary.itemsProcessed}/${summary.totalItems}`
            }
          }
        ]
      });
      break;

    case 'agent.task.completed':
      await axios.post(process.env.SLACK_WEBHOOK_URL, {
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `:white_check_mark: *Agent Task Completed*\n> ${prompt}\n\n• Items processed: ${summary.itemsProcessed}\n• Duration: ${formatDuration(summary.duration)}\n• Agent: \`${agentType}\``
            }
          }
        ]
      });
      taskMessages.delete(taskId);
      break;

    case 'agent.task.failed':
      await axios.post(process.env.SLACK_WEBHOOK_URL, {
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `:x: *Agent Task Failed*\n> ${prompt}\n\nError: ${payload.error.message}\nAgent: \`${agentType}\``
            }
          },
          {
            type: 'actions',
            elements: [
              {
                type: 'button',
                text: { type: 'plain_text', text: 'View Details' },
                url: `https://dashboard.com/tasks/${taskId}`
              },
              {
                type: 'button',
                text: { type: 'plain_text', text: 'Retry' },
                action_id: `retry_${taskId}`
              }
            ]
          }
        ]
      });
      break;
  }

  res.status(200).send('OK');
});

function createProgressBar(percent) {
  const filled = Math.round(percent / 10);
  const empty = 10 - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

function formatDuration(ms) {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
}
```

---

## Recipe 3: Error Alerting (PagerDuty)

Alert on-call team when agent tasks fail.

### Webhook Configuration

```json
{
  "name": "agent-error-alerting",
  "url": "https://your-app.com/webhooks/pagerduty",
  "events": ["agent.task.failed"],
  "filters": {
    "payload.error.severity": { "in": ["critical", "high"] }
  }
}
```

### Handler

```javascript
const axios = require('axios');

app.post('/webhooks/pagerduty', async (req, res) => {
  const { payload, timestamp } = req.body;

  await axios.post('https://events.pagerduty.com/v2/enqueue', {
    routing_key: process.env.PAGERDUTY_ROUTING_KEY,
    event_action: 'trigger',
    dedup_key: payload.taskId,
    payload: {
      summary: `Agent task failed: ${payload.error.message}`,
      severity: mapSeverity(payload.error.severity),
      source: 'agentic-cms',
      timestamp: timestamp,
      custom_details: {
        task_id: payload.taskId,
        agent_type: payload.agentType,
        prompt: payload.prompt,
        error_code: payload.error.code,
        items_affected: payload.summary.itemsFailed,
        initiated_by: payload.initiatedBy
      }
    },
    links: [
      {
        href: `https://dashboard.com/tasks/${payload.taskId}`,
        text: 'View Task Details'
      }
    ]
  });

  res.status(200).send('OK');
});

function mapSeverity(severity) {
  const map = {
    critical: 'critical',
    high: 'error',
    medium: 'warning',
    low: 'info'
  };
  return map[severity] || 'error';
}
```

---

## Recipe 4: Audit Log to SIEM

Send agent activity to security monitoring.

### Handler (Splunk)

```javascript
const axios = require('axios');

app.post('/webhooks/splunk', async (req, res) => {
  const event = req.body;

  await axios.post(
    `${process.env.SPLUNK_HEC_URL}/services/collector/event`,
    {
      event: {
        type: 'agent_activity',
        action: event.type,
        taskId: event.payload.taskId,
        agent: event.payload.agentType,
        user: event.payload.initiatedBy,
        prompt: event.payload.prompt,
        status: event.payload.status,
        itemsAffected: event.payload.summary?.itemsProcessed || 0,
        paths: event.payload.results?.map(r => r.path) || [],
        timestamp: event.timestamp
      },
      sourcetype: 'agentic-cms',
      index: 'security'
    },
    {
      headers: {
        'Authorization': `Splunk ${process.env.SPLUNK_HEC_TOKEN}`
      }
    }
  );

  res.status(200).send('OK');
});
```

---

## Recipe 5: Cost Tracking

Track token usage and compute costs per agent task.

### Handler

```javascript
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.post('/webhooks/cost-tracking', async (req, res) => {
  const { payload, timestamp } = req.body;

  if (!['agent.task.completed', 'agent.task.failed'].includes(req.body.type)) {
    return res.status(200).send('Skipped');
  }

  const { taskId, agentType, initiatedBy, summary } = payload;

  // Calculate estimated cost
  const tokenCost = (summary.tokensUsed || 0) * 0.00001; // Example rate
  const computeCost = (summary.duration / 1000) * 0.0001; // Per second
  const totalCost = tokenCost + computeCost;

  await pool.query(`
    INSERT INTO agent_costs (
      task_id, agent_type, user_email, tokens_used,
      duration_ms, estimated_cost, items_processed, created_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
  `, [
    taskId,
    agentType,
    initiatedBy,
    summary.tokensUsed || 0,
    summary.duration,
    totalCost,
    summary.itemsProcessed,
    timestamp
  ]);

  res.status(200).send('OK');
});
```

---

## Recipe 6: Auto-Retry Failed Tasks

Automatically retry transient failures.

### Handler

```javascript
const axios = require('axios');

const RETRYABLE_ERRORS = ['TIMEOUT', 'RATE_LIMITED', 'SERVICE_UNAVAILABLE'];
const MAX_RETRIES = 3;

// Track retry counts
const retryCounts = new Map();

app.post('/webhooks/auto-retry', async (req, res) => {
  const { payload } = req.body;

  if (req.body.type !== 'agent.task.failed') {
    return res.status(200).send('Skipped');
  }

  const { taskId, error, prompt, agentType } = payload;

  // Check if error is retryable
  if (!RETRYABLE_ERRORS.includes(error.code)) {
    console.log(`Non-retryable error: ${error.code}`);
    return res.status(200).send('Not retryable');
  }

  // Check retry count
  const retries = retryCounts.get(taskId) || 0;
  if (retries >= MAX_RETRIES) {
    console.log(`Max retries reached for ${taskId}`);
    // Notify for manual intervention
    await notifyMaxRetriesReached(payload);
    return res.status(200).send('Max retries');
  }

  // Exponential backoff
  const delay = Math.pow(2, retries) * 1000;
  await sleep(delay);

  // Resubmit task
  try {
    await axios.post('https://api.agentic-cms.com/agent/execute', {
      agentType,
      prompt,
      retryOf: taskId
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.API_TOKEN}`
      }
    });

    retryCounts.set(taskId, retries + 1);
    console.log(`Retried task ${taskId} (attempt ${retries + 1})`);
  } catch (e) {
    console.error(`Retry failed: ${e.message}`);
  }

  res.status(200).send('OK');
});

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```
