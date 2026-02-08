# Slack Integration Guide

Connect Agentic CMS with Slack for notifications, approvals, and conversational content operations.

## Overview

The Slack integration enables:
- Real-time notifications for content events
- Interactive approval workflows
- Conversational agent commands
- Team collaboration on content tasks

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SLACK INTEGRATION                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │   Slack     │────▶│  Bot API    │────▶│ Orchestrator│   │
│  │  Workspace  │◀────│  Gateway    │◀────│             │   │
│  └─────────────┘     └─────────────┘     └─────────────┘   │
│         │                   │                    │          │
│         │                   │                    │          │
│         ▼                   ▼                    ▼          │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  Channels   │     │  Webhooks   │     │   Agents    │   │
│  │  & Users    │     │  & Events   │     │             │   │
│  └─────────────┘     └─────────────┘     └─────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Setup

### 1. Create Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Click "Create New App" → "From manifest"
3. Use this manifest:

```yaml
display_information:
  name: Agentic CMS
  description: AI-powered content operations for AEM
  background_color: "#FF0000"

features:
  bot_user:
    display_name: AEM Agent
    always_online: true
  slash_commands:
    - command: /aem
      url: https://your-app.com/slack/commands
      description: Execute AEM agent commands
      usage_hint: "[command] [arguments]"
      should_escape: false
  shortcuts:
    - name: Create Content
      type: global
      callback_id: create_content
      description: Create new content with AI
    - name: Quick Publish
      type: message
      callback_id: quick_publish
      description: Publish content from message

oauth_config:
  scopes:
    bot:
      - chat:write
      - commands
      - files:read
      - files:write
      - users:read
      - channels:history
      - groups:history
      - im:history

settings:
  interactivity:
    is_enabled: true
    request_url: https://your-app.com/slack/interactions
  event_subscriptions:
    request_url: https://your-app.com/slack/events
    bot_events:
      - app_mention
      - message.im
```

### 2. Configure Environment

```bash
# .env
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
SLACK_APP_TOKEN=xapp-your-app-token

# Channel IDs for notifications
SLACK_CHANNEL_CONTENT=C01234567
SLACK_CHANNEL_ALERTS=C01234568
SLACK_CHANNEL_APPROVALS=C01234569
```

### 3. Install Bot

```javascript
const { App } = require('@slack/bolt');

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN
});

(async () => {
  await app.start();
  console.log('Slack bot is running');
})();
```

## Features

### Slash Commands

#### `/aem` Command

```
/aem search "product pages modified today"
/aem publish /content/mysite/en/homepage
/aem status task-12345
/aem help
```

**Implementation:**

```javascript
app.command('/aem', async ({ command, ack, respond }) => {
  await ack();

  const [action, ...args] = command.text.split(' ');
  const argument = args.join(' ');

  switch (action) {
    case 'search':
      const results = await executeAgent('discovery', `Find ${argument}`);
      await respond(formatSearchResults(results));
      break;

    case 'publish':
      await respond({
        blocks: [
          {
            type: 'section',
            text: { type: 'mrkdwn', text: `Publishing \`${argument}\`...` }
          }
        ]
      });
      const result = await executeAgent('production', `Publish ${argument}`);
      await respond(formatPublishResult(result));
      break;

    case 'status':
      const status = await getTaskStatus(argument);
      await respond(formatTaskStatus(status));
      break;

    case 'help':
      await respond(getHelpMessage());
      break;

    default:
      await respond(`Unknown command: ${action}. Try \`/aem help\``);
  }
});
```

### Conversational Interface

#### Direct Messages

```javascript
app.message(async ({ message, say }) => {
  // Only respond to DMs
  if (message.channel_type !== 'im') return;

  // Process natural language with agent
  const response = await executeAgent('auto', message.text, {
    user: message.user,
    channel: message.channel
  });

  await say(formatAgentResponse(response));
});
```

#### App Mentions

```javascript
app.event('app_mention', async ({ event, say }) => {
  // Remove the bot mention from the text
  const query = event.text.replace(/<@[A-Z0-9]+>/g, '').trim();

  if (!query) {
    await say("Hi! How can I help you with AEM content?");
    return;
  }

  // Show typing indicator
  await say({ text: "Working on it...", thread_ts: event.ts });

  const response = await executeAgent('auto', query);
  await say({ text: formatAgentResponse(response), thread_ts: event.ts });
});
```

### Interactive Approvals

#### Approval Request

```javascript
async function sendApprovalRequest(workflow) {
  const { workflowId, content, assignee, dueDate } = workflow;

  // Find Slack user
  const slackUser = await findSlackUser(assignee);

  await app.client.chat.postMessage({
    channel: slackUser.id,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '📋 Approval Required' }
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Content:*\n${content.title}` },
          { type: 'mrkdwn', text: `*Path:*\n\`${content.path}\`` },
          { type: 'mrkdwn', text: `*Due:*\n${formatDate(dueDate)}` },
          { type: 'mrkdwn', text: `*Priority:*\n${workflow.priority}` }
        ]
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
}
```

#### Handle Approval Actions

```javascript
// Approve action
app.action(/^approve_/, async ({ action, ack, respond, body }) => {
  await ack();

  const workflowId = action.action_id.replace('approve_', '');
  const user = body.user.name;

  await approveWorkflow(workflowId, user);

  await respond({
    replace_original: true,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `✅ *Approved* by @${user} at ${new Date().toISOString()}`
        }
      }
    ]
  });
});

// Reject action - open modal for reason
app.action(/^reject_/, async ({ action, ack, body, client }) => {
  await ack();

  const workflowId = action.action_id.replace('reject_', '');

  await client.views.open({
    trigger_id: body.trigger_id,
    view: {
      type: 'modal',
      callback_id: `reject_modal_${workflowId}`,
      title: { type: 'plain_text', text: 'Reject Content' },
      submit: { type: 'plain_text', text: 'Reject' },
      blocks: [
        {
          type: 'input',
          block_id: 'reason',
          label: { type: 'plain_text', text: 'Reason for rejection' },
          element: {
            type: 'plain_text_input',
            action_id: 'reason_input',
            multiline: true,
            placeholder: { type: 'plain_text', text: 'Enter reason...' }
          }
        }
      ]
    }
  });
});

// Handle rejection modal
app.view(/^reject_modal_/, async ({ view, ack, body }) => {
  await ack();

  const workflowId = view.callback_id.replace('reject_modal_', '');
  const reason = view.state.values.reason.reason_input.value;

  await rejectWorkflow(workflowId, body.user.name, reason);
});
```

### Notifications

#### Content Event Notifications

```javascript
async function notifyContentEvent(event) {
  const { type, payload } = event;

  const messages = {
    'content.published': {
      emoji: '🚀',
      action: 'published',
      color: '#36a64f'
    },
    'content.modified': {
      emoji: '✏️',
      action: 'modified',
      color: '#f2c744'
    },
    'content.deleted': {
      emoji: '🗑️',
      action: 'deleted',
      color: '#ff6b6b'
    }
  };

  const msg = messages[type];
  if (!msg) return;

  await app.client.chat.postMessage({
    channel: process.env.SLACK_CHANNEL_CONTENT,
    attachments: [
      {
        color: msg.color,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `${msg.emoji} *Content ${msg.action}*\n` +
                    `• Path: \`${payload.path}\`\n` +
                    `• By: ${payload.user}\n` +
                    `• Time: ${new Date().toLocaleTimeString()}`
            },
            accessory: {
              type: 'button',
              text: { type: 'plain_text', text: 'View' },
              url: `${process.env.AEM_AUTHOR_URL}/editor.html${payload.path}`
            }
          }
        ]
      }
    ]
  });
}
```

#### Agent Task Notifications

```javascript
async function notifyAgentTask(event) {
  const { type, payload } = event;

  if (type === 'agent.task.completed') {
    await app.client.chat.postMessage({
      channel: payload.requestedBy, // DM to requester
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `✅ *Task Completed*\n` +
                  `> ${payload.prompt.substring(0, 100)}...\n\n` +
                  `• Items processed: ${payload.summary.itemsProcessed}\n` +
                  `• Duration: ${formatDuration(payload.summary.duration)}`
          }
        },
        {
          type: 'actions',
          elements: [
            {
              type: 'button',
              text: { type: 'plain_text', text: 'View Details' },
              url: `${process.env.DASHBOARD_URL}/tasks/${payload.taskId}`
            }
          ]
        }
      ]
    });
  }
}
```

## Channel Configuration

### Recommended Channel Setup

| Channel | Purpose | Events |
|---------|---------|--------|
| #aem-content | Content lifecycle | publish, unpublish, modify |
| #aem-approvals | Workflow approvals | approval requests |
| #aem-alerts | System alerts | errors, failures |
| #aem-agents | Agent activity | task start, complete |

### Channel-Based Routing

```javascript
const channelRouting = {
  'content.published': process.env.SLACK_CHANNEL_CONTENT,
  'content.modified': process.env.SLACK_CHANNEL_CONTENT,
  'workflow.approval.pending': process.env.SLACK_CHANNEL_APPROVALS,
  'agent.task.failed': process.env.SLACK_CHANNEL_ALERTS,
  'system.error': process.env.SLACK_CHANNEL_ALERTS
};

async function routeNotification(event) {
  const channel = channelRouting[event.type];
  if (channel) {
    await sendNotification(channel, event);
  }
}
```

## User Mapping

### AEM to Slack User Mapping

```javascript
// Store user mappings
const userMappings = new Map();

async function mapAEMUserToSlack(aemEmail) {
  // Check cache
  if (userMappings.has(aemEmail)) {
    return userMappings.get(aemEmail);
  }

  // Look up by email
  const result = await app.client.users.lookupByEmail({
    email: aemEmail
  });

  if (result.ok) {
    userMappings.set(aemEmail, result.user.id);
    return result.user.id;
  }

  return null;
}
```

## Security

### Request Verification

```javascript
const crypto = require('crypto');

function verifySlackRequest(req) {
  const timestamp = req.headers['x-slack-request-timestamp'];
  const signature = req.headers['x-slack-signature'];

  // Check timestamp (prevent replay attacks)
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestamp) > 300) {
    throw new Error('Request too old');
  }

  // Verify signature
  const baseString = `v0:${timestamp}:${req.rawBody}`;
  const expected = 'v0=' + crypto
    .createHmac('sha256', process.env.SLACK_SIGNING_SECRET)
    .update(baseString)
    .digest('hex');

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    throw new Error('Invalid signature');
  }
}
```

### Permission Checks

```javascript
async function checkUserPermission(userId, action) {
  // Get user info
  const userInfo = await app.client.users.info({ user: userId });

  // Map to AEM permissions
  const aemUser = await getAEMUser(userInfo.user.profile.email);

  // Check action permission
  return hasPermission(aemUser, action);
}
```

## Best Practices

1. **Rate Limiting** - Batch notifications to avoid Slack API limits
2. **Threading** - Use threads for related messages
3. **Formatting** - Use blocks for rich formatting
4. **Error Handling** - Gracefully handle API failures
5. **User Experience** - Provide clear feedback and next actions
