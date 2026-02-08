# Workflow Event Webhook Recipes

Recipes for integrating with AEM workflow and approval events.

## Workflow Event Payload

```json
{
  "id": "evt_wf_789",
  "type": "workflow.approval.pending",
  "timestamp": "2024-03-15T10:30:00Z",
  "payload": {
    "workflowId": "wf_123",
    "workflowModel": "/var/workflow/models/content-approval",
    "workflowTitle": "Content Approval",
    "currentStep": "manager-review",
    "stepTitle": "Manager Review",
    "content": {
      "path": "/content/mysite/en/campaigns/summer",
      "title": "Summer Campaign Landing Page",
      "type": "page"
    },
    "assignee": "manager@company.com",
    "initiator": "editor@company.com",
    "startedAt": "2024-03-15T09:00:00Z",
    "dueDate": "2024-03-17T17:00:00Z",
    "priority": "high",
    "comments": "Ready for review - updated hero section"
  }
}
```

---

## Recipe 1: Email Approval Notifications

Send email when content needs approval.

### Handler

```javascript
const nodemailer = require('nodemailer');
const { generateApprovalToken } = require('./auth');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

app.post('/webhooks/approval-email', async (req, res) => {
  const { type, payload } = req.body;

  if (type !== 'workflow.approval.pending') {
    return res.status(200).send('Skipped');
  }

  const { workflowId, content, assignee, initiator, dueDate, comments } = payload;

  // Generate one-click approval tokens
  const approveToken = generateApprovalToken(workflowId, 'approve');
  const rejectToken = generateApprovalToken(workflowId, 'reject');

  const previewUrl = `${process.env.AEM_PREVIEW_URL}${content.path}.html`;
  const approveUrl = `${process.env.APP_URL}/api/approve?token=${approveToken}`;
  const rejectUrl = `${process.env.APP_URL}/api/reject?token=${rejectToken}`;

  await transporter.sendMail({
    from: 'workflow@company.com',
    to: assignee,
    subject: `[Action Required] Review: ${content.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2>Content Review Required</h2>

        <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p><strong>Content:</strong> ${content.title}</p>
          <p><strong>Submitted by:</strong> ${initiator}</p>
          <p><strong>Due:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
          <p><strong>Comments:</strong> ${comments || 'None'}</p>
        </div>

        <div style="margin: 24px 0;">
          <a href="${previewUrl}"
             style="background: #0066cc; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin-right: 8px;">
            Preview Content
          </a>
        </div>

        <div style="margin: 24px 0;">
          <a href="${approveUrl}"
             style="background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin-right: 8px;">
            ✓ Approve
          </a>
          <a href="${rejectUrl}"
             style="background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
            ✗ Reject
          </a>
        </div>

        <p style="color: #666; font-size: 12px;">
          Or review in <a href="${process.env.AEM_AUTHOR_URL}/aem/inbox">AEM Inbox</a>
        </p>
      </div>
    `
  });

  res.status(200).send('OK');
});
```

---

## Recipe 2: Slack Approval Workflow

Interactive Slack approval with buttons.

### Handler

```javascript
const { WebClient } = require('@slack/web-api');

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

// Store pending approvals
const pendingApprovals = new Map();

app.post('/webhooks/slack-approval', async (req, res) => {
  const { type, payload } = req.body;

  if (type !== 'workflow.approval.pending') {
    return res.status(200).send('Skipped');
  }

  const { workflowId, content, assignee, comments, dueDate } = payload;

  // Look up Slack user
  const slackUser = await findSlackUser(assignee);

  const result = await slack.chat.postMessage({
    channel: slackUser.id,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '📋 Content Review Required' }
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Content:*\n${content.title}` },
          { type: 'mrkdwn', text: `*Type:*\n${content.type}` },
          { type: 'mrkdwn', text: `*Due:*\n${formatDate(dueDate)}` },
          { type: 'mrkdwn', text: `*Priority:*\n${payload.priority}` }
        ]
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: `*Comments:*\n${comments || '_No comments_'}` }
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: '👀 Preview' },
            url: `${process.env.AEM_PREVIEW_URL}${content.path}.html`
          },
          {
            type: 'button',
            text: { type: 'plain_text', text: '✅ Approve' },
            style: 'primary',
            action_id: `approve_${workflowId}`
          },
          {
            type: 'button',
            text: { type: 'plain_text', text: '❌ Reject' },
            style: 'danger',
            action_id: `reject_${workflowId}`
          }
        ]
      }
    ]
  });

  pendingApprovals.set(workflowId, {
    messageTs: result.ts,
    channel: slackUser.id
  });

  res.status(200).send('OK');
});

// Handle button clicks
app.post('/slack/interactions', async (req, res) => {
  const interaction = JSON.parse(req.body.payload);
  const action = interaction.actions[0];

  const [actionType, workflowId] = action.action_id.split('_');

  if (actionType === 'approve') {
    await approveWorkflow(workflowId, interaction.user.name);
    await updateSlackMessage(workflowId, '✅ Approved', interaction.user.name);
  } else if (actionType === 'reject') {
    // Show modal for rejection reason
    await slack.views.open({
      trigger_id: interaction.trigger_id,
      view: {
        type: 'modal',
        callback_id: `reject_modal_${workflowId}`,
        title: { type: 'plain_text', text: 'Reject Content' },
        blocks: [
          {
            type: 'input',
            block_id: 'reason',
            element: {
              type: 'plain_text_input',
              action_id: 'reason_input',
              multiline: true,
              placeholder: { type: 'plain_text', text: 'Enter reason for rejection...' }
            },
            label: { type: 'plain_text', text: 'Reason' }
          }
        ],
        submit: { type: 'plain_text', text: 'Reject' }
      }
    });
  }

  res.status(200).send('OK');
});
```

---

## Recipe 3: Microsoft Teams Approval

Teams adaptive card for approvals.

### Handler

```javascript
const axios = require('axios');

app.post('/webhooks/teams-approval', async (req, res) => {
  const { type, payload } = req.body;

  if (type !== 'workflow.approval.pending') {
    return res.status(200).send('Skipped');
  }

  const { workflowId, content, dueDate, comments } = payload;

  const card = {
    type: 'message',
    attachments: [
      {
        contentType: 'application/vnd.microsoft.card.adaptive',
        content: {
          type: 'AdaptiveCard',
          version: '1.4',
          body: [
            {
              type: 'TextBlock',
              size: 'Large',
              weight: 'Bolder',
              text: '📋 Content Review Required'
            },
            {
              type: 'FactSet',
              facts: [
                { title: 'Content', value: content.title },
                { title: 'Path', value: content.path },
                { title: 'Due', value: new Date(dueDate).toLocaleDateString() }
              ]
            },
            {
              type: 'TextBlock',
              text: comments || 'No comments provided',
              wrap: true
            }
          ],
          actions: [
            {
              type: 'Action.OpenUrl',
              title: 'Preview',
              url: `${process.env.AEM_PREVIEW_URL}${content.path}.html`
            },
            {
              type: 'Action.Http',
              title: 'Approve',
              method: 'POST',
              url: `${process.env.APP_URL}/api/workflows/${workflowId}/approve`,
              style: 'positive'
            },
            {
              type: 'Action.ShowCard',
              title: 'Reject',
              card: {
                type: 'AdaptiveCard',
                body: [
                  {
                    type: 'Input.Text',
                    id: 'reason',
                    placeholder: 'Enter rejection reason',
                    isMultiline: true
                  }
                ],
                actions: [
                  {
                    type: 'Action.Http',
                    title: 'Submit Rejection',
                    method: 'POST',
                    url: `${process.env.APP_URL}/api/workflows/${workflowId}/reject`,
                    body: '{"reason": "{{reason.value}}"}'
                  }
                ]
              }
            }
          ]
        }
      }
    ]
  };

  await axios.post(process.env.TEAMS_WEBHOOK_URL, card);

  res.status(200).send('OK');
});
```

---

## Recipe 4: Workflow SLA Monitoring

Track and alert on workflow SLA violations.

### Handler

```javascript
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.post('/webhooks/sla-monitor', async (req, res) => {
  const { type, payload, timestamp } = req.body;

  switch (type) {
    case 'workflow.started':
      // Record workflow start
      await pool.query(`
        INSERT INTO workflow_sla (
          workflow_id, workflow_model, content_path,
          started_at, due_at, status
        ) VALUES ($1, $2, $3, $4, $5, 'in_progress')
      `, [
        payload.workflowId,
        payload.workflowModel,
        payload.content.path,
        timestamp,
        payload.dueDate
      ]);
      break;

    case 'workflow.step.completed':
      // Record step completion time
      await pool.query(`
        INSERT INTO workflow_step_times (
          workflow_id, step_name, completed_at, duration_ms
        ) VALUES ($1, $2, $3, $4)
      `, [
        payload.workflowId,
        payload.previousStep,
        timestamp,
        payload.stepDuration
      ]);
      break;

    case 'workflow.completed':
      // Calculate total duration and SLA status
      const result = await pool.query(`
        UPDATE workflow_sla
        SET completed_at = $2,
            status = CASE
              WHEN $2 <= due_at THEN 'met'
              ELSE 'breached'
            END,
            total_duration_ms = EXTRACT(EPOCH FROM ($2::timestamp - started_at)) * 1000
        WHERE workflow_id = $1
        RETURNING *
      `, [payload.workflowId, timestamp]);

      if (result.rows[0]?.status === 'breached') {
        await sendSLABreachAlert(result.rows[0]);
      }
      break;
  }

  res.status(200).send('OK');
});

async function sendSLABreachAlert(workflow) {
  // Send to monitoring system
  await axios.post(process.env.MONITORING_WEBHOOK, {
    alert: 'sla_breach',
    workflow_id: workflow.workflow_id,
    content_path: workflow.content_path,
    due_at: workflow.due_at,
    completed_at: workflow.completed_at,
    overage_hours: calculateOverage(workflow.due_at, workflow.completed_at)
  });
}
```

---

## Recipe 5: Jira Ticket Creation

Create Jira tickets for content tasks.

### Handler

```javascript
const axios = require('axios');

app.post('/webhooks/jira-ticket', async (req, res) => {
  const { type, payload } = req.body;

  if (type !== 'workflow.started') {
    return res.status(200).send('Skipped');
  }

  const { workflowId, content, initiator, dueDate, priority } = payload;

  const jiraTicket = await axios.post(
    `${process.env.JIRA_URL}/rest/api/3/issue`,
    {
      fields: {
        project: { key: process.env.JIRA_PROJECT_KEY },
        issuetype: { name: 'Task' },
        summary: `Content Review: ${content.title}`,
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'Content submitted for review:' }
              ]
            },
            {
              type: 'bulletList',
              content: [
                { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: `Path: ${content.path}` }] }] },
                { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: `Type: ${content.type}` }] }] },
                { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: `Submitted by: ${initiator}` }] }] }
              ]
            },
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'Preview: ' },
                { type: 'text', text: `${process.env.AEM_PREVIEW_URL}${content.path}.html`, marks: [{ type: 'link', attrs: { href: `${process.env.AEM_PREVIEW_URL}${content.path}.html` } }] }
              ]
            }
          ]
        },
        duedate: dueDate.split('T')[0],
        priority: { name: mapPriority(priority) },
        labels: ['aem-workflow', 'content-review'],
        customfield_10001: workflowId // Custom field for AEM workflow ID
      }
    },
    {
      headers: {
        'Authorization': `Basic ${Buffer.from(`${process.env.JIRA_EMAIL}:${process.env.JIRA_TOKEN}`).toString('base64')}`,
        'Content-Type': 'application/json'
      }
    }
  );

  console.log(`Created Jira ticket: ${jiraTicket.data.key}`);

  res.status(200).send('OK');
});

function mapPriority(aemPriority) {
  const map = { urgent: 'Highest', high: 'High', normal: 'Medium', low: 'Low' };
  return map[aemPriority] || 'Medium';
}
```

---

## Recipe 6: Auto-Publish on Approval

Automatically publish content when workflow completes.

### Handler

```javascript
const axios = require('axios');

app.post('/webhooks/auto-publish', async (req, res) => {
  const { type, payload } = req.body;

  if (type !== 'workflow.completed') {
    return res.status(200).send('Skipped');
  }

  // Only auto-publish if workflow ended successfully
  if (payload.outcome !== 'approved') {
    return res.status(200).send('Not approved');
  }

  // Check if auto-publish is enabled for this workflow model
  const config = getWorkflowConfig(payload.workflowModel);
  if (!config.autoPublish) {
    return res.status(200).send('Auto-publish disabled');
  }

  try {
    // Trigger replication
    await axios.post(
      `${process.env.AEM_AUTHOR_URL}/bin/replicate`,
      new URLSearchParams({
        cmd: 'activate',
        path: payload.content.path
      }),
      {
        headers: {
          'Authorization': `Bearer ${process.env.AEM_TOKEN}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    console.log(`Auto-published: ${payload.content.path}`);

    // Notify initiator
    await sendNotification(payload.initiator, {
      title: 'Content Published',
      message: `Your content "${payload.content.title}" has been approved and published.`,
      url: `${process.env.AEM_PUBLISH_URL}${payload.content.path}.html`
    });

  } catch (error) {
    console.error('Auto-publish failed:', error);
    await alertOnPublishFailure(payload, error);
  }

  res.status(200).send('OK');
});
```
