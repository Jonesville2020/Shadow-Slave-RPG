import test from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, movePoint, startWorld, choose, attack, defend, criticalAction, stats, scenes } from '../src/engine.js';

const constant = value => () => value;
function character() { return createCharacter('Ari', 'Guard', 'Careful', constant(.1)); }
function legacyWorld(...args) {
  const world = startWorld(...args);
  delete world.storyScene;
  return world;
}

test('generation and point adjustment preserve the total and limit transfers', () => {
  const c = character();
  assert.ok(c.points >= 7 && c.points <= 21);
  assert.equal(stats.reduce((sum, s) => sum + c.attributes[s], 0), c.points);
  assert.ok(c.traits.length >= 1 && c.traits.length <= 7);
  const from = stats.find(s => c.attributes[s] >= 4);
  const to = stats.find(s => s !== from);
  for (let i = 0; i < 4; i++) assert.equal(movePoint(c, from, to), true);
  assert.equal(movePoint(c, from, to), false);
  assert.equal(stats.reduce((sum, s) => sum + c.attributes[s], 0), c.points);
});

test('each scene offers four choices, and a successful path grants an aspect and flaw', () => {
  assert.equal(scenes.length, 5);
  assert.ok(scenes.every(scene => scene.options.length === 4));
  const w = legacyWorld('nightmare', 0, character());
  for (const index of [0, 0, 0, 1, 0]) choose(w, index, constant(.99));
  assert.equal(w.phase, 'won');
  assert.equal(w.character.rank, 'Dormant');
  assert.ok(w.character.aspect && w.character.flaw);
});

test('critical injuries give three turns and a dressing can stabilize', () => {
  const w = legacyWorld('nightmare', 0, character());
  w.scene = 1; w.character.health = 1;
  choose(w, 0, constant(0));
  assert.equal(w.phase, 'critical');
  assert.equal(w.critical, 3);
  w.flags.bandage = true;
  criticalAction(w, 'bandage');
  assert.equal(w.phase, 'scene');
  assert.equal(w.character.health, 3);
});

test('combat requires a reaction after an attack', () => {
  const w = legacyWorld('sleeper', 1, character());
  w.scene = 3;
  choose(w, 0);
  attack(w, 'body', constant(0));
  assert.equal(w.pendingAttack, true);
  defend(w, 'dodge', constant(.99));
  assert.equal(w.pendingAttack, false);
  assert.equal(w.character.stamina, w.character.maxStamina - 2);
});

test('stabilizing in combat does not remove the enemy', () => {
  const w = legacyWorld('nightmare', 0, character());
  w.scene = 3;
  choose(w, 0);
  w.flags.bandage = true;
  w.character.health = 1;
  attack(w, 'body', constant(0));
  defend(w, 'none', constant(.5));
  assert.equal(w.phase, 'critical');
  criticalAction(w, 'bandage');
  assert.equal(w.phase, 'combat');
  assert.ok(w.enemy.health > 0);
});

test('failed finale is fatal, not an automatic retry', () => {
  const w = legacyWorld('nightmare', 0, character());
  w.scene = 4;
  choose(w, 0, constant(0));
  assert.equal(w.phase, 'dead');
  assert.equal(w.deaths, 1);
});

test('selected trial rank changes check difficulty', () => {
  const w = legacyWorld('sleeper', 1, character(), 'Fallen');
  choose(w, 0, constant(.4));
  assert.match(w.log[1], /difficulty 13/);
});
