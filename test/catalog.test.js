import test from 'node:test';
import assert from 'node:assert/strict';
import { aspects, spellAttributes } from '../src/catalog.js';

const stats = new Set(['Strength', 'Agility', 'Endurance', 'Perception', 'Intellect', 'Will', 'Social', 'Looks']);
const categories = new Set(['melee', 'utility', 'healing', 'sabotage', 'ranged', 'elemental', 'buff']);
const ranks = new Set(['Dormant', 'Awakened', 'Ascended', 'Transcendent', 'Supreme', 'Sacred', 'Divine']);
const kinds = new Set(['strike', 'heal', 'ward', 'scout', 'sabotage', 'buff']);
const sources = {
  quest: ['rescue', 'supplies', 'scout'],
  monster: ['glass-stalker', 'reed-wolf', 'ash-scarab', 'tide-leech', 'bone-kite', 'frost-mite']
};

function unique(values, label) {
  assert.equal(new Set(values.map(value => value.toLowerCase())).size, values.length, `${label} must be unique`);
}

function validId(id) {
  return typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
}

test('aspects have distinct identities, manifestations and mechanically meaningful flaws', () => {
  assert.ok(aspects.length >= 100);
  for (const [label, values] of Object.entries({
    ids: aspects.map(a => a.id),
    names: aspects.map(a => a.name),
    details: aspects.map(a => a.detail),
    'flaw names': aspects.map(a => a.flaw.name),
    'flaw details': aspects.map(a => a.flaw.detail)
  })) unique(values, label);

  assert.deepEqual(new Set(aspects.map(a => a.category)), categories);
  assert.deepEqual(new Set(aspects.map(a => a.rank)), ranks);
  assert.ok(aspects.filter(a => a.rank === 'Divine').length <= 5);
  assert.deepEqual(new Set(aspects.map(a => a.effect.kind)), kinds);

  for (const aspect of aspects) {
    const { name, id, detail, flaw, effect } = aspect;
    assert.ok(validId(id), name);
    assert.ok(categories.has(aspect.category), name);
    assert.ok(ranks.has(aspect.rank), name);
    assert.ok(kinds.has(effect.kind), name);
    assert.ok(stats.has(effect.stat), name);
    assert.ok(Number.isInteger(effect.amount) && effect.amount >= 1 && effect.amount <= 6, name);
    assert.ok(stats.has(flaw.stat), name);
    assert.ok(Number.isInteger(flaw.penalty) && flaw.penalty >= 1 && flaw.penalty <= 3, name);
    assert.ok(flaw.detail.includes(`-${flaw.penalty} to ${flaw.stat} checks`), name);
    assert.match(detail, /Sleeper manifestation:/, name);
    assert.match(detail, /2 stamina and no essence/, name);
    if (effect.kind === 'strike') {
      assert.ok(detail.includes(`${effect.amount} damage`), name);
      assert.match(detail, /current encounter/, name);
    } else if (effect.kind === 'heal') {
      assert.ok(detail.includes(`${effect.amount} of your own health`), name);
    }
    if (effect.kind !== 'heal') {
      assert.ok(detail.includes(`+${effect.amount} to your next ${effect.stat} check`), name);
      assert.match(detail, /do not stack/, name);
    }
  }
});

test('spell attributes have distinct identities, check bonuses and eligible award sources', () => {
  assert.ok(spellAttributes.length >= 200);
  for (const key of ['id', 'name', 'detail']) unique(spellAttributes.map(a => a[key]), `attribute ${key}`);
  for (const attribute of spellAttributes) {
    const { id, name, detail, stat, bonus, source } = attribute;
    assert.ok(validId(id), name);
    assert.ok(stats.has(stat), name);
    assert.ok(bonus === 1 || bonus === 2, name);
    assert.ok(detail.includes(`Persistent +${bonus} to ${stat} checks`), name);
    assert.ok(Object.hasOwn(sources, source.type), name);
    assert.ok(sources[source.type].includes(source.target), name);
  }

  for (const [type, targets] of Object.entries(sources)) {
    for (const target of targets) {
      const eligible = spellAttributes.filter(a => a.source.type === type && a.source.target === target);
      assert.ok(eligible.length >= 2, `${type}:${target} needs multiple eligible awards`);
      const owned = new Set([eligible[0].id]);
      assert.ok(eligible.some(a => !owned.has(a.id)), `${type}:${target} needs an unowned alternative`);
    }
  }
});
