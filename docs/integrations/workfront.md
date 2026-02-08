# Adobe Workfront Integration Guide

Connect Agentic CMS with Adobe Workfront for project management, task automation, and creative workflow integration.

## Overview

The Workfront integration enables:
- Automatic task creation from content requests
- Project status sync with content workflows
- Asset delivery from AEM DAM
- Time tracking and resource allocation
- Creative brief to content automation

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  WORKFRONT INTEGRATION                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  Workfront  │────▶│ Integration │────▶│ Orchestrator│   │
│  │   Projects  │◀────│   Layer     │◀────│             │   │
│  └─────────────┘     └─────────────┘     └─────────────┘   │
│         │                   │                    │          │
│         ▼                   ▼                    ▼          │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │   Tasks     │     │   Events    │     │    AEM      │   │
│  │   Issues    │     │   Webhooks  │     │   Content   │   │
│  └─────────────┘     └─────────────┘     └─────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Setup

### 1. Workfront API Configuration

```bash
# .env
WORKFRONT_DOMAIN=your-company.my.workfront.com
WORKFRONT_API_KEY=your-api-key
WORKFRONT_USER_ID=admin-user-id

# Integration settings
WF_PROJECT_TEMPLATE_ID=template-for-content-projects
WF_PORTFOLIO_ID=digital-content-portfolio
WF_PROGRAM_ID=website-content-program
```

### 2. API Client Setup

```javascript
const axios = require('axios');

class WorkfrontClient {
  constructor() {
    this.baseURL = `https://${process.env.WORKFRONT_DOMAIN}/attask/api/v15.0`;
    this.apiKey = process.env.WORKFRONT_API_KEY;
  }

  async request(method, endpoint, data = {}) {
    const response = await axios({
      method,
      url: `${this.baseURL}${endpoint}`,
      params: { apiKey: this.apiKey, ...data },
      headers: { 'Content-Type': 'application/json' }
    });
    return response.data.data;
  }

  // Projects
  async createProject(project) {
    return this.request('POST', '/proj', project);
  }

  async getProject(projectId) {
    return this.request('GET', `/proj/${projectId}`);
  }

  // Tasks
  async createTask(task) {
    return this.request('POST', '/task', task);
  }

  async updateTask(taskId, updates) {
    return this.request('PUT', `/task/${taskId}`, updates);
  }

  // Issues
  async createIssue(issue) {
    return this.request('POST', '/optask', issue);
  }
}

const workfront = new WorkfrontClient();
module.exports = workfront;
```

### 3. Event Subscription

```javascript
// Register for Workfront events
async function setupEventSubscriptions() {
  const subscriptions = [
    {
      eventType: 'CREATE',
      objCode: 'PROJ',
      url: 'https://your-app.com/workfront/webhooks'
    },
    {
      eventType: 'UPDATE',
      objCode: 'TASK',
      url: 'https://your-app.com/workfront/webhooks'
    },
    {
      eventType: 'UPDATE',
      objCode: 'OPTASK', // Issues
      url: 'https://your-app.com/workfront/webhooks'
    }
  ];

  for (const sub of subscriptions) {
    await workfront.request('POST', '/eventsub', sub);
  }
}
```

## Features

### Project-Based Content Creation

#### Create Content Project

When a content request comes in, automatically create a Workfront project:

```javascript
async function createContentProject(request) {
  const { title, description, dueDate, contentType, requestor } = request;

  // Create project from template
  const project = await workfront.createProject({
    name: `Content: ${title}`,
    description: description,
    templateID: process.env.WF_PROJECT_TEMPLATE_ID,
    portfolioID: process.env.WF_PORTFOLIO_ID,
    programID: process.env.WF_PROGRAM_ID,
    plannedCompletionDate: dueDate,
    ownerID: await getUserId(requestor),
    categoryID: getContentCategoryId(contentType),
    // Custom fields
    'DE:Content Type': contentType,
    'DE:AEM Path': `/content/mysite/pending/${slugify(title)}`,
    'DE:Status': 'Requested'
  });

  // Create standard tasks
  await createStandardTasks(project.ID, contentType);

  return project;
}

async function createStandardTasks(projectId, contentType) {
  const taskTemplates = {
    'landing-page': [
      { name: 'Creative Brief Review', duration: 2, predecessors: [] },
      { name: 'Copy Writing', duration: 5, predecessors: [1] },
      { name: 'Design', duration: 5, predecessors: [1] },
      { name: 'AEM Development', duration: 3, predecessors: [2, 3] },
      { name: 'Content Entry', duration: 2, predecessors: [4] },
      { name: 'Review & Approval', duration: 2, predecessors: [5] },
      { name: 'Publish', duration: 1, predecessors: [6] }
    ],
    'campaign': [
      // Different task sequence for campaigns
    ]
  };

  const tasks = taskTemplates[contentType] || taskTemplates['landing-page'];
  const createdTasks = [];

  for (const task of tasks) {
    const created = await workfront.createTask({
      projectID: projectId,
      name: task.name,
      durationUnit: 'D',
      duration: task.duration,
      // Map predecessor indices to task IDs
      predecessorExpression: task.predecessors
        .map(i => createdTasks[i - 1]?.ID)
        .filter(Boolean)
        .join(',')
    });
    createdTasks.push(created);
  }
}
```

### Task-Triggered Agent Actions

#### Webhook Handler

```javascript
app.post('/workfront/webhooks', async (req, res) => {
  const { eventType, objCode, newState, oldState } = req.body;

  // Task status changes
  if (objCode === 'TASK' && eventType === 'UPDATE') {
    const statusChanged = newState.status !== oldState?.status;

    if (statusChanged) {
      await handleTaskStatusChange(newState, oldState);
    }
  }

  res.status(200).send('OK');
});

async function handleTaskStatusChange(task, oldState) {
  const { name, status, projectID } = task;

  // Get project context
  const project = await workfront.getProject(projectID);
  const aemPath = project['DE:AEM Path'];

  switch (name) {
    case 'Content Entry':
      if (status === 'CPL') { // Complete
        // Trigger content validation
        await executeAgent('governance', `
          Validate content at ${aemPath}:
          - Check all required fields
          - Validate images have alt text
          - Run accessibility scan
          Report results back to Workfront task
        `);
      }
      break;

    case 'Review & Approval':
      if (status === 'INP') { // In Progress
        // Create preview and notify
        await executeAgent('production', `
          Generate preview for ${aemPath}
          and send preview link to project stakeholders
        `);
      }
      break;

    case 'Publish':
      if (status === 'CPL') { // Complete
        // Auto-publish approved content
        await executeAgent('production', `
          Publish ${aemPath} to production
          and notify project team
        `);

        // Update Workfront with live URL
        await workfront.updateTask(task.ID, {
          'DE:Live URL': `https://www.mysite.com${aemPath.replace('/content/mysite', '')}`
        });
      }
      break;
  }
}
```

### Asset Delivery Integration

#### DAM to Workfront Sync

```javascript
// When assets are approved in DAM, notify Workfront
async function syncApprovedAsset(asset) {
  const { path, metadata } = asset;

  // Find related Workfront project
  const projectId = metadata['workfront-project-id'];
  if (!projectId) return;

  // Update project with asset link
  const assetUrl = `${process.env.AEM_PUBLISH_URL}${path}`;

  await workfront.request('POST', `/proj/${projectId}/document`, {
    name: metadata['dc:title'] || path.split('/').pop(),
    downloadURL: assetUrl,
    docObjCode: 'PROJ',
    objID: projectId
  });

  // Update related task
  const tasks = await workfront.request('GET', '/task', {
    projectID: projectId,
    name: 'Asset Delivery',
    name_Mod: 'contains'
  });

  if (tasks.length > 0) {
    await workfront.updateTask(tasks[0].ID, {
      status: 'CPL',
      'DE:Asset URL': assetUrl
    });
  }
}
```

### Issue-to-Content Requests

#### Convert Issues to Agent Tasks

```javascript
// Handle content request issues
async function handleContentIssue(issue) {
  const { name, description, projectID, customFields } = issue;

  const contentType = customFields['DE:Content Type'];
  const urgency = customFields['DE:Urgency'];

  // Determine if agent can auto-handle
  const autoHandleTypes = ['text-update', 'image-swap', 'seo-update'];

  if (autoHandleTypes.includes(contentType)) {
    // Execute directly with agent
    const result = await executeAgent('production', `
      ${description}

      Context:
      - Workfront Issue: ${issue.ID}
      - Requested by: ${issue.ownerID}
      - Urgency: ${urgency}

      After completion:
      - Update issue status to Resolved
      - Add completion note
    `);

    // Update Workfront issue
    await workfront.request('PUT', `/optask/${issue.ID}`, {
      status: 'CLO', // Closed
      resolvingObjCode: 'NOTE',
      'DE:Resolution': result.summary,
      'DE:Completed By': 'AI Agent'
    });
  } else {
    // Convert to project for manual handling
    await createContentProject({
      title: name,
      description,
      contentType,
      priority: urgency
    });

    await workfront.request('PUT', `/optask/${issue.ID}`, {
      status: 'CVT', // Converted
      'DE:Converted To': 'Project'
    });
  }
}
```

### Reporting & Analytics

#### Content Velocity Report

```javascript
async function generateVelocityReport(dateRange) {
  // Get completed content projects
  const projects = await workfront.request('GET', '/proj', {
    'DE:Content Type_Mod': 'isnotnull',
    actualCompletionDate: dateRange.start,
    actualCompletionDate_Mod: 'between',
    actualCompletionDate_Range: dateRange.end
  });

  const report = {
    period: dateRange,
    totalProjects: projects.length,
    byType: {},
    averageDuration: 0,
    agentAssisted: 0
  };

  for (const project of projects) {
    const type = project['DE:Content Type'];
    report.byType[type] = (report.byType[type] || 0) + 1;

    if (project['DE:Agent Assisted']) {
      report.agentAssisted++;
    }
  }

  // Calculate average duration
  const durations = projects.map(p =>
    new Date(p.actualCompletionDate) - new Date(p.actualStartDate)
  );
  report.averageDuration = durations.reduce((a, b) => a + b, 0) / durations.length;

  return report;
}
```

## Workflow Mappings

### Workfront Status → AEM Workflow

```javascript
const statusMapping = {
  // Workfront Status → AEM Workflow State
  'NEW': 'draft',
  'INP': 'in-progress',
  'AWA': 'pending-approval',
  'APR': 'approved',
  'REJ': 'rejected',
  'CPL': 'complete',
  'ONH': 'on-hold'
};

async function syncWorkflowStatus(workfrontTask, direction = 'to-aem') {
  if (direction === 'to-aem') {
    const aemPath = workfrontTask['DE:AEM Path'];
    const aemStatus = statusMapping[workfrontTask.status];

    await executeAgent('production', `
      Update workflow status for ${aemPath} to ${aemStatus}
    `);
  } else {
    // AEM → Workfront sync
    const workfrontStatus = Object.entries(statusMapping)
      .find(([wf, aem]) => aem === aemStatus)?.[0];

    await workfront.updateTask(workfrontTask.ID, {
      status: workfrontStatus
    });
  }
}
```

### Custom Data Fields

```yaml
Workfront Custom Fields:
  Project:
    - DE:Content Type (dropdown)
    - DE:AEM Path (text)
    - DE:Live URL (url)
    - DE:Agent Assisted (checkbox)
    - DE:Content Status (dropdown)

  Task:
    - DE:AEM Component (text)
    - DE:Asset URLs (textarea)
    - DE:Validation Status (dropdown)

  Issue:
    - DE:Urgency (dropdown)
    - DE:Target Page (text)
    - DE:Requested Change (textarea)
```

## Security

### API Key Rotation

```javascript
// Store keys in secure vault
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');

async function getWorkfrontApiKey() {
  const client = new SecretManagerServiceClient();
  const [version] = await client.accessSecretVersion({
    name: 'projects/my-project/secrets/workfront-api-key/versions/latest'
  });
  return version.payload.data.toString();
}
```

### User Permission Mapping

```javascript
async function checkWorkfrontPermission(userId, action) {
  const user = await workfront.request('GET', `/user/${userId}`);

  const actionPermissions = {
    'create-project': ['ADMIN', 'PROJECT_MANAGER'],
    'approve-content': ['ADMIN', 'REVIEWER', 'STAKEHOLDER'],
    'publish': ['ADMIN', 'PUBLISHER']
  };

  return actionPermissions[action]?.includes(user.accessLevelID);
}
```

## Best Practices

1. **Use Templates** - Create project templates for common content types
2. **Automate Handoffs** - Use task completion to trigger next steps
3. **Track Agent Work** - Mark agent-assisted tasks for reporting
4. **Sync Bidirectionally** - Keep Workfront and AEM in sync
5. **Handle Failures** - Gracefully handle API failures with retries
