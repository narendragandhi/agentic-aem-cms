# Asset Event Webhook Recipes

Recipes for handling DAM asset lifecycle events.

## Asset Event Payload

```json
{
  "id": "evt_asset_456",
  "type": "asset.processed",
  "timestamp": "2024-03-15T10:30:00Z",
  "payload": {
    "path": "/content/dam/mysite/images/hero-banner.jpg",
    "mimeType": "image/jpeg",
    "size": 2458624,
    "dimensions": {
      "width": 1920,
      "height": 1080
    },
    "renditions": [
      "cq5dam.thumbnail.140.100.png",
      "cq5dam.thumbnail.319.319.png",
      "cq5dam.web.1280.1280.jpeg"
    ],
    "metadata": {
      "dc:title": "Summer Campaign Hero",
      "dc:description": "Hero banner for summer 2024",
      "dam:extracted": true
    },
    "user": "uploader@company.com"
  }
}
```

---

## Recipe 1: Auto-Distribute to CDN

Push processed assets to global CDN.

### Webhook Configuration

```json
{
  "name": "cdn-distribution",
  "url": "https://your-app.com/webhooks/cdn-push",
  "events": ["asset.processed"],
  "filters": {
    "path": { "startsWith": "/content/dam/mysite/public" },
    "mimeType": { "startsWith": "image/" }
  }
}
```

### Handler (AWS CloudFront + S3)

```javascript
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const axios = require('axios');

const s3 = new S3Client({ region: 'us-east-1' });

app.post('/webhooks/cdn-push', async (req, res) => {
  const { payload } = req.body;

  // Fetch asset from AEM
  const assetUrl = `${process.env.AEM_PUBLISH_URL}${payload.path}`;
  const response = await axios.get(assetUrl, {
    responseType: 'arraybuffer',
    headers: { 'Authorization': `Bearer ${process.env.AEM_TOKEN}` }
  });

  // Upload to S3
  const s3Key = payload.path.replace('/content/dam/mysite/', '');
  await s3.send(new PutObjectCommand({
    Bucket: process.env.CDN_BUCKET,
    Key: s3Key,
    Body: response.data,
    ContentType: payload.mimeType,
    CacheControl: 'public, max-age=31536000',
    Metadata: {
      'aem-path': payload.path,
      'original-size': payload.size.toString()
    }
  }));

  // Also upload web rendition
  const webRendition = payload.renditions.find(r => r.includes('web'));
  if (webRendition) {
    const renditionUrl = `${assetUrl}/_jcr_content/renditions/${webRendition}`;
    const renditionResp = await axios.get(renditionUrl, {
      responseType: 'arraybuffer',
      headers: { 'Authorization': `Bearer ${process.env.AEM_TOKEN}` }
    });

    await s3.send(new PutObjectCommand({
      Bucket: process.env.CDN_BUCKET,
      Key: `optimized/${s3Key}`,
      Body: renditionResp.data,
      ContentType: payload.mimeType,
      CacheControl: 'public, max-age=31536000'
    }));
  }

  res.status(200).send('OK');
});
```

---

## Recipe 2: AI Tagging with External Service

Enhance assets with AI-generated tags.

### Handler (Google Vision)

```javascript
const vision = require('@google-cloud/vision');
const axios = require('axios');

const visionClient = new vision.ImageAnnotatorClient();

app.post('/webhooks/ai-tagging', async (req, res) => {
  const { type, payload } = req.body;

  if (type !== 'asset.uploaded') {
    return res.status(200).send('Skipped');
  }

  // Only process images
  if (!payload.mimeType.startsWith('image/')) {
    return res.status(200).send('Not an image');
  }

  // Fetch image
  const imageUrl = `${process.env.AEM_PUBLISH_URL}${payload.path}`;
  const imageResponse = await axios.get(imageUrl, {
    responseType: 'arraybuffer',
    headers: { 'Authorization': `Bearer ${process.env.AEM_TOKEN}` }
  });

  // Analyze with Vision API
  const [result] = await visionClient.annotateImage({
    image: { content: Buffer.from(imageResponse.data).toString('base64') },
    features: [
      { type: 'LABEL_DETECTION', maxResults: 10 },
      { type: 'OBJECT_LOCALIZATION', maxResults: 5 },
      { type: 'TEXT_DETECTION' },
      { type: 'SAFE_SEARCH_DETECTION' }
    ]
  });

  // Extract tags
  const tags = [
    ...result.labelAnnotations.map(l => l.description),
    ...result.localizedObjectAnnotations.map(o => o.name)
  ];

  // Update AEM metadata
  await axios.post(
    `${process.env.AEM_AUTHOR_URL}${payload.path}/jcr:content/metadata`,
    {
      'cq:tags': tags.map(t => `auto-tags:${t.toLowerCase().replace(/\s+/g, '-')}`),
      'dam:aiAnalyzed': true,
      'dam:aiTags': tags.join(', '),
      'dam:safeSearch': result.safeSearchAnnotation
    },
    {
      headers: {
        'Authorization': `Bearer ${process.env.AEM_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );

  res.status(200).send('OK');
});
```

---

## Recipe 3: Video Transcription

Automatically transcribe uploaded videos.

### Handler (AWS Transcribe)

```javascript
const {
  TranscribeClient,
  StartTranscriptionJobCommand
} = require('@aws-sdk/client-transcribe');

const transcribe = new TranscribeClient({ region: 'us-east-1' });

app.post('/webhooks/video-transcribe', async (req, res) => {
  const { payload } = req.body;

  // Only process videos
  if (!payload.mimeType.startsWith('video/')) {
    return res.status(200).send('Not a video');
  }

  const jobName = `aem-${payload.path.replace(/\//g, '-')}-${Date.now()}`;
  const mediaUri = `${process.env.AEM_PUBLISH_URL}${payload.path}`;

  await transcribe.send(new StartTranscriptionJobCommand({
    TranscriptionJobName: jobName,
    LanguageCode: 'en-US',
    MediaFormat: payload.mimeType.split('/')[1],
    Media: { MediaFileUri: mediaUri },
    OutputBucketName: process.env.TRANSCRIPTION_BUCKET,
    Settings: {
      ShowSpeakerLabels: true,
      MaxSpeakerLabels: 5
    },
    Tags: [
      { Key: 'aem-path', Value: payload.path }
    ]
  }));

  console.log(`Started transcription job: ${jobName}`);
  res.status(200).send('OK');
});
```

---

## Recipe 4: Image Optimization Pipeline

Optimize images for web delivery.

### Handler (Sharp + ImageKit)

```javascript
const sharp = require('sharp');
const ImageKit = require('imagekit');
const axios = require('axios');

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL
});

app.post('/webhooks/image-optimize', async (req, res) => {
  const { payload } = req.body;

  if (!payload.mimeType.startsWith('image/')) {
    return res.status(200).send('Not an image');
  }

  // Fetch original
  const imageResponse = await axios.get(
    `${process.env.AEM_PUBLISH_URL}${payload.path}`,
    { responseType: 'arraybuffer' }
  );

  const imageBuffer = Buffer.from(imageResponse.data);

  // Generate optimized versions
  const variants = [
    { width: 320, suffix: 'mobile' },
    { width: 768, suffix: 'tablet' },
    { width: 1280, suffix: 'desktop' },
    { width: 1920, suffix: 'full' }
  ];

  for (const variant of variants) {
    const optimized = await sharp(imageBuffer)
      .resize(variant.width, null, { withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    const fileName = payload.path.split('/').pop().replace(/\.[^.]+$/, '');
    await imagekit.upload({
      file: optimized,
      fileName: `${fileName}-${variant.suffix}.webp`,
      folder: '/aem-optimized',
      tags: ['aem-sync', variant.suffix]
    });
  }

  res.status(200).send('OK');
});
```

---

## Recipe 5: Asset Expiry Notifications

Warn content team before assets expire.

### Webhook Configuration

```json
{
  "name": "expiry-notifications",
  "url": "https://your-app.com/webhooks/expiry-warn",
  "events": ["asset.expiring"],
  "filters": {
    "daysUntilExpiry": { "lte": 30 }
  }
}
```

### Handler

```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

app.post('/webhooks/expiry-warn', async (req, res) => {
  const { payload } = req.body;

  const daysUntil = payload.daysUntilExpiry;
  const urgency = daysUntil <= 7 ? '🔴 URGENT' : daysUntil <= 14 ? '🟡 WARNING' : '🟢 NOTICE';

  // Find content using this asset
  const usedIn = await findAssetUsage(payload.path);

  await transporter.sendMail({
    from: 'cms-notifications@company.com',
    to: 'content-team@company.com',
    subject: `${urgency} Asset Expiring in ${daysUntil} days: ${payload.metadata['dc:title']}`,
    html: `
      <h2>${urgency} Asset Expiring Soon</h2>
      <p><strong>Asset:</strong> ${payload.metadata['dc:title']}</p>
      <p><strong>Path:</strong> ${payload.path}</p>
      <p><strong>Expires:</strong> ${payload.expiryDate}</p>
      <p><strong>Days Remaining:</strong> ${daysUntil}</p>

      <h3>Used In:</h3>
      <ul>
        ${usedIn.map(page => `<li><a href="${page.url}">${page.title}</a></li>`).join('')}
      </ul>

      <p>
        <a href="${process.env.AEM_AUTHOR_URL}/assetdetails.html${payload.path}">
          View in AEM
        </a>
      </p>
    `
  });

  res.status(200).send('OK');
});
```

---

## Recipe 6: Sync to PIM/DAM

Synchronize assets with Product Information Management system.

### Handler

```javascript
const axios = require('axios');

app.post('/webhooks/pim-sync', async (req, res) => {
  const { type, payload } = req.body;

  // Only sync product assets
  if (!payload.path.includes('/products/')) {
    return res.status(200).send('Not a product asset');
  }

  const productSku = extractSku(payload.path);

  switch (type) {
    case 'asset.published':
      await axios.post(`${process.env.PIM_API_URL}/products/${productSku}/assets`, {
        assetUrl: `${process.env.CDN_URL}${payload.path}`,
        type: getAssetType(payload.mimeType),
        metadata: {
          title: payload.metadata['dc:title'],
          altText: payload.metadata['dc:description'],
          dimensions: payload.dimensions
        }
      }, {
        headers: { 'X-API-Key': process.env.PIM_API_KEY }
      });
      break;

    case 'asset.unpublished':
    case 'asset.deleted':
      await axios.delete(
        `${process.env.PIM_API_URL}/products/${productSku}/assets`,
        {
          data: { assetPath: payload.path },
          headers: { 'X-API-Key': process.env.PIM_API_KEY }
        }
      );
      break;
  }

  res.status(200).send('OK');
});

function extractSku(path) {
  const match = path.match(/\/products\/([A-Z0-9-]+)\//);
  return match ? match[1] : null;
}

function getAssetType(mimeType) {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType === 'application/pdf') return 'document';
  return 'other';
}
```
