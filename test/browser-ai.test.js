import test from 'node:test';
import assert from 'node:assert/strict';
import { createRandomCharacter, startWorld } from '../src/engine.js';
import { interpretAction } from '../src/ai.js';

test('on-device AI requires a compatible browser', async () => {
  const world = startWorld('nightmare', 0, createRandomCharacter());
  await assert.rejects(interpretAction(world, 'Search for a weapon', { provider: 'browser' }), /WebGPU or web workers/);
});

test('on-device AI reports progress, validates its proposal, and does not change the world', async () => {
  const oldNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const oldWorker = globalThis.Worker;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
    gpu: { requestAdapter: async () => ({ features: new Set(['shader-f16']) }) }
  } });
  class FakeWorker extends EventTarget {
    postMessage({ id, context, action }) {
      assert.equal(context.character.fate, undefined);
      assert.equal(action, 'Search for a weapon');
      queueMicrotask(() => {
        this.dispatchEvent(new MessageEvent('message', { data: { id, type: 'progress', progress: 0.5 } }));
        this.dispatchEvent(new MessageEvent('message', { data: { id, type: 'result', text: '{"choice":1,"explanation":"Search for a weapon."}' } }));
      });
    }
    terminate() {}
  }
  globalThis.Worker = FakeWorker;
  try {
    const world = startWorld('nightmare', 0, createRandomCharacter());
    const before = JSON.stringify(world);
    const progress = [];
    const result = await interpretAction(world, 'Search for a weapon', { provider: 'browser', onProgress: value => progress.push(value) });
    assert.deepEqual(progress, [0.5]);
    assert.equal(result.choice, 1);
    assert.equal(JSON.stringify(world), before);
  } finally {
    if (oldNavigator) Object.defineProperty(globalThis, 'navigator', oldNavigator);
    else delete globalThis.navigator;
    globalThis.Worker = oldWorker;
  }
});
