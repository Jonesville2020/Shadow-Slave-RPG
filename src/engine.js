import { fortress, availableChoices, fortressDescription, endings } from './fortress.js';

export const stats = ['Strength', 'Agility', 'Endurance', 'Perception', 'Intellect', 'Will', 'Social', 'Looks'];
const backgrounds = {
  Guard: ['Strength', 'Endurance'],
  Student: ['Intellect', 'Perception'],
  Runner: ['Agility', 'Endurance'],
  Negotiator: ['Social', 'Will']
};
export const backgroundsList = Object.keys(backgrounds);
const names = {
  male: ['Jonah', 'Elias', 'Adrian', 'Marcus', 'Leon', 'Noah', 'Caleb', 'Darius', 'Samir', 'Jin'],
  female: ['Mira', 'Nadia', 'Tessa', 'Leah', 'Amara', 'Elena', 'Sora', 'Maya', 'Iris', 'Nia']
};
const surnames = ['Vale', 'Chen', 'Reed', 'Wells', 'Park', 'Hale', 'Ellis', 'Mercer', 'Singh', 'Brooks'];
const personalities = [
  'cautious and observant', 'warm but stubborn', 'quiet and resourceful', 'bold and protective',
  'curious and skeptical', 'patient and determined', 'playful but anxious', 'ambitious and disciplined',
  'gentle and resilient', 'blunt but loyal', 'charming and secretive', 'practical and generous',
  'idealistic and impulsive', 'reserved and compassionate', 'competitive but fair', 'wary and independent',
  'optimistic and adaptable', 'serious and principled', 'restless and inventive', 'stoic but empathetic',
  'confident and outspoken', 'shy but courageous', 'mischievous and quick-witted', 'methodical and distrustful',
  'sociable and adventurous', 'thoughtful and forgiving', 'proud and tenacious', 'calm under pressure',
  'impatient and passionate', 'careful and ambitious', 'friendly but guarded', 'imaginative and persistent',
  'daring and compassionate', 'analytical and patient', 'sarcastic but dependable', 'humble and determined',
  'cheerful and protective', 'skeptical and kind', 'calculating and self-reliant', 'impulsive but honest'
];
const traits = [
  { name: 'Night Sight', detail: 'You see more clearly in darkness.' },
  { name: 'Steady Nerves', detail: 'You remain composed under pressure.' },
  { name: 'Quick Healer', detail: 'Your body recovers a little faster with rest.' },
  { name: 'Sharp Hearing', detail: 'You notice faint sounds more readily.' },
  { name: 'Light Step', detail: 'You move more quietly than most.' },
  { name: 'Stubborn Heart', detail: 'Your determination can carry you through hardship.' },
  { name: 'Old Soul', detail: 'Unfamiliar places sometimes feel strangely familiar.' }
];
const scenes = [
  {
    title: 'The awakening',
    text: 'You wake on cold flagstones in a stranger’s body. Bells hammer overhead; dust falls from the ceiling each time something strikes the outer wall. A frightened survivor crouches beside a supply chest, and a faded map hangs by the doorway. Beyond it lies a corridor choked with smoke. The Spell gives one command: survive the fall of the fortress.',
    options: [
      { label: 'Examine your surroundings and look for a route out', stat: 'Perception', target: 9, success: 'You find a service passage on a faded map.', flag: 'route', fail: 'The map is ruined, but you learn the corridor ahead is clear.' },
      { label: 'Search for a weapon', stat: 'Intellect', target: 9, success: 'You find a serviceable spear.', flag: 'weapon', fail: 'You find only broken tools.' },
      { label: 'Ask a frightened survivor what is happening', stat: 'Social', target: 9, success: 'They tell you of a beast inside the walls.', flag: 'clue', fail: 'They flee before you can learn much.' },
      { label: 'Brace yourself and gather supplies', stat: 'Endurance', target: 9, success: 'You recover a small field dressing.', flag: 'bandage', fail: 'The supply chest is empty.' }
    ]
  },
  {
    title: 'The barred corridor',
    text: 'A timber beam has fallen across the corridor. On its far side, several people are trapped behind loose stone, calling for help. Above them, the ceiling sheds dust with every impact. To your left, a narrow passage slopes into unlit cellars; you cannot see where it leads.',
    options: [
      { label: 'Lift the beam and help the trapped survivors', stat: 'Strength', target: 12, success: 'You free several survivors.', flag: 'rescued', fail: 'The beam shifts, bruising you before you pull free.', damage: 2 },
      { label: 'Search for another way around the beam', stat: 'Perception', target: 10, success: 'You find an opening and guide a survivor through.', flag: 'rescued', fail: 'You lose precious time searching.' },
      { label: 'Encourage the survivors and tell them where to shelter', stat: 'Social', target: 10, success: 'They organize themselves and move to safer cover.', flag: 'helped', fail: 'Your words are drowned out by the siege.' },
      { label: 'Take the dark passage alone', stat: 'Agility', target: 9, success: 'You move quietly through the dark.', flag: 'stealth', fail: 'Your footing slips on the rubble.', damage: 1 }
    ]
  },
  {
    title: 'Something in the walls',
    text: 'In a vaulted hall, a wounded guard sits against a pillar, pressing a hand to his side. He points toward the courtyard and the outer gate beyond it. Deep scratching comes from behind a sealed stone door; black marks ring its frame. The guard has a spare spear within reach.',
    options: [
      { label: 'Inspect the marks and the chamber', stat: 'Intellect', target: 11, success: 'The marks suggest the creature was sealed inside, not sent by the attackers.', flag: 'clue', fail: 'You cannot decipher the marks before the scratching grows louder.' },
      { label: 'Treat the guard’s wound', stat: 'Will', target: 10, success: 'The guard gives you a field dressing in thanks.', flag: 'bandage', fail: 'You do what you can, but the guard cannot help you.' },
      { label: 'Take the guard’s spare spear', stat: 'Social', target: 10, success: 'The guard hands you a spear.', flag: 'weapon', fail: 'The guard refuses to part with it.' },
      { label: 'Slip past the chamber', stat: 'Agility', target: 10, success: 'You find a narrow route toward the courtyard.', flag: 'route', fail: 'A loose stone gives away your position.' }
    ]
  },
  {
    title: 'The courtyard',
    text: 'You emerge onto a smoke-filled courtyard. A crack splits the flagstones and a creature of bone and soot claws its way out. A guard whose name was called Mara rushes it; the creature kills her with a single blow, leaving her beside the breach. Survivors scatter toward the outer gate across the yard. The creature stands between you and the gate: its head and legs are exposed, but a hard shell covers its body. Broken masonry lies at the edge of the yard.',
    options: [
      { label: 'Confront the creature to clear a path', combat: true },
      { label: 'Lead survivors through the service passage', stat: 'Social', target: 12, success: 'You guide survivors toward the outer gate.', flag: 'rescued', fail: 'Panic breaks the group apart; you take a blow in the crush.', damage: 3 },
      { label: 'Use debris to block the creature’s path', stat: 'Strength', target: 12, success: 'The falling masonry slows the creature.', flag: 'blocked', fail: 'The masonry collapses toward you instead.', damage: 3 },
      { label: 'Sneak around the creature', stat: 'Agility', target: 12, success: 'You slip behind the creature unnoticed.', flag: 'stealth', fail: 'The creature clips you as you scramble away.', damage: 3 }
    ]
  },
  {
    title: 'The fall',
    text: 'The outer wall shudders beneath another impact. Stones fall around the gate, whose timbers bow inward. Through its opening you can see a narrow road leading away from the fortress; cries echo behind you as the walls begin to fail.',
    options: [
      { label: 'Run for the gate', stat: 'Agility', target: 11, success: 'You reach the gate as the fortress falls.', ending: 'escape', fail: 'Falling stone catches you before you reach safety.', lethal: true },
      { label: 'Return for the remaining survivors', stat: 'Will', target: 13, success: 'You lead the last survivors out, moments before the collapse.', ending: 'rescue', fail: 'You cannot get everyone clear of the falling wall.', lethal: true },
      { label: 'Confront whatever blocks the path', stat: 'Strength', target: 13, success: 'You break through the danger and escape.', ending: 'confrontation', fail: 'The way closes around you.', lethal: true },
      { label: 'Hold the gate for others, then make your escape', stat: 'Endurance', target: 14, success: 'Others escape first. You follow as the gate collapses behind you.', ending: 'sacrifice', fail: 'The collapsing gate catches you.', lethal: true }
    ]
  }
];
export { scenes };
const pick = (items, random) => items[Math.floor(random() * items.length)];
const int = (min, max, random) => min + Math.floor(random() * (max - min + 1));

export function createCharacter(name, background, personality, random = Math.random) {
  if (!name.trim() || !backgrounds[background] || !personality.trim()) throw new Error('Complete the character questionnaire.');
  const attributes = Object.fromEntries(stats.map(s => [s, 0]));
  const points = int(7, 21, random);
  const weighted = [...stats, ...backgrounds[background], ...backgrounds[background]];
  for (let i = 0; i < points; i++) attributes[pick(weighted, random)]++;
  const roll = random();
  const traitCount = roll < .65 ? int(1, 2, random) : roll < .93 ? int(3, 4, random) : int(5, 7, random);
  const remaining = [...traits];
  const spellTraits = [];
  for (let i = 0; i < traitCount; i++) spellTraits.push(remaining.splice(int(0, remaining.length - 1, random), 1)[0]);
  const legacy = random() < .15;
  const hasMemory = random() < (legacy ? .7 : .03);
  return {
    name: name.trim().slice(0, 60), background, personality: personality.trim().slice(0, 100),
    age: int(16, 18, random), role: pick(['guard', 'prisoner', 'servant'], random),
    family: legacy ? 'Legacy family' : 'Ordinary family', legacy, hasMemory,
    attributes, points, adjustments: 0, fate: int(0, 100, random), traits: spellTraits,
    health: 12 + attributes.Endurance, maxHealth: 12 + attributes.Endurance,
    stamina: 10 + attributes.Endurance, maxStamina: 10 + attributes.Endurance,
    rank: 'Unawakened', aspect: null, flaw: null
  };
}
export function createRandomCharacter(random = Math.random, gender = pick(['male', 'female'], random)) {
  if (!Object.hasOwn(names, gender)) throw new Error('Choose male or female for your character.');
  const character = createCharacter(`${pick(names[gender], random)} ${pick(surnames, random)}`, pick(backgroundsList, random), pick(personalities, random), random);
  character.gender = gender;
  return character;
}
export function sceneDescription(world) {
  if (world.storyScene) return fortressDescription(world);
  const scene = scenes[world.scene];
  if (!scene) return '';
  let text = scene.text;
  if (world.scene === 0) text += ` In this life you were ${world.character.background.toLowerCase()}; here, your unfamiliar clothes mark you as a ${world.character.role}.`;
  if (world.scene === 3 && world.flags.clue) text += ' You remember the black marks: the creature may have been sealed inside the fortress.';
  if (world.scene === 4) {
    if (world.flags.creatureDefeated) text += ' Behind you, the creature lies where you defeated it in the courtyard.';
    else if (world.flags.courtyardOutcome === 'sneaked') text += ' Looking back from the gate, you can still see the creature in the courtyard, beside Mara’s body. It has not followed you yet.';
    else if (world.flags.courtyardOutcome === 'blocked') text += ' Looking back, you see the creature struggling on the far side of the fallen masonry; Mara’s body still lies by the breach.';
    else if (world.flags.courtyardOutcome === 'retreated') text += ' The creature remains in the courtyard behind you, near Mara’s body. It has not followed you to the gate.';
    else if (world.flags.courtyardOutcome === 'led') text += ' The survivors you guided are with you near the gate. Looking back, you see the creature in the courtyard, near Mara’s body.';
    else if (world.flags.courtyardOutcome) text += ' Looking back, you see the creature moving among the scattered survivors in the courtyard. Mara’s body lies by the breach; smoke and movement prevent you from seeing how the others have fared.';
    else text += ' Smoke blocks your view of the courtyard and the creature.';
  }
  return text;
}
export function movePoint(character, from, to) {
  if (!stats.includes(from) || !stats.includes(to) || from === to || character.adjustments >= 4 || character.attributes[from] <= 0 || character.attributes[to] >= 100) return false;
  character.attributes[from]--; character.attributes[to]++; character.adjustments++;
  character.maxHealth = 12 + character.attributes.Endurance; character.health = character.maxHealth;
  character.maxStamina = 10 + character.attributes.Endurance; character.stamina = character.maxStamina;
  return true;
}
export function startWorld(mode, slot, character, difficulty = 'Dormant', random = Math.random) {
  const difficulties = ['Dormant', 'Awakened', 'Fallen'];
  if (!difficulties.includes(difficulty)) throw new Error('Invalid First Nightmare rank.');
  const assigned = random();
  const trialRank = mode === 'nightmare' ? (assigned < .9 ? 'Dormant' : assigned < .99 ? 'Awakened' : 'Fallen') : difficulty;
  return { version: 1, mode, slot, character, trialRank,
    phase: 'scene', scene: 0, flags: {}, history: [], log: ['The First Nightmare begins.'],
    minutes: 0, deaths: 0, critical: 0, enemy: null, pendingAttack: null,
    storyScene: 'awakening', favorites: {} };
}
function rollCheck(world, stat, target, random, concealed = false) {
  const die = int(1, 20, random);
  target += { Dormant: 0, Awakened: 2, Fallen: 4 }[world.trialRank];
  // Starting attributes share a small point pool; rank scaling is not implemented yet.
  const modifier = Math.floor(world.character.attributes[stat] / 2);
  const success = die === 20 || (die !== 1 && die + modifier >= target);
  world.log.unshift(`${stat}: d20 ${die} + ${modifier}${concealed ? '' : ` vs difficulty ${target}`}: ${success ? 'success' : 'failure'}.`);
  return success;
}
function injury(world, amount) {
  world.character.health = Math.max(0, world.character.health - amount);
  if (world.character.health === 0) { world.phase = 'critical'; world.critical = 3; }
}
function die(world, reason) {
  world.phase = 'dead'; world.deaths++; world.log.unshift(reason);
}
function complete(world, ending, random) {
  const c = world.character;
  const aspects = [
    { name: 'Ashen Step', detail: 'You can leave a brief trail of ash as you move.' },
    { name: 'Keeper’s Resolve', detail: 'You can steady your focus when protecting another.' },
    { name: 'Quiet Ember', detail: 'You can produce a faint, brief glow in your palm.' }
  ];
  const weighted = [...aspects, ...(['rescue', 'lastOut', 'group'].includes(ending) || world.flags.rescued ? [aspects[1], aspects[1]] : [aspects[0]])];
  c.aspect = pick(weighted, random);
  c.flaw = pick(['You cannot knowingly break a promise.', 'You cannot ignore a direct plea for aid without pain.', 'You cannot speak above a whisper in darkness.'], random);
  c.rank = 'Dormant'; world.phase = 'won';
  world.ending = ending;
  world.log.unshift(`You survived through ${ending}. The Spell appraises your actions and grants you the Aspect ${c.aspect.name}.`);
}
export function chooseFortress(world, id, random = Math.random) {
  if (world.phase !== 'scene' || !world.storyScene) return false;
  const option = availableChoices(world).find(item => item.id === id);
  if (!option) return false;
  const previous = world.storyScene;
  world.minutes += 10;
  world.history.push(option.label);
  if (option.combat) {
    world.phase = 'combat';
    world.enemy = { health: 9, legWounded: false };
    world.pendingAttack = null;
    world.combatNext = option.next;
    world.log.unshift('You confront the creature as the courtyard empties.');
    return true;
  }
  const success = rollCheck(world, option.stat, option.target, random);
  world.log.unshift(success ? option.success : option.failure);
  if (success && option.flag) world.flags[option.flag] = true;
  if (!success && option.lethal) {
    die(world, 'The fortress falls. Your character has died.');
    return true;
  }
  if (success && option.ending) {
    world.log.unshift(endings[option.ending]);
    complete(world, option.ending, random);
    return true;
  }
  const next = success ? option.next : (option.failNext || option.next);
  if (!next || !fortress[next]) throw new Error(`Missing destination for ${previous}/${id}.`);
  world.storyScene = next;
  if (!success && option.damage) injury(world, option.damage);
  return true;
}

export function toggleFavorite(world, id) {
  if (world.phase !== 'scene' || !world.storyScene || !availableChoices(world).some(option => option.id === id)) return false;
  world.favorites ||= {};
  const favorites = world.favorites[world.storyScene] ||= [];
  const index = favorites.indexOf(id);
  if (index >= 0) favorites.splice(index, 1);
  else favorites.push(id);
  return true;
}
export function choose(world, index, random = Math.random) {
  if (world.phase !== 'scene') return;
  const option = scenes[world.scene]?.options[index];
  if (!option) return;
  world.minutes += 10;
  world.history.push(option.label);
  if (option.combat) {
    world.phase = 'combat'; world.enemy = { health: 9, legWounded: false }; world.pendingAttack = null; return;
  }
  let target = option.target;
  if (world.scene === 4 && (world.flags.route || world.flags.blocked || world.flags.stealth)) target -= 2;
  const success = rollCheck(world, option.stat, target, random);
  world.log.unshift(success ? option.success : option.fail);
  if (world.scene === 3) world.flags.courtyardOutcome = success && index === 3 ? 'sneaked' : success && index === 2 ? 'blocked' : success && index === 1 ? 'led' : 'scattered';
  if (success && option.flag) world.flags[option.flag] = true;
  if (!success && option.lethal) return die(world, 'The fortress falls. Your character has died.');
  if (!success && option.damage) injury(world, option.damage);
  if (success && option.ending) return complete(world, option.ending, random);
  world.scene++;
}
export function attack(world, target, random = Math.random) {
  if (world.phase !== 'combat' || world.pendingAttack || !['body', 'head', 'leg'].includes(target)) return;
  const difficulty = { body: 11, head: 16, leg: 13 }[target];
  const hit = rollCheck(world, 'Agility', difficulty, random, true);
  if (hit) {
    let damage = int(1, world.flags.weapon ? 6 : 4, random);
    if (world.log[0].includes('d20 20 ')) damage += int(1, world.flags.weapon ? 6 : 4, random);
    if (target === 'body') damage = Math.max(1, damage - 1);
    if (target === 'leg') world.enemy.legWounded = true;
    world.enemy.health -= damage;
    world.log.unshift(`Your ${target} strike deals ${damage} damage${target === 'body' ? ' after the shell absorbs some' : ''}.`);
  } else world.log.unshift('Your attack misses.');
  world.minutes += 0.1;
  if (world.enemy.health <= 0) {
    world.flags.creatureDefeated = true;
    if (random() < .15) { world.flags.reward = true; world.log.unshift('The creature leaves behind a Memory: a small charm that glows faintly.'); }
    world.log.unshift('The creature falls. You move toward the outer wall.');
    world.phase = 'scene';
    if (world.storyScene) world.storyScene = world.combatNext;
    else world.scene++;
    return;
  }
  world.pendingAttack = true;
}
export function defend(world, reaction, random = Math.random) {
  if (world.phase !== 'combat' || !world.pendingAttack || !['dodge', 'block', 'none'].includes(reaction)) return;
  const c = world.character;
  const cost = reaction === 'none' ? 0 : 2;
  if (c.stamina < cost) return;
  c.stamina -= cost;
  let avoided = false;
  if (reaction !== 'none') avoided = rollCheck(world, reaction === 'dodge' ? 'Agility' : 'Strength', world.enemy.legWounded ? 9 : 11, random, true);
  if (avoided) world.log.unshift('You avoid the creature’s strike.');
  else { const damage = int(1, 4, random); injury(world, damage); world.log.unshift(`The creature strikes you for ${damage} damage.`); }
  world.pendingAttack = false;
}
export function retreat(world, random = Math.random) {
  if (world.phase !== 'combat' || world.pendingAttack) return;
  world.minutes += .1;
  if (rollCheck(world, 'Agility', world.enemy.legWounded ? 9 : 12, random)) {
    world.flags.courtyardOutcome = 'retreated';
    world.log.unshift('You escape the creature and reach the outer wall.');
    if (world.storyScene) world.storyScene = world.combatNext;
    else world.scene++;
    world.phase = 'scene';
  } else {
    world.log.unshift('The creature cuts off your retreat.'); world.pendingAttack = true;
  }
}
export function criticalAction(world, action, random = Math.random) {
  if (world.phase !== 'critical') return;
  if (action === 'bandage' && world.flags.bandage) {
    delete world.flags.bandage; world.character.health = 3; world.critical = 0;
    world.phase = world.enemy && (world.storyScene === 'courtyard' || !world.storyScene && world.scene === 3) ? 'combat' : 'scene'; world.scene = Math.min(world.scene, 4);
    world.log.unshift('You use the dressing and stabilize, but the danger is not over.'); return;
  }
  if (action !== 'endure') return;
  world.critical--;
  if (rollCheck(world, 'Will', 16, random)) {
    world.character.health = 1; world.critical = 0; world.phase = world.enemy && (world.storyScene === 'courtyard' || !world.storyScene && world.scene === 3) ? 'combat' : 'scene'; world.scene = Math.min(world.scene, 4);
    world.log.unshift('You find the strength to stabilize.');
  } else if (world.critical <= 0) die(world, 'Your wounds overwhelm you. Your character has died.');
  else world.log.unshift(`Your condition worsens. ${world.critical} turns remain.`);
}
