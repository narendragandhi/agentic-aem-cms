const baseUrl = process.env.PLAYGROUND_BASE_URL || 'http://localhost:3000';

async function check(path, options) {
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON from ${path}: ${text.slice(0, 200)}`);
  }
  return { res, json };
}

async function main() {
  const { json: aem } = await check('/api/aem/health');
  const { json: ollama } = await check('/api/ollama/health');

  const { res, json } = await check('/api/playground/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: 'Find all pages modified in the last 7 days',
      agent: 'discovery',
      mode: 'sandbox',
    }),
  });

  if (!res.ok || !json.success) {
    throw new Error(`Playground run failed: ${res.status} ${JSON.stringify(json)}`);
  }

  console.log('AEM health:', aem.connected ? 'connected' : 'not connected');
  console.log('Ollama health:', ollama.connected ? 'connected' : 'not connected');
  console.log('Playground run:', json.data?.length || 0, 'items');
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
