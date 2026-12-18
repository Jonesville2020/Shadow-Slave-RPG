import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { nightmares, dreamStarts } from '../src/journeys.js';

const stats = new Set(['Strength', 'Agility', 'Endurance', 'Perception', 'Intellect', 'Will', 'Social', 'Looks']);
const trialTags = new Set(['rescue', 'study', 'force', 'stealth']);
const questTags = new Set(['rescue', 'supplies', 'scout']);
const monsters = new Set(['glass-stalker', 'reed-wolf', 'ash-scarab', 'tide-leech', 'bone-kite', 'frost-mite']);
const keys = (value, expected) => assert.deepEqual(Object.keys(value).sort(), [...expected].sort());
const unique = (values, message) => assert.equal(new Set(values).size, values.length, message);
const text = (value) => assert.ok(typeof value === 'string' && value.trim().length > 0);
const id = (value) => assert.match(value, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const check = (item, min, max, tags) => {
  assert.ok(stats.has(item.stat), `invalid stat: ${item.stat}`);
  assert.ok(Number.isInteger(item.target) && item.target >= min && item.target <= max);
  assert.ok(tags.has(item.tag), `invalid tag: ${item.tag}`);
};

test('nightmares contain individually authored, closed scenes and endings', () => {
  assert.equal(nightmares.length, 12);
  unique(nightmares.map(n => n.id), 'nightmare ids');
  unique(nightmares.map(n => n.title), 'nightmare titles');
  const allEndings = [];
  for (const n of nightmares) {
    keys(n, ['id', 'title', 'opening', 'objective', 'stages', 'endings']);
    id(n.id); text(n.title); text(n.opening); text(n.objective);
    assert.equal(n.stages.length, 3, n.id);
    unique(n.stages.map(s => s.title), `${n.id} scene titles`);
    for (const s of n.stages) {
      keys(s, ['title', 'text', 'choices']);
      text(s.title); text(s.text);
      assert.ok(s.choices.length >= 4 && s.choices.length <= 6, n.id);
      unique(s.choices.map(c => c.id), `${n.id}/${s.title} choice ids`);
      unique(s.choices.map(c => c.label), `${n.id}/${s.title} choice labels`);
      for (const c of s.choices) {
        keys(c, ['id', 'label', 'stat', 'target', 'success', 'failure', 'tag']);
        id(c.id); text(c.label); text(c.success); text(c.failure);
        assert.notEqual(c.success, c.failure);
        check(c, 8, 13, trialTags);
      }
    }
    assert.equal(n.endings.length, 12, n.id);
    unique(n.endings.map(e => e.id), `${n.id} ending ids`);
    unique(n.endings.map(e => e.title), `${n.id} ending titles`);
    unique(n.endings.map(e => e.label), `${n.id} ending labels`);
    for (const e of n.endings) {
      keys(e, ['id', 'title', 'label', 'text', 'stat', 'target', 'tag', 'required']);
      id(e.id); text(e.title); text(e.label); text(e.text);
      check(e, 8, 15, trialTags);
      assert.ok(Number.isInteger(e.required) && e.required >= 0 && e.required <= 2);
      // A stage contributes at most one success, even if it offers the same tag twice.
      assert.ok(n.stages.filter(s => s.choices.some(c => c.tag === e.tag)).length >= e.required,
        `${n.id}/${e.id} cannot accumulate ${e.required} ${e.tag} successes`);
      allEndings.push(e.text);
    }
    assert.ok(n.endings.filter(e => e.required === 0).length >= 3, n.id);
  }
  assert.equal(allEndings.length, 144);
  unique(allEndings, 'ending narratives must be distinct across trials');
});

test('every combination of scene choices and success or failure leaves ending options', () => {
  for (const n of nightmares) {
    let paths = [{}];
    for (const s of n.stages) {
      paths = paths.flatMap(counts => s.choices.flatMap(c => [
        counts,
        { ...counts, [c.tag]: (counts[c.tag] || 0) + 1 }
      ]));
    }
    for (const counts of paths) {
      const available = n.endings.filter(e => (counts[e.tag] || 0) >= e.required);
      assert.ok(available.length >= 3, `${n.id} deadlocks with ${JSON.stringify(counts)}`);
    }
  }
});

test('regions have unique valid monsters, quests and navigable landmarks', () => {
  assert.equal(dreamStarts.length, 6);
  unique(dreamStarts.map(r => r.id), 'region ids');
  unique(dreamStarts.map(r => r.title), 'region titles');
  unique(dreamStarts.map(r => r.quest.id), 'quest ids');
  assert.deepEqual(new Set(dreamStarts.map(r => r.monsterId)), monsters);
  for (const r of dreamStarts) {
    keys(r, ['id', 'title', 'arrival', 'settlement', 'route', 'landmark', 'monsterId', 'monsterName', 'monsterText', 'quest', 'gateText']);
    id(r.id); id(r.monsterId);
    for (const field of ['title', 'arrival', 'settlement', 'route', 'landmark', 'monsterName', 'monsterText', 'gateText']) text(r[field]);
    keys(r.quest, ['id', 'title', 'brief', 'stat', 'target', 'success', 'failure', 'tag']);
    id(r.quest.id);
    for (const field of ['title', 'brief', 'success', 'failure']) text(r.quest[field]);
    assert.notEqual(r.quest.success, r.quest.failure);
    check(r.quest, 8, 15, questTags);
  }
  assert.deepEqual(new Set(dreamStarts.map(r => r.quest.tag)), questTags);
});

test('journey source is ASCII only', async () => {
  const source = await readFile(new URL('../src/journeys.js', import.meta.url), 'utf8');
  assert.match(source, /^[\x00-\x7f]*$/);
});
