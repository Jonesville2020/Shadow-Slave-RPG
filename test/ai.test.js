import test from 'node:test';
import assert from 'node:assert/strict';
import { createRandomCharacter, startWorld, choose, sceneDescription } from '../src/engine.js';
import { actionContext, interpretAction, localEndpoint } from '../src/ai.js';

const constant = value => () => value;
const world = () => {
  const w = startWorld('nightmare', 0, createRandomCharacter(constant(.2)));
  delete w.storyScene;
  return w;
};

test('random characters contain an identity and their generated stats use the shared pool', () => {
  const c = createRandomCharacter(constant(.2));
  assert.ok(c.name && c.personality && c.background && c.family);
  assert.equal(Object.values(c.attributes).reduce((a, b) => a + b, 0), c.points);
  assert.notEqual(createRandomCharacter(constant(.8)).name, c.name);
});

test('character gender is selected and personalities offer varied random outcomes', () => {
  const male = createRandomCharacter(constant(.2), 'male');
  const female = createRandomCharacter(constant(.2), 'female');
  assert.equal(male.gender, 'male');
  assert.equal(female.gender, 'female');
  assert.notEqual(male.name, female.name);
  assert.equal(JSON.parse(JSON.stringify(female)).gender, 'female');
  const personalities = new Set(Array.from({ length: 40 }, (_, i) => createRandomCharacter(constant((i + .5) / 40), 'female').personality));
  assert.equal(personalities.size, 40);
  assert.throws(() => createRandomCharacter(constant(.2), 'invalid'), /Choose male or female/);
});

test('scene context follows the outcome of sneaking past the creature', () => {
  const w = world();
  w.scene = 3;
  assert.match(sceneDescription(w), /guard.*Mara.*kills her/i);
  choose(w, 3, constant(.99));
  assert.match(sceneDescription(w), /creature in the courtyard.*Mara’s body/i);
  assert.doesNotMatch(sceneDescription(w), /creature lies where you defeated/);
});

test('AI sees only observed information and returns a proposal without changing state', async () => {
  const w = world();
  const before = JSON.stringify(w);
  const context = actionContext(w);
  assert.equal(context.character.fate, undefined);
  assert.equal(context.enemy, undefined);
  const mock = async (url, options) => {
    assert.equal(url, 'http://127.0.0.1:11434/api/chat');
    assert.match(options.body, /Search for a weapon/);
    return { ok: true, json: async () => ({ message: { content: JSON.stringify({ choice: 1, explanation: 'This matches searching for a weapon.' }) } }) };
  };
  const proposal = await interpretAction(w, 'Look for a weapon', { url: 'http://127.0.0.1:11434', model: 'test' }, mock);
  assert.equal(proposal.choice, 1);
  assert.equal(JSON.stringify(w), before);
});

test('AI rejects invalid proposals and remote endpoints', async () => {
  const w = world();
  assert.throws(() => localEndpoint('https://example.com'), /local Ollama/);
  assert.throws(() => localEndpoint('http://127.0.0.1.evil.example:11434'), /local Ollama/);
  const mock = async () => ({ ok: true, json: async () => ({ message: { content: '{"choice":9,"explanation":"ok"}' } }) });
  await assert.rejects(interpretAction(w, 'Fly away', { url: 'http://localhost:11434', model: 'test' }, mock), /invalid choice/);
});

test('AI errors remain explicit and a rejected idea does not change the world', async () => {
  const w = world();
  const before = JSON.stringify(w);
  const reject = async () => ({ ok: true, json: async () => ({ message: { content: '{"choice":null,"explanation":"No supported action matches."}' } }) });
  assert.equal((await interpretAction(w, 'Fly away', { url: 'http://localhost:11434', model: 'test' }, reject)).choice, null);
  assert.equal(JSON.stringify(w), before);
  await assert.rejects(interpretAction(w, 'Look', { url: 'http://localhost:11434', model: 'test' }, async () => { throw new Error('offline'); }), /Cannot reach local Ollama/);
});
