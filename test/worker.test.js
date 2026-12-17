import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/src/index.js';
import { createRandomCharacter, startWorld } from '../src/engine.js';
import { interpretAction, onlineEndpoint } from '../src/ai.js';

const origin = 'https://jonesville2020.github.io';
const limiter = { limit: async () => ({ success: true }) };
const env = { OPENAI_API_KEY: 'test-key', IP_LIMIT: limiter, GLOBAL_LIMIT: limiter };
const request = body => new Request('https://game.example/action', {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '127.0.0.1' },
  body: JSON.stringify(body)
});
const data = { action: 'Look for a weapon', context: { choices: [{}, {}, {}, {}] } };

test('worker forwards bounded requests to OpenAI and returns a proposal', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/chat/completions');
    assert.equal(options.headers.Authorization, 'Bearer test-key');
    assert.equal(JSON.parse(options.body).model, 'gpt-4o-mini');
    return Response.json({ choices: [{ message: { content: '{"choice":1,"explanation":"Search for a weapon."}' } }] });
  };
  try {
    const response = await worker.fetch(request(data), env);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).choice, 1);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  } finally { globalThis.fetch = original; }
});

test('worker rejects bad input, origins, missing config, and rate-limited requests', async () => {
  assert.equal((await worker.fetch(request({ action: '', context: {} }), env)).status, 400);
  assert.equal((await worker.fetch(new Request('https://game.example/action', { method: 'POST', headers: { Origin: 'https://other.example' } }), env)).status, 403);
  assert.equal((await worker.fetch(request(data), {})).status, 503);
  assert.equal((await worker.fetch(request(data), { ...env, IP_LIMIT: { limit: async () => ({ success: false }) } })).status, 429);
  assert.equal((await worker.fetch(request({ ...data, action: 'a'.repeat(13000) }), env)).status, 413);
});

test('online client sends scene to Worker, validates result, and rejects unsafe endpoint', async () => {
  const w = startWorld('nightmare', 0, createRandomCharacter());
  const mock = async (url, options) => {
    assert.equal(url, 'https://fortress.example.workers.dev/action');
    assert.equal(JSON.parse(options.body).context.character.fate, undefined);
    return Response.json({ choice: 1, explanation: 'A matching action.' });
  };
  assert.equal((await interpretAction(w, 'Find a weapon', { provider: 'online', url: 'https://fortress.example.workers.dev' }, mock)).choice, 1);
  assert.throws(() => onlineEndpoint('https://example.com'), /workers.dev/);
  await assert.rejects(interpretAction(w, 'Find a weapon', { provider: 'online', url: 'https://fortress.example.workers.dev' }, async () => Response.json({ error: 'Over limit' }, { status: 429 })), /Over limit/);
});
