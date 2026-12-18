import test from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, startWorld, chooseFortress, toggleFavorite, sceneDescription, criticalAction, attack, defend } from '../src/engine.js';
import { fortress, availableChoices, endings } from '../src/fortress.js';

const high = () => .99;
const low = () => 0;
const make = () => startWorld('sleeper', 1, createCharacter('Ari', 'Guard', 'Careful', () => .1), 'Dormant', low);
const pick = (world, id, roll = high) => assert.equal(chooseFortress(world, id, roll), true);

test('scene choices have unique IDs and a maximum of fifty', () => {
  for (const scene of Object.values(fortress)) {
    assert.ok(scene.options.length > 5 && scene.options.length <= 50);
    assert.equal(new Set(scene.options.map(option => option.id)).size, scene.options.length);
  }
});

test('different routes reach distinct endings and retain their consequences', () => {
  const drain = make();
  pick(drain, 'map'); pick(drain, 'cellar'); pick(drain, 'prisoner'); pick(drain, 'lever');
  assert.equal(drain.ending, 'drain');
  assert.equal(drain.character.rank, 'Dormant');
  const patrol = make();
  pick(patrol, 'woman'); pick(patrol, 'ilen'); pick(patrol, 'child'); pick(patrol, 'tower');
  pick(patrol, 'signal'); pick(patrol, 'sneak');
  assert.match(sceneDescription(patrol), /creature in the courtyard near Mara/);
  pick(patrol, 'signal');
  assert.equal(patrol.ending, 'patrol');
  assert.ok(patrol.flags.child);
  assert.notEqual(endings[drain.ending], endings[patrol.ending]);
});

test('gated choices require character traits or prior discoveries', () => {
  const w = make();
  w.character.traits = [];
  assert.ok(!availableChoices(w).some(option => option.id === 'shadow'));
  w.character.traits.push({ name: 'Night Sight', detail: 'Dark vision' });
  assert.ok(availableChoices(w).some(option => option.id === 'shadow'));
  assert.equal(chooseFortress(w, 'not-a-choice'), false);
  assert.equal(w.minutes, 0);
});

test('favorites are scoped to a scene and survive serialization', () => {
  const w = make();
  assert.equal(toggleFavorite(w, 'map'), true);
  assert.deepEqual(JSON.parse(JSON.stringify(w)).favorites.awakening, ['map']);
  pick(w, 'map');
  assert.equal(toggleFavorite(w, 'map'), false);
  assert.deepEqual(w.favorites.awakening, ['map']);
});

test('critical injury resumes in the next story scene after stabilization', () => {
  const w = make();
  pick(w, 'map'); w.character.health = 1; w.flags.bandage = true;
  pick(w, 'lift', low);
  assert.equal(w.phase, 'critical');
  assert.equal(w.storyScene, 'crossroads');
  criticalAction(w, 'bandage');
  assert.equal(w.phase, 'scene');
  assert.match(sceneDescription(w), /vaulted hall/);
});

test('an exhaustive single-build traversal reaches varied scenes and endings', () => {
  const root = make();
  root.character.traits = [{ name: 'Night Sight', detail: 'Dark vision' }];
  const scenes = new Set(), found = new Set();
  const cache = new Map();
  function walk(w) {
    if (w.phase === 'won') { found.add(w.ending); return 1; }
    if (w.phase === 'dead' || w.phase === 'critical') return 1;
    if (w.phase === 'combat') {
      while (w.phase === 'combat') {
        attack(w, 'body', high);
        if (w.pendingAttack) defend(w, 'none', low);
      }
      return walk(w);
    }
    const key = JSON.stringify([w.storyScene, w.character.health, Object.keys(w.flags).filter(key => w.flags[key]).sort()]);
    if (cache.has(key)) return cache.get(key);
    scenes.add(w.storyScene);
    let paths = 0;
    for (const option of availableChoices(w)) {
      for (const roll of [high, low]) {
        const next = structuredClone(w);
        assert.equal(chooseFortress(next, option.id, roll), true);
        paths += walk(next);
      }
    }
    cache.set(key, paths);
    return paths;
  }
  const count = walk(root);
  assert.ok(scenes.size >= 8);
  assert.ok(found.size >= 8);
  assert.ok(count > 1000);
});
