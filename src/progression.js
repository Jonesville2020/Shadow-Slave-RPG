import { aspects, spellAttributes } from './catalog.js';

const pick = (items, random) => items[Math.floor(random() * items.length)];
const ranks = ['Dormant', 'Awakened', 'Ascended', 'Transcendent', 'Supreme', 'Sacred', 'Divine'];

export function randomTraits(count, random = Math.random) {
  const remaining = [...spellAttributes];
  return Array.from({ length: count }, () => remaining.splice(Math.floor(random() * remaining.length), 1)[0]);
}

export function modifier(character, stat) {
  const score = character.attributes[stat];
  const base = score <= 20 ? Math.floor(score / 2) : 10 + Math.floor((score - 20) / 5);
  const traits = character.traits.reduce((sum, trait) => sum + (trait.stat === stat ? trait.bonus || 0 : 0), 0);
  const memories = (character.memories || []).reduce((sum, memory) => sum + (memory.stat === stat ? memory.bonus : 0), 0);
  const flaw = character.aspect?.flaw;
  return base + traits + memories - (flaw?.stat === stat ? flaw.penalty : 0);
}

export function assignAspect(character, scores, random = Math.random) {
  const roll = random();
  const appraisal = Object.values(scores).reduce((sum, value) => sum + value, 0);
  // Trial performance modestly favors higher ranks without guaranteeing an exceptional Aspect.
  const merit = Math.min(appraisal, 3) * .005;
  const rank = ranks[roll < .6 - merit ? 0 : roll < .85 - merit ? 1 : roll < .95 - merit ? 2 : roll < .99 ? 3 : roll < .999 ? 4 : roll < .99999 ? 5 : 6];
  const favored = scores.rescue > scores.force ? ['healing', 'buff'] :
    scores.study > scores.force ? ['utility', 'elemental'] : scores.stealth > scores.force ? ['sabotage', 'ranged'] : ['melee', 'ranged'];
  const pool = aspects.filter(aspect => aspect.rank === rank);
  if (!pool.length) throw new Error(`No Aspects are configured for rank ${rank}.`);
  const weighted = pool.flatMap(aspect => favored.includes(aspect.category) ? [aspect, aspect] : [aspect]);
  character.aspect = structuredClone(pick(weighted, random));
  character.flaw = `${character.aspect.flaw.name}: ${character.aspect.flaw.detail}`;
  character.soul = { fragments: 0, capacity: 100, cores: 1 };
  character.memories ||= [];
  character.echoes ||= [];
}

export function earnAttribute(character, type, target, random = Math.random) {
  const owned = new Set(character.traits.map(trait => trait.id));
  const eligible = spellAttributes.filter(trait => trait.source.type === type && trait.source.target === target && !owned.has(trait.id));
  if (!eligible.length) return null;
  const trait = structuredClone(pick(eligible, random));
  character.traits.push(trait);
  return trait;
}
