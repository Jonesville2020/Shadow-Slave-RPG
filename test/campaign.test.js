import test from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, startWorld } from '../src/engine.js';
import { beginCampaign, campaignAct, campaignChoices, campaignScene, trialFor } from '../src/campaign.js';
import { aspects, spellAttributes } from '../src/catalog.js';
import { nightmares, dreamStarts } from '../src/journeys.js';
import { modifier, earnAttribute, assignAspect } from '../src/progression.js';
import { campaignView } from '../src/campaign-view.js';

const high = () => .999;
const low = () => 0;
const make = () => beginCampaign(startWorld('sleeper', 1, createCharacter('Ari', 'Guard', 'careful', () => .2), 'Dormant', low), low);
function survive(world) {
  for (let i = 0; i < trialFor(world).stages.length; i++) campaignAct(world, campaignChoices(world)[0].id, high);
  campaignAct(world, campaignChoices(world)[0].id, high);
  assert.equal(world.campaign.stage, 'appraisal');
  campaignAct(world, 'wake', high);
}
function dream(world) {
  survive(world);
  campaignAct(world, 'solstice', low);
}

test('all twelve assigned Nightmares can end in success and continue into the world', () => {
  const found = new Set();
  for (let i = 0; i < nightmares.length; i++) {
    const world = make();
    beginCampaign(world, () => (i + .5) / nightmares.length);
    found.add(world.campaign.trialId);
    survive(world);
    assert.ok(world.character.aspect.effect);
    assert.ok(world.character.flaw);
    assert.equal(world.character.rank, 'Dormant');
    assert.match(campaignScene(world).title, /Haven/);
  }
  assert.equal(found.size, 12);
});

test('every one of the 144 ending scenarios is reachable with its prerequisite achievements', () => {
  for (const trial of nightmares) {
    for (const ending of trial.endings) {
      const world = make();
      world.campaign.trialId = trial.id;
      world.campaign.step = trial.stages.length;
      world.campaign.scores[ending.tag] = ending.required;
      assert.ok(campaignChoices(world).some(choice => choice.id === ending.id));
      campaignAct(world, ending.id, high);
      assert.equal(world.campaign.ending.id, ending.id);
      assert.equal(world.campaign.ending.text, ending.text);
    }
  }
});

test('quests grant matching unowned Attributes and all six regional monsters have earnable traits', () => {
  const world = make();
  survive(world);
  const before = new Set(world.character.traits.map(trait => trait.id));
  campaignAct(world, 'quest-rescue', high);
  const earned = world.character.traits.find(trait => !before.has(trait.id));
  assert.equal(earned.source.type, 'quest');
  assert.equal(earned.source.target, 'rescue');
  for (const region of dreamStarts) {
    const trait = earnAttribute(world.character, 'monster', region.monsterId, low);
    assert.ok(trait);
    assert.equal(trait.source.target, region.monsterId);
  }
});

test('all 200 Attributes can be earned by their configured quest or monster sources without duplicates', () => {
  const c = make().character;
  c.traits = [];
  const sources = [...new Map(spellAttributes.map(trait => [`${trait.source.type}/${trait.source.target}`, trait.source])).values()];
  for (const source of sources) {
    while (earnAttribute(c, source.type, source.target, low)) {}
  }
  assert.equal(c.traits.length, 200);
  assert.equal(new Set(c.traits.map(trait => trait.id)).size, 200);
});

test('winter solstice chooses one of six regions and gateway escape unlocks essence', () => {
  for (let i = 0; i < dreamStarts.length; i++) {
    const world = make();
    survive(world);
    campaignAct(world, 'solstice', () => (i + .5) / dreamStarts.length);
    assert.equal(world.campaign.region, dreamStarts[i].id);
    assert.equal(world.character.maxEssence, 0);
    campaignAct(world, 'gate-search', high);
    campaignAct(world, 'gate', high);
    assert.equal(world.character.rank, 'Awakened');
    assert.equal(world.campaign.stage, 'waking');
    assert.ok(world.character.essence > 0);
    campaignAct(world, 'enter-dream', high);
    assert.equal(world.campaign.region, dreamStarts[i].id);
  }
});

test('all catalog abilities execute their stated mechanical effect and cost stamina', () => {
  for (const aspect of aspects) {
    const world = make();
    survive(world);
    world.character.aspect = structuredClone(aspect);
    world.character.flaw = aspect.flaw.detail;
    world.character.health = 1;
    world.character.stamina = 10;
    campaignAct(world, 'ability', high);
    assert.equal(world.character.stamina, 8);
    if (aspect.effect.kind === 'heal') assert.equal(world.character.health, Math.min(world.character.maxHealth, 1 + aspect.effect.amount));
    else assert.deepEqual(world.campaign.prepared, { ...aspect.effect, kind: aspect.effect.kind, stat: aspect.effect.stat, amount: aspect.effect.amount });
  }
});

test('solstice interrupts unfinished work and partial rest without granting a completed activity', () => {
  for (const id of ['quest-rescue', 'train', 'rest']) {
    const world = make();
    survive(world);
    world.minutes = world.campaign.solsticeAt - 60;
    world.character.health = 1;
    const before = { credits: world.campaign.credits, traits: world.character.traits.length };
    campaignAct(world, id, high);
    assert.equal(world.minutes, world.campaign.solsticeAt);
    assert.equal(world.campaign.stage, 'dream');
    assert.equal(world.campaign.credits, before.credits);
    assert.equal(world.character.traits.length, before.traits);
    assert.equal(world.campaign.training, 0);
    assert.ok(world.character.health < world.character.maxHealth);
  }
});

test('prepared bonuses are consumed only on matching checks and strikes damage enemies', () => {
  const world = make();
  survive(world);
  const c = world.character;
  c.aspect = structuredClone(aspects.find(aspect => aspect.effect.kind === 'strike'));
  campaignAct(world, 'ability', high);
  const stat = c.aspect.effect.stat;
  const matchingQuest = { Will: 'quest-rescue', Intellect: 'quest-supplies', Perception: 'quest-scout' }[stat];
  if (matchingQuest) {
    campaignAct(world, matchingQuest, high);
    assert.equal(world.campaign.prepared, null);
  } else {
    campaignAct(world, 'quest-rescue', high);
    assert.ok(world.campaign.prepared);
  }
  world.campaign.prepared = { stat: 'Will', amount: 3, kind: 'buff' };
  campaignAct(world, 'quest-rescue', high);
  assert.equal(world.campaign.prepared, null);
  campaignAct(world, 'solstice', high);
  campaignAct(world, 'hunt', high);
  const health = world.enemy.health;
  campaignAct(world, 'ability', high);
  assert.equal(world.enemy.health, health - c.aspect.effect.amount);
  assert.equal(world.pendingAttack, true);
});

test('Flaws and earned Attributes affect checks rather than only the Runes text', () => {
  const world = make(), c = world.character;
  for (const aspect of aspects) {
    const stat = aspect.flaw.stat;
    c.aspect = null; c.traits = [];
    const before = modifier(c, stat);
    c.aspect = structuredClone(aspect);
    assert.equal(modifier(c, stat), before - aspect.flaw.penalty);
    const trait = spellAttributes.find(item => item.stat === stat);
    c.traits.push(trait);
    assert.equal(modifier(c, stat), before - aspect.flaw.penalty + trait.bonus);
  }
});

test('a later successor uses December 21 rather than drifting across leap years', () => {
  const world = make();
  world.minutes = (Date.UTC(2063, 11, 22) - Date.UTC(2060, 11, 18)) / 60000;
  beginCampaign(world, low);
  assert.equal(Date.UTC(2060, 11, 18) + world.campaign.solsticeAt * 60000, Date.UTC(2064, 11, 21));
});

test('Divine cores grow to seven without allowing an eighth or consuming saturated-core stock', () => {
  const world = make();
  dream(world);
  const c = world.character;
  c.aspect = structuredClone(aspects.find(aspect => aspect.rank === 'Divine'));
  world.campaign.cores = 300;
  while (c.soul.cores < 7 || c.soul.fragments < c.soul.capacity) campaignAct(world, 'absorb', high);
  assert.equal(c.soul.cores, 7);
  const stock = world.campaign.cores;
  assert.throws(() => campaignAct(world, 'absorb', high), /saturated/);
  assert.equal(world.campaign.cores, stock);
});

test('combat defeat grants Attribute, corpse can be harvested, and absorption is deliberate', () => {
  const world = make();
  dream(world);
  const before = world.character.traits.length;
  campaignAct(world, 'hunt', high);
  while (world.phase === 'campaign-combat') {
    if (world.pendingAttack) campaignAct(world, 'take-hit', low);
    else campaignAct(world, 'attack-head', high);
  }
  assert.equal(world.phase, 'campaign');
  assert.equal(world.character.traits.length, before + 1);
  assert.equal(world.campaign.cores, 0);
  campaignAct(world, 'harvest', high);
  assert.equal(world.campaign.cores, 1);
  assert.equal(world.character.soul.fragments, 0);
  campaignAct(world, 'absorb', high);
  assert.equal(world.character.soul.fragments, 10);
  assert.equal(world.campaign.cores, 0);
});

test('critical injury resumes combat, invalid actions do not advance time, and death is persistent', () => {
  const world = make();
  dream(world);
  campaignAct(world, 'hunt', high);
  world.character.health = 1; world.flags.bandage = true;
  campaignAct(world, 'attack-body', low);
  campaignAct(world, 'take-hit', high);
  assert.equal(world.phase, 'campaign-critical');
  campaignAct(world, 'stabilize', high);
  assert.equal(world.phase, 'campaign-combat');
  const before = world.minutes;
  assert.throws(() => campaignAct(world, 'not-an-action'), /not available/);
  assert.equal(world.minutes, before);
  world.character.health = 1;
  campaignAct(world, 'attack-body', low); campaignAct(world, 'take-hit', high);
  for (let i = 0; i < 3; i++) campaignAct(world, 'endure', low);
  assert.equal(world.phase, 'dead');
  assert.equal(JSON.parse(JSON.stringify(world)).phase, 'dead');
  assert.deepEqual(campaignChoices(world), []);
  assert.throws(() => campaignAct(world, 'rest'), /not available/);
  assert.match(campaignView(world, 0, false).html, /Create another character/);
});

test('Divine ranks remain rare even with perfect appraisal', () => {
  const c = make().character;
  assignAspect(c, { rescue: 3, study: 3, force: 3, stealth: 3 }, () => .99);
  assert.notEqual(c.aspect.rank, 'Divine');
  assignAspect(c, { rescue: 3 }, () => .999999);
  assert.equal(c.aspect.rank, 'Divine');
});

test('saves round-trip through every world stage and show only five choices per page', () => {
  const world = make();
  survive(world);
  const saved = JSON.parse(JSON.stringify(world));
  const view = campaignView(saved, 0, false).html;
  assert.equal((view.match(/data-action="campaign-choice"/g) || []).length, 5);
  campaignAct(saved, 'solstice', low);
  assert.match(campaignView(JSON.parse(JSON.stringify(saved)), 0, false).html, /Spell Runes/);
});
