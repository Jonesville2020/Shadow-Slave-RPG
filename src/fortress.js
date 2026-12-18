// Choices carry explicit outcomes; story text never reveals facts the character has not observed.
const c = (id, label, stat, target, success, failure, extra = {}) => ({ id, label, stat, target, success, failure, ...extra });

export const fortress = {
  awakening: {
    title: 'The bells of Ashfall',
    text: 'A bell shakes dust from the beams above you. You wake on the floor of a guardroom in a stranger’s body. A woman in a grey apron crouches beside a locked chest; a map curls against the wall. Through the slit window you see fire beyond the outer walls. The Spell’s command burns in your mind: survive the fall of the fortress.',
    options: [
      c('map', 'Study the map for a way outside', 'Perception', 9, 'You memorize a marked drainage route.', 'Smoke obscures the lower half of the map.', { flag: 'map', next: 'corridor' }),
      c('chest', 'Force the chest in search of supplies', 'Strength', 10, 'Inside you find a field dressing.', 'The lock holds; the woman flinches at the noise.', { flag: 'bandage', next: 'corridor' }),
      c('woman', 'Calm the woman and ask her name', 'Social', 9, 'She introduces herself as Ilen, a cook, and offers to show you the kitchens.', 'Ilen backs away, but points toward the corridor.', { flag: 'ilen', next: 'corridor' }),
      c('spear', 'Search the fallen guard for a weapon', 'Perception', 10, 'A short spear lies beneath his cloak.', 'You find only a broken blade.', { flag: 'weapon', next: 'corridor' }),
      c('window', 'Examine the attackers from the window', 'Perception', 10, 'You see soldiers preparing a ram at the outer gate. The drainage channel below the wall is unguarded.', 'Smoke hides the attackers, though you hear a ram strike stone.', { flag: 'map', next: 'corridor' }),
      c('door', 'Leave quietly before the room collapses', 'Agility', 8, 'You slip into the corridor ahead of the smoke.', 'You stumble on rubble and scrape your arm.', { damage: 1, next: 'corridor' }),
      c('guard', 'Search the guard’s belt for a key', 'Intellect', 9, 'You find a brass key marked with a tower.', 'The belt has been stripped already.', { flag: 'key', next: 'corridor', requires: { role: 'guard' } }),
      c('shadow', 'Use your night sight to inspect the unlit passage', 'Perception', 8, 'In the darkness you find a chalk arrow pointing toward the drain.', 'Falling dust hides the chalk marks.', { flag: 'map', next: 'corridor', requires: { trait: 'Night Sight' } })
    ]
  },
  corridor: {
    title: 'Voices behind the beam',
    text: 'A fallen timber blocks the corridor. Three people are trapped behind it, including a boy whose leg is pinned. The ceiling cracks as the ram strikes again. A dark stair descends toward the cellars; an iron door leads toward the kitchens.',
    options: [
      c('lift', 'Lift the beam while the trapped people crawl free', 'Strength', 12, 'You free the boy and two others.', 'The timber slips, bruising your shoulder; they remain trapped.', { flag: 'rescued', damage: 2, next: 'crossroads' }),
      c('lever', 'Use loose masonry as a lever beneath the timber', 'Intellect', 10, 'The beam rises enough for the trapped people to escape.', 'The stone crumbles, and the trapped people beg you to find another way.', { flag: 'rescued', next: 'crossroads' }),
      c('direct', 'Tell the trapped people how to brace the beam together', 'Social', 10, 'Together they shift the beam and escape.', 'Panic drowns out your instructions.', { flag: 'rescued', next: 'crossroads' }),
      c('cellar', 'Descend the dark cellar stairs', 'Agility', 9, 'You descend quietly, leaving the voices behind.', 'You slip and twist your ankle on the stairs.', { damage: 1, next: 'cellar' }),
      c('kitchen', 'Open the iron door to the kitchens', 'Strength', 9, 'You shoulder the door open and enter the kitchens.', 'The door jams; you squeeze through after wrenching your arm.', { damage: 1, next: 'kitchen' }),
      c('listen', 'Listen at the cellar stairs before choosing a route', 'Perception', 9, 'Beneath the siege you hear water running below.', 'You hear only the rumble of falling stone.', { flag: 'water', next: 'cellar' }),
      c('ilen', 'Ask Ilen to lead you through the kitchens', 'Social', 8, 'Ilen recognizes a servants’ entrance and leads you inside.', 'Ilen cannot find the correct key; you force the door together.', { next: 'kitchen', requires: { flag: 'ilen' } }),
      c('night', 'Use night sight to find footing down the stairs', 'Perception', 8, 'Your vision picks out safe steps in the dark.', 'Dust blinds even your sharp eyes.', { flag: 'water', next: 'cellar', requires: { trait: 'Night Sight' } })
    ]
  },
  kitchen: {
    title: 'The abandoned kitchens',
    text: 'Pots hang over a dead hearth. Flour covers the floor, broken by recent footprints leading to a pantry. A cook lies wounded beside a water barrel. Beyond the shutters comes a low scratching from the courtyard.',
    options: [
      c('cook', 'Help the wounded cook and ask about an escape', 'Will', 10, 'He presses a dressing into your hand and tells you of the drain.', 'You bind the wound, but he cannot speak through the pain.', { flag: 'bandage', next: 'crossroads' }),
      c('pantry', 'Follow the footprints into the pantry', 'Perception', 9, 'You find a frightened child and bring her with you.', 'The pantry is empty except for spilled grain.', { flag: 'child', next: 'crossroads' }),
      c('flour', 'Scatter flour near the shutter to reveal movement', 'Intellect', 10, 'A heavy shape passes outside, leaving deep tracks. You avoid the shutter.', 'The bag tears; a pale cloud briefly blinds you.', { flag: 'clue', next: 'crossroads' }),
      c('knife', 'Take a carving knife and leave by the servants’ door', 'Agility', 8, 'You take the knife and reach the hall.', 'The knife is blunt and the handle breaks.', { flag: 'weapon', next: 'crossroads' }),
      c('water', 'Drink and rest briefly beside the barrel', 'Endurance', 8, 'The water clears your throat and steadies you.', 'The water is fouled; you spit it out.', { flag: 'rested', next: 'crossroads' }),
      c('shutter', 'Look through a crack in the shutters', 'Perception', 10, 'You glimpse an armored creature dragging itself from a fissure.', 'Smoke hides the yard, but something scratches the stone outside.', { flag: 'clue', next: 'crossroads' }),
      c('child', 'Ask Ilen whether anyone is missing', 'Social', 8, 'She calls for her daughter. You find the child hiding in the pantry.', 'No one answers Ilen’s calls.', { flag: 'child', next: 'crossroads', requires: { flag: 'ilen' } })
    ]
  },
  cellar: {
    title: 'Below the hearth',
    text: 'Cold water laps at your ankles. Shelves lean against the cellar wall, and a narrow drain disappears beneath an iron grate. A prisoner in a torn coat grips the bars of a nearby cell; he says the grate leads outside, but something moves in the water.',
    options: [
      c('prisoner', 'Ask the prisoner how to open the grate', 'Social', 9, 'He shows you a hidden release and asks you to free him.', 'He demands freedom before he will tell you anything.', { flag: 'drain', next: 'cellarGate' }),
      c('bars', 'Bend the cell latch and free the prisoner', 'Strength', 11, 'The latch gives. The prisoner introduces himself as Tomas.', 'The rusted latch cuts your hand but holds.', { flag: 'tomas', damage: 1, next: 'cellarGate' }),
      c('inspect', 'Inspect the grate and water for movement', 'Perception', 10, 'You spot a pale eel beneath the grate and a release lever above the waterline.', 'The ripples vanish before you locate their source.', { flag: 'drain', next: 'cellarGate' }),
      c('shelves', 'Search the shelves for useful tools', 'Intellect', 9, 'You find a length of rope.', 'Only rotten sacks remain.', { flag: 'rope', next: 'cellarGate' }),
      c('return', 'Leave the prisoner and return upstairs', 'Agility', 8, 'You climb back into the hall.', 'A stair breaks underfoot and bruises your leg.', { damage: 1, next: 'crossroads' }),
      c('key', 'Try the tower key on the prisoner’s cell', 'Intellect', 8, 'The key turns. Tomas steps out and offers to guide you.', 'The key sticks; Tomas remains trapped.', { flag: 'tomas', next: 'cellarGate', requires: { flag: 'key' } }),
      c('dark', 'Use night sight to trace the movement in the water', 'Perception', 8, 'You spot the eel and the lever that opens the grate.', 'A wave of black silt hides the creature.', { flag: 'drain', next: 'cellarGate', requires: { trait: 'Night Sight' } })
    ]
  },
  cellarGate: {
    title: 'The drowned passage',
    text: 'The drain’s iron grate stands between you and the darkness beneath the wall. The water shifts around your boots. From above comes a sound like stone grinding against stone.',
    options: [
      c('lever', 'Pull the release lever and crawl through the drain', 'Agility', 12, 'You crawl through, leaving the fortress behind.', 'A pale eel strikes your leg. You pull back, bleeding.', { ending: 'drain', damage: 3, failNext: 'crossroads', requires: { flag: 'drain' } }),
      c('force', 'Force the grate and plunge into the passage', 'Strength', 14, 'The grate tears free. You reach the stream outside.', 'The grate holds and the eel bites your hand.', { ending: 'drain', damage: 3, failNext: 'crossroads' }),
      c('tomas', 'Ask Tomas to distract the eel while you open the grate', 'Social', 10, 'Tomas draws it away. Together you escape beneath the wall.', 'The eel lunges at Tomas; you drag him back toward the stairs.', { ending: 'tomas', damage: 2, failNext: 'crossroads', requires: { flag: 'tomas' } }),
      c('rope', 'Tie the rope to the grate and pull from the stairs', 'Strength', 11, 'The grate comes loose without drawing you into the water. You crawl outside.', 'The rope slips loose; you retreat upstairs.', { ending: 'drain', failNext: 'crossroads', requires: { flag: 'rope' } }),
      c('leave', 'Abandon the drain and return to the hall', 'Agility', 8, 'You climb out of the cellar.', 'A loose stone strikes your back.', { damage: 1, next: 'crossroads' }),
      c('wait', 'Wait and watch the water for a safe opening', 'Perception', 11, 'The eel disappears down a side channel. You squeeze through the grate and escape.', 'The eel returns as you reach for the grate; you retreat.', { ending: 'drain', failNext: 'crossroads' })
    ]
  },
  crossroads: {
    title: 'The sealed hall',
    text: 'In a vaulted hall, a wounded guard sits against a pillar. Scratching comes from behind a sealed stone door ringed by black marks. To one side a stair climbs to the watchtower; ahead, a courtyard glows red through the smoke.',
    options: [
      c('marks', 'Inspect the marks around the sealed door', 'Intellect', 11, 'The creature was sealed inside the fortress, not sent by the attackers.', 'The marks mean nothing to you before the scratching grows louder.', { flag: 'clue', next: 'tower' }),
      c('guard', 'Treat the guard and ask about the tower', 'Will', 10, 'He gives you a dressing and explains the tower signal.', 'You help as best you can, but he falls unconscious.', { flag: 'bandage', next: 'tower' }),
      c('spear', 'Ask the guard for his spare spear', 'Social', 10, 'He gives you the weapon and points toward the courtyard.', 'He refuses to part with it.', { flag: 'weapon', next: 'courtyard' }),
      c('tower', 'Climb the watchtower stairs', 'Endurance', 9, 'You reach the tower landing before another impact.', 'You stumble on the steps and bruise your knee.', { damage: 1, next: 'tower' }),
      c('yard', 'Go straight to the courtyard', 'Agility', 9, 'You hurry toward the outer gate.', 'Falling grit slows you on the way.', { next: 'courtyard' }),
      c('door', 'Brace the sealed door with a fallen bench', 'Strength', 11, 'The bench wedges beneath the handles as the stone shakes.', 'The bench splinters under the pressure.', { flag: 'brace', next: 'courtyard' }),
      c('key', 'Try the tower key on a locked side door', 'Intellect', 8, 'The door opens onto the watchtower stair.', 'The key turns but the swollen door sticks.', { flag: 'towerKey', next: 'tower', requires: { flag: 'key' } })
    ]
  },
  tower: {
    title: 'The watchtower',
    text: 'At the tower landing, a signal brazier overlooks the courtyard and the fields beyond. A chain controls the portcullis. Below, a fissure opens in the courtyard stones, and guards shout for civilians to run.',
    options: [
      c('signal', 'Light the signal brazier to call for help', 'Intellect', 10, 'The fire catches. A distant answering light appears beyond the fields.', 'The wet kindling smolders without a flame.', { flag: 'signal', next: 'courtyard' }),
      c('chain', 'Raise the portcullis using the chain', 'Strength', 11, 'The gate rises; the escape route is clearer.', 'The chain slips through your hands.', { flag: 'gateOpen', next: 'courtyard' }),
      c('scout', 'Watch the courtyard and identify a safe route', 'Perception', 10, 'You spot a narrow walkway above the courtyard.', 'Smoke obscures the walkway.', { flag: 'walkway', next: 'courtyard' }),
      c('rope', 'Secure a rope to descend the outer wall', 'Intellect', 10, 'You secure the rope and descend beyond the wall.', 'The anchor gives way; you catch the ledge and return inside.', { ending: 'rope', failNext: 'courtyard', requires: { flag: 'rope' } }),
      c('warn', 'Shout a warning to the guards below', 'Social', 10, 'Several guards move civilians away from the fissure.', 'The noise of the siege drowns you out.', { flag: 'warned', next: 'courtyard' }),
      c('descend', 'Hurry down to the courtyard', 'Agility', 8, 'You descend before the tower shakes again.', 'You catch your sleeve and stumble.', { damage: 1, next: 'courtyard' })
    ]
  },
  courtyard: {
    title: 'The creature in the courtyard',
    text: 'A bone-and-soot creature tears free of the fissure. A guard called Mara rushes it; one blow kills her beside the breach. Survivors scatter toward the outer gate. The creature stands between you and them, its body protected by a hard shell, its head and legs exposed.',
    options: [
      c('sneak', 'Slip behind the creature toward the outer gate', 'Agility', 12, 'You cross behind the creature without drawing its attention.', 'It clips you as you scramble past.', { flag: 'sneaked', damage: 3, next: 'gate' }),
      c('lead', 'Gather survivors and lead them along the wall', 'Social', 12, 'A group follows you to the outer gate.', 'Panic breaks the group apart and you are hurt in the crush.', { flag: 'rescued', damage: 2, next: 'gate' }),
      c('block', 'Drop loose masonry between the creature and the survivors', 'Strength', 12, 'The falling masonry blocks its path.', 'Stone falls toward you instead.', { flag: 'blocked', damage: 3, next: 'gate' }),
      c('lure', 'Throw a stone to draw the creature away from the gate', 'Agility', 11, 'It turns toward the noise, giving you room to pass.', 'It spots you and strikes as you retreat.', { flag: 'lured', damage: 3, next: 'gate' }),
      c('study', 'Study its movement before crossing', 'Perception', 11, 'You identify a pause in its stride and reach the gate.', 'It lunges before you can move.', { flag: 'observed', damage: 2, next: 'gate' }),
      c('fight', 'Fight the creature to clear the way', 'Strength', 14, 'You confront the creature.', 'The creature closes in.', { combat: true, next: 'gate' }),
      c('walkway', 'Cross above the yard on the narrow walkway', 'Agility', 10, 'The walkway takes you over the creature and down to the gate.', 'A rotten board breaks; you fall and limp to the gate.', { flag: 'sneaked', damage: 2, next: 'gate', requires: { flag: 'walkway' } }),
      c('weapon', 'Strike the creature’s exposed leg with your weapon', 'Agility', 12, 'You wound its leg and escape while it struggles.', 'The blow glances off its shell and it strikes back.', { flag: 'blocked', damage: 3, next: 'gate', requires: { flag: 'weapon' } }),
      c('brace', 'Draw the creature back toward the braced chamber', 'Intellect', 11, 'The creature forces the wedged door; falling stone traps it inside.', 'The bench breaks too soon, and you flee its pursuit.', { flag: 'blocked', damage: 2, next: 'gate', requires: { flag: 'brace' } })
    ]
  },
  gate: {
    title: 'The fall',
    text: 'The outer wall shakes. Stones tumble around the gate, whose timbers bow inward. Through the opening a road leads away from the fortress; cries echo behind you as the walls begin to fail.',
    options: [
      c('run', 'Run through the gate alone', 'Agility', 11, 'You reach the road as the wall collapses.', 'A falling stone catches you beneath the gate.', { ending: 'alone', lethal: true }),
      c('rescue', 'Return for survivors still trapped in the yard', 'Will', 13, 'You guide survivors through the gate before the wall falls.', 'The wall collapses before you can lead them out.', { ending: 'rescue', lethal: true }),
      c('hold', 'Hold the gate for others, then make your escape', 'Endurance', 14, 'The last survivors pass you; you follow as the gate falls.', 'The collapsing gate catches you.', { ending: 'lastOut', lethal: true }),
      c('climb', 'Climb the broken wall and jump clear', 'Agility', 13, 'You land beyond the wall, battered but alive.', 'The broken stones give way beneath you.', { ending: 'wall', lethal: true }),
      c('cover', 'Shelter beneath the gatehouse arch until the collapse passes', 'Intellect', 13, 'The arch holds. You emerge into a field of rubble.', 'The arch breaks under the weight of the wall.', { ending: 'shelter', lethal: true }),
      c('road', 'Follow the marked drainage route out of the fortress', 'Perception', 10, 'The route takes you safely to the stream beyond the wall.', 'The passage is blocked by falling stone.', { ending: 'route', lethal: true, requires: { flag: 'map' } }),
      c('open', 'Guide the survivors through the raised portcullis', 'Social', 10, 'The open gate lets your group reach the road together.', 'A falling beam cuts off the gate.', { ending: 'group', lethal: true, requires: { flag: 'gateOpen' } }),
      c('signal', 'Run toward the answering light beyond the fields', 'Endurance', 10, 'You reach a patrol drawn by the tower signal.', 'The gate collapses before you reach the fields.', { ending: 'patrol', lethal: true, requires: { flag: 'signal' } })
    ]
  }
};

export const endings = {
  drain: 'You escape through cold water beneath the walls. Behind you, the fortress falls into the stream.',
  tomas: 'You and Tomas emerge from the drain together. He watches the fortress collapse, then follows you toward the road.',
  rope: 'You descend the outer wall by rope and reach the fields as the tower disappears in smoke.',
  alone: 'You run alone into the fields. Behind you, the fortress vanishes beneath a cloud of dust.',
  rescue: 'You lead survivors to the road. They gather around you as the fortress falls.',
  lastOut: 'You hold the gate long enough for others to escape, then stagger clear at the last moment.',
  wall: 'You leap from the breaking wall and lie in the grass while stones rain down behind you.',
  shelter: 'The gatehouse arch holds. You crawl from the rubble after the fall, shaken but alive.',
  route: 'The marked passage takes you beneath the wall and out beside the stream.',
  group: 'You guide your group through the raised gate, carrying the wounded toward safety.',
  patrol: 'A patrol finds you in the fields, following the signal you lit in the tower.'
};

export function availableChoices(world) {
  const scene = fortress[world.storyScene];
  if (!scene) return [];
  return scene.options.filter(option => {
    const r = option.requires;
    return !r || (!r.flag || world.flags[r.flag]) && (!r.role || world.character.role === r.role) &&
      (!r.trait || world.character.traits.some(trait => trait.name === r.trait));
  });
}

export function fortressDescription(world) {
  const scene = fortress[world.storyScene];
  if (!scene) return '';
  let text = scene.text;
  if (world.storyScene === 'awakening') text += ` Your clothes mark this unfamiliar body as a ${world.character.role}.`;
  if (world.storyScene === 'crossroads' && world.flags.child) text += ' The child you found stays close to you.';
  if (world.storyScene === 'gate') {
    if (world.flags.creatureDefeated) text += ' Looking back, you see the creature lying motionless beside Mara.';
    else if (world.flags.blocked) text += ' The creature struggles behind the obstruction; Mara’s body lies near the breach.';
    else text += ' Looking back, you can still see the creature in the courtyard near Mara’s body. Smoke hides the far side of the yard.';
    if (world.flags.rescued) text += ' Some of the survivors you helped are making their way toward the gate.';
  }
  return text;
}
