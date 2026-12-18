import { nightmares, dreamStarts } from './journeys.js';
import { assignAspect, earnAttribute, modifier } from './progression.js';

const pick = (items, random) => items[Math.floor(random() * items.length)];
const dice = (sides, random) => 1 + Math.floor(random() * sides);
const epoch = Date.UTC(2060, 11, 18);
const questTypes = ['rescue', 'supplies', 'scout'];

function nextSolstice(minutes) {
  const now = new Date(epoch + minutes * 60000);
  let date = Date.UTC(now.getUTCFullYear(), 11, 21);
  if (date <= now.getTime()) date = Date.UTC(now.getUTCFullYear() + 1, 11, 21);
  return (date - epoch) / 60000;
}

function log(world, text) {
  world.log.unshift(text);
  world.log = world.log.slice(0, 80);
}
export function beginCampaign(world, random = Math.random) {
  delete world.storyScene;
  const trial = pick(nightmares, random);
  world.phase = 'campaign';
  world.campaign = {
    stage: 'trial', trialId: trial.id, step: 0,
    scores: { rescue: 0, study: 0, force: 0, stealth: 0 },
    region: null, visited: [], gateFound: [], corpses: {}, questCounts: {},
    credits: 12, cores: 0, prepared: null, solsticeAt: nextSolstice(world.minutes),
    milestones: [], training: 0
  };
  log(world, `The Spell assigns your First Nightmare: ${trial.title}. ${trial.objective}`);
  return world;
}
export function trialFor(world) {
  const trial = nightmares.find(item => item.id === world.campaign.trialId);
  if (!trial) throw new Error('The saved Nightmare is not available in this version.');
  return trial;
}
export function regionFor(world) {
  const region = dreamStarts.find(item => item.id === world.campaign.region);
  if (!region) throw new Error('The saved Dream Realm region is not available in this version.');
  return region;
}
export function calendar(world) {
  return new Date(epoch + world.minutes * 60000).toISOString().slice(0, 16).replace('T', ' ');
}
function advance(world, minutes, random) {
  world.minutes = Math.round((world.minutes + minutes) * 10) / 10;
  const state = world.campaign;
  if (world.phase !== 'dead' && state.stage === 'waking' && world.character.rank === 'Dormant' && world.minutes >= state.solsticeAt) {
    // Interrupt long waits at the solstice instead of spending their remainder in the Dream Realm.
    world.minutes = state.solsticeAt;
    state.stage = 'dream';
    const region = pick(dreamStarts, random);
    state.region = region.id;
    state.visited.push(region.id);
    log(world, `The winter solstice arrives. The Spell pulls you into the Dream Realm. ${region.arrival}`);
  }
}
function check(world, stat, target, random, trial = false) {
  const roll = dice(20, random);
  const prepared = world.campaign.prepared;
  const bonus = prepared && prepared.stat === stat ? prepared.amount : 0;
  if (bonus) world.campaign.prepared = null;
  const mod = modifier(world.character, stat) + bonus;
  const adjusted = target + (trial ? { Dormant: 0, Awakened: 2, Fallen: 4 }[world.trialRank] : 0);
  const success = roll === 20 || roll !== 1 && roll + mod >= adjusted;
  log(world, `${stat}: d20 ${roll} ${mod < 0 ? '-' : '+'} ${Math.abs(mod)}: ${success ? 'success' : 'failure'}.`);
  return { success, critical: roll === 20 };
}
function fatal(world, text) {
  world.phase = 'dead';
  world.deaths++;
  log(world, text);
}
function damage(world, amount) {
  const c = world.character;
  c.health = Math.max(0, c.health - amount);
  log(world, `You suffer ${amount} damage.`);
  if (!c.health) {
    world.campaign.resume = world.phase;
    world.phase = 'campaign-critical';
    world.critical = 3;
    log(world, 'Critically injured: three turns remain before you bleed out.');
  }
}
function reward(world, type, target, random) {
  const trait = earnAttribute(world.character, type, target, random);
  if (trait) log(world, `Attribute earned: [${trait.name}]. ${trait.detail}`);
  else log(world, 'You have already learned every Attribute associated with this achievement.');
}
const action = (id, label, detail = '') => ({ id, label, detail });

export function campaignChoices(world) {
  if (!world.campaign || !['campaign', 'campaign-critical', 'campaign-combat'].includes(world.phase)) return [];
  if (world.phase === 'campaign-critical') return [
    ...(world.flags.bandage ? [action('stabilize', 'Use a field dressing to stabilize')] : []),
    action('endure', 'Try to stabilize through sheer will — one survival turn')
  ];
  if (world.phase === 'campaign-combat') {
    if (world.pendingAttack) return [
      action('dodge', 'Dodge — 2 stamina'), action('block', 'Block — 2 stamina'), action('take-hit', 'Endure the incoming strike')
    ];
    return [
      action('attack-body', 'Strike the armored body', 'Easier to hit, but armor reduces damage.'),
      action('attack-head', 'Aim for its head', 'Small target; harder to hit.'),
      action('attack-leg', 'Strike a supporting limb', 'A successful strike slows its attacks.'),
      ...(world.character.aspect ? [action('ability', `Use ${world.character.aspect.name} — 2 stamina`)] : []),
      action('retreat', 'Attempt to retreat to shelter')
    ];
  }
  const s = world.campaign, c = world.character;
  if (s.stage === 'trial') {
    const trial = trialFor(world);
    if (s.step < trial.stages.length) return trial.stages[s.step].choices.map(option => action(option.id, option.label, `${option.stat} check; failure can cause injury.`));
    return trial.endings.filter(ending => s.scores[ending.tag] >= ending.required).map(ending => action(ending.id, ending.label, 'Final escape attempt: failure is fatal.'));
  }
  if (s.stage === 'appraisal') return [action('wake', 'Wake in the waking world')];
  if (s.stage === 'waking') return [
    action('quest-rescue', 'Help Dr. Sera prepare an evacuation', 'Will check. 2 hours. Earn credits and a rescue Attribute. Failure: minor injury.'),
    action('quest-supplies', 'Recover supplies with quartermaster Ivo', 'Intellect check. 2 hours. Earn credits and a supplies Attribute. Failure: minor injury.'),
    action('quest-scout', 'Map a threatened district with scout Ren', 'Perception check. 2 hours. Earn credits and a scouting Attribute. Failure: minor injury.'),
    action('rest', 'Rest in your assigned quarters', '8 hours. Restore health and stamina.'),
    action('train', 'Train your weakest numerical attribute', '4 hours and 4 credits. Every three sessions add one point.'),
    action('buy-dressing', 'Buy a field dressing — 4 credits', 'Guaranteed stabilization when critically injured.'),
    ...(c.aspect ? [action('ability', `Practice ${c.aspect.name} — 2 stamina`, c.aspect.detail)] : []),
    ...(c.rank === 'Dormant' ? [action('solstice', 'Prepare in safety until the winter solstice', 'Time advances to forced Dream Realm entry.')] :
      [action('enter-dream', 'Sleep and return to your Dream Realm anchor', '1 hour.')])
  ];
  const region = regionFor(world);
  return [
    action('region-quest', region.quest.title, `${region.quest.brief} ${region.quest.stat} check; failure can injure you. 2 hours.`),
    action('hunt', `Hunt a ${region.monsterName}`, `Travel out from shelter; starts turn-based combat. ${region.monsterText}`),
    action('gate-search', 'Scout for a gateway', 'Perception check. 3 hours; failure costs health.'),
    ...(s.gateFound.includes(region.id) ? [action('gate', 'Enter the discovered gateway', 'Return to the waking world. A Sleeper becomes Awakened.')] : []),
    action('rest', `Rest at ${region.settlement}`, '8 hours. Restore health and stamina.'),
    action('travel', 'Travel to the next connected region', `${region.route} 6 hours; no combat on the sheltered route.`),
    ...(s.corpses[region.id] ? [action('harvest', 'Harvest accessible cores from defeated creatures', 'Guaranteed harvest. No absorption yet.')] : []),
    ...(s.cores ? [action('absorb', `Absorb one harvested core (${s.cores} stored)`, 'Instant. Adds 10 fragments; excess beyond capacity is lost.')] : []),
    ...(c.aspect ? [action('ability', `Use ${c.aspect.name} — 2 stamina`, c.aspect.detail)] : [])
  ];
}

export function campaignScene(world) {
  const s = world.campaign;
  if (world.phase === 'dead') return { title: 'Your story ends', text: `${world.character.name} has died. Create a new character to continue this world's timeline without inheriting their belongings. Nightmare mode saves death automatically; Sleeper mode can reload its last manual save.` };
  if (world.phase === 'campaign-critical') return { title: 'Between breaths', text: `Your vision narrows. ${world.critical} turns remain. Only treatment or a successful fortitude effort can stabilize you.` };
  if (world.phase === 'campaign-combat') return {
    title: world.enemy.name,
    text: `${world.enemy.description} You face it on the path outside ${regionFor(world).settlement}. Its torso has a hard covering; its head and supporting limbs are exposed.${world.enemy.legWounded ? ' One supporting limb drags behind it.' : ''}${world.enemy.health <= world.enemy.maxHealth / 2 ? ' Its movements are visibly weakening.' : ''}${world.pendingAttack ? ' It lunges: choose a defense.' : ' You have room to act or attempt to retreat.'}`
  };
  const trial = trialFor(world);
  if (s.stage === 'trial') {
    const scene = trial.stages[s.step];
    return scene ? { title: `${trial.title}: ${scene.title}`, text: `${s.step === 0 ? `${trial.opening} Objective: ${trial.objective} ` : ''}${scene.text}` } :
      { title: `${trial.title}: the final decision`, text: `Your preparations have brought you to a final escape attempt. ${trial.objective} Earlier achievements determine which alternatives you can recognize and carry out.` };
  }
  if (s.stage === 'appraisal') return {
    title: `${trial.title}: ${s.ending.title}`,
    text: `${s.ending.text} The Spell remembers ${s.scores.rescue} acts of aid, ${s.scores.study} discoveries, ${s.scores.force} displays of force, and ${s.scores.stealth} acts of evasion. You survived as a Sleeper. Your assigned Aspect is ${world.character.aspect.name} (${world.character.aspect.rank}).`
  };
  if (s.stage === 'waking') return {
    title: 'Haven District — waking world',
    text: `You have a room in the municipal Sleeper residence. Dr. Sera coordinates evacuation drills, Ivo manages scarce supplies, and Ren charts the district's damaged streets. They offer work, not guarantees of safety. ${world.character.rank === 'Dormant' ? `Winter solstice is ${Math.max(0, Math.ceil((s.solsticeAt - world.minutes) / 60))} hours away; the Spell will transport you then.` : 'You are Awakened. You can return to your Dream Realm anchor by sleeping.'}`
  };
  const region = regionFor(world);
  return { title: region.title, text: `${region.arrival} You have reached the shelter of ${region.settlement}. ${region.landmark} ${s.gateFound.includes(region.id) ? region.gateText : 'No gateway has been located here yet.'}` };
}

function completeTrial(world, ending, random) {
  const s = world.campaign, c = world.character;
  s.ending = { id: ending.id, title: ending.title, text: ending.text };
  assignAspect(c, s.scores, random);
  c.rank = 'Dormant';
  c.health = c.maxHealth;
  c.stamina = c.maxStamina;
  c.essence = 0; c.maxEssence = 0;
  s.stage = 'appraisal';
  s.milestones.push(`Survived ${trialFor(world).title}: ${ending.title}`);
  log(world, ending.text);
  log(world, `Assigned Aspect: ${c.aspect.name}. Flaw: ${c.flaw}`);
  // The next solstice must still be in the future after an unusually long trial.
  if (s.solsticeAt <= world.minutes) s.solsticeAt = nextSolstice(world.minutes);
}
function finishEnemy(world, random) {
  const s = world.campaign, enemy = world.enemy, c = world.character;
  s.corpses[s.region] = (s.corpses[s.region] || 0) + 1;
  s.credits += 3;
  reward(world, 'monster', enemy.id, random);
  if (random() < .15) {
    const memory = { id: `${enemy.id}-${world.minutes}`, name: `${enemy.name} charm`, detail: 'A Memory charm: +1 on Perception checks while owned.', stat: 'Perception', bonus: 1 };
    c.memories.push(memory);
    log(world, `Memory earned: ${memory.name}.`);
  }
  log(world, `The ${enemy.name} falls. Its body remains near ${regionFor(world).settlement}; you can harvest its core.`);
  world.enemy = null; world.pendingAttack = false; world.phase = 'campaign';
}
function ability(world) {
  const c = world.character, s = world.campaign;
  if (!c.aspect) throw new Error('You have no Aspect ability yet.');
  if (c.stamina < 2) throw new Error('You need 2 stamina to use this ability.');
  const { kind, amount, stat } = c.aspect.effect;
  if (s.prepared && kind !== 'heal' && !(kind === 'strike' && world.enemy)) throw new Error('You already have an ability prepared; use it on a matching check first.');
  c.stamina -= 2;
  if (kind === 'heal') {
    c.health = Math.min(c.maxHealth, c.health + amount);
    log(world, `${c.aspect.name} restores up to ${amount} health.`);
  } else if (kind === 'strike' && world.enemy) {
    world.enemy.health -= amount;
    log(world, `${c.aspect.name} deals ${amount} damage.`);
  } else {
    s.prepared = { stat, amount, kind };
    log(world, `${c.aspect.name}: +${amount} to your next ${stat} check. This does not stack.`);
  }
}

export function campaignAct(world, id, random = Math.random) {
  if (!world.campaign || !campaignChoices(world).some(option => option.id === id)) throw new Error('That action is not available now.');
  const s = world.campaign, c = world.character;
  if (world.phase === 'campaign-critical') {
    if (id === 'stabilize') {
      delete world.flags.bandage;
      c.health = Math.min(c.maxHealth, 3);
      world.phase = s.resume;
      world.critical = 0;
      log(world, 'The field dressing stops the bleeding. You are stable, not healed.');
    } else {
      const { success } = check(world, 'Will', 16, random);
      world.critical--;
      if (success) { c.health = 1; world.phase = s.resume; world.critical = 0; log(world, 'You stabilize through effort.'); }
      else if (!world.critical) fatal(world, 'Your wounds overwhelm you. Your character dies.');
    }
    advance(world, .1, random);
    return;
  }
  if (world.phase === 'campaign-combat') return combatAction(world, id, random);
  if (s.stage === 'trial') {
    const trial = trialFor(world);
    if (s.step < trial.stages.length) {
      const option = trial.stages[s.step].choices.find(item => item.id === id);
      const { success } = check(world, option.stat, option.target, random, true);
      log(world, success ? option.success : option.failure);
      world.history.push(`${trial.id}/${s.step}/${id}: ${success ? 'success' : 'failure'}`);
      if (success) s.scores[option.tag]++;
      s.step++;
      advance(world, 10, random);
      if (!success) damage(world, 2);
    } else {
      const ending = trial.endings.find(item => item.id === id);
      const { success } = check(world, ending.stat, ending.target - Math.min(2, s.scores[ending.tag]), random, true);
      advance(world, 10, random);
      if (success) completeTrial(world, ending, random);
      else fatal(world, `Your attempt fails. ${trial.title} claims your life.`);
    }
    return;
  }
  if (s.stage === 'appraisal') {
    s.stage = 'waking';
    log(world, 'You wake in Haven District. Your story continues.');
    return;
  }
  const duration = id === 'rest' ? 480 : id === 'train' ? 240 : id.startsWith('quest-') ? 120 : id === 'buy-dressing' ? 10 : id === 'ability' ? 1 : 0;
  const untilSolstice = s.solsticeAt - world.minutes;
  if (s.stage === 'waking' && c.rank === 'Dormant' && duration > untilSolstice) {
    if (id === 'rest') {
      c.health = Math.min(c.maxHealth, c.health + Math.floor(c.maxHealth * untilSolstice / 480));
      c.stamina = Math.min(c.maxStamina, c.stamina + Math.floor(c.maxStamina * untilSolstice / 480));
    }
    log(world, 'The solstice interrupts your activity before it can finish. No quest reward or training progress is granted.');
    advance(world, untilSolstice, random);
    return;
  }
  if (id === 'rest') {
    c.health = c.maxHealth; c.stamina = c.maxStamina;
    if (c.maxEssence) c.essence = c.maxEssence;
    log(world, 'Sheltered rest restores your health and stamina.');
    advance(world, 480, random);
  } else if (id === 'ability') {
    ability(world);
    advance(world, 1, random);
  } else if (id.startsWith('quest-')) {
    const tag = id.slice(6);
    if (!questTypes.includes(tag)) throw new Error('Unknown quest.');
    const stat = { rescue: 'Will', supplies: 'Intellect', scout: 'Perception' }[tag];
    const { success } = check(world, stat, 10, random);
    s.questCounts[tag] = (s.questCounts[tag] || 0) + 1;
    if (success) {
      s.credits += 6;
      log(world, `Your ${tag} assignment succeeds. You earn 6 credits.`);
      reward(world, 'quest', tag, random);
    } else log(world, 'The assignment goes wrong. You return with an injury.');
    advance(world, 120, random);
    if (!success) damage(world, 2);
  } else if (id === 'train') {
    if (s.credits < 4) throw new Error('Training requires 4 credits.');
    const stat = Object.keys(c.attributes).reduce((a, b) => c.attributes[a] <= c.attributes[b] ? a : b);
    if (c.attributes[stat] >= 100) throw new Error('Your numerical attributes have reached their limits.');
    s.credits -= 4; s.training++;
    if (s.training % 3 === 0) {
      c.attributes[stat]++;
      if (stat === 'Endurance') { c.maxHealth++; c.maxStamina++; }
      log(world, `Practice bears fruit: ${stat} increases by one.`);
    } else log(world, `Training completed: ${3 - s.training % 3} more sessions before a numerical attribute improves.`);
    advance(world, 240, random);
  } else if (id === 'buy-dressing') {
    if (world.flags.bandage) throw new Error('You already carry a field dressing.');
    if (s.credits < 4) throw new Error('You need 4 credits.');
    s.credits -= 4; world.flags.bandage = true;
    log(world, 'You buy a field dressing.');
    advance(world, 10, random);
  } else if (id === 'solstice') {
    advance(world, s.solsticeAt - world.minutes, random);
  } else if (id === 'enter-dream') {
    if (!s.region) throw new Error('No Dream Realm anchor has been established.');
    const region = regionFor(world);
    advance(world, 60, random);
    s.stage = 'dream';
    log(world, `You return to ${region.settlement}.`);
  } else if (id === 'region-quest') {
    const quest = regionFor(world).quest;
    const { success } = check(world, quest.stat, quest.target, random);
    log(world, success ? quest.success : quest.failure);
    if (success) { s.credits += 5; reward(world, 'quest', quest.tag, random); }
    advance(world, 120, random);
    if (!success) damage(world, 3);
  } else if (id === 'hunt') {
    const region = regionFor(world);
    world.enemy = { id: region.monsterId, name: region.monsterName, description: region.monsterText, health: 12, maxHealth: 12, legWounded: false };
    world.pendingAttack = false;
    advance(world, 30, random);
    world.phase = 'campaign-combat';
    log(world, `You leave shelter and track a ${region.monsterName}.`);
  } else if (id === 'gate-search') {
    const { success } = check(world, 'Perception', 11, random);
    if (success) {
      if (!s.gateFound.includes(s.region)) s.gateFound.push(s.region);
      log(world, regionFor(world).gateText);
    } else log(world, 'You lose your way among the hazards and return injured.');
    advance(world, 180, random);
    if (!success) damage(world, 2);
  } else if (id === 'gate') {
    if (c.rank === 'Dormant') {
      c.rank = 'Awakened';
      c.maxHealth += 5; c.maxStamina += 5;
      c.attributes.Looks = Math.min(100, c.attributes.Looks + 5);
      c.maxEssence = 10 + c.soul.cores * 5 + c.attributes.Will;
      log(world, 'You return through a gateway. Your soul Awakens; essence becomes accessible.');
      s.milestones.push(`Awakened at ${regionFor(world).title}`);
    } else log(world, 'You return through the gateway to the waking world.');
    c.health = c.maxHealth; c.stamina = c.maxStamina; c.essence = c.maxEssence;
    s.stage = 'waking';
    advance(world, 10, random);
  } else if (id === 'travel') {
    const index = dreamStarts.findIndex(region => region.id === s.region);
    s.region = dreamStarts[(index + 1) % dreamStarts.length].id;
    if (!s.visited.includes(s.region)) s.visited.push(s.region);
    advance(world, 360, random);
    log(world, `You reach ${regionFor(world).settlement}. ${regionFor(world).arrival}`);
  } else if (id === 'harvest') {
    const count = s.corpses[s.region];
    s.cores += count; s.corpses[s.region] = 0;
    log(world, `You harvest ${count} accessible soul core${count === 1 ? '' : 's'}. Absorption is your choice.`);
    advance(world, 5, random);
  } else if (id === 'absorb') {
    if (c.soul.fragments >= c.soul.capacity) throw new Error('Your soul core is saturated. Do not waste a harvested core.');
    const amount = Math.min(10, c.soul.capacity - c.soul.fragments);
    c.soul.fragments += amount; s.cores--;
    log(world, `You absorb ${amount} fragments.${amount < 10 ? ` ${10 - amount} excess fragments are lost.` : ''}`);
    if (c.soul.fragments === c.soul.capacity && c.aspect.rank === 'Divine' && c.soul.cores < 7) {
      c.soul.cores++; c.soul.fragments = 0; c.soul.capacity += 100;
      if (c.maxEssence) c.maxEssence += 5;
      log(world, `Your Divine Aspect forms core ${c.soul.cores}.`);
    }
  }
}

function combatAction(world, id, random) {
  const c = world.character, enemy = world.enemy;
  if (world.pendingAttack) {
    let avoided = false;
    if (id !== 'take-hit') {
      if (c.stamina < 2) throw new Error('Not enough stamina; choose to endure the strike.');
      c.stamina -= 2;
      avoided = check(world, id === 'dodge' ? 'Agility' : 'Strength', enemy.legWounded ? 8 : 10, random).success;
    }
    world.pendingAttack = false;
    if (avoided) log(world, 'Your defense succeeds.');
    else damage(world, dice(4, random));
    return;
  }
  if (id === 'retreat') {
    if (check(world, 'Agility', enemy.legWounded ? 8 : 11, random).success) {
      world.phase = 'campaign'; world.enemy = null;
      log(world, 'You reach shelter. The creature remains on the path outside.');
    } else { world.pendingAttack = true; log(world, 'The creature cuts off your retreat.'); }
    advance(world, .1, random);
    return;
  }
  if (id === 'ability') ability(world);
  else {
    const target = id.slice(7);
    const result = check(world, 'Agility', { body: 9, head: 14, leg: 11 }[target], random);
    if (result.success) {
      let amount = dice(world.flags.weapon ? 6 : 4, random);
      if (result.critical) amount += dice(6, random);
      if (target === 'body') amount = Math.max(1, amount - 1);
      enemy.health -= amount;
      if (target === 'leg') enemy.legWounded = true;
      log(world, `Your ${target} strike deals ${amount} damage.`);
    } else log(world, 'Your strike misses.');
  }
  advance(world, .1, random);
  if (enemy.health <= 0) finishEnemy(world, random);
  else world.pendingAttack = true;
}
