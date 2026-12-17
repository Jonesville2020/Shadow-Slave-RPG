import { stats, backgroundsList, scenes, createCharacter, movePoint, startWorld, choose, attack, defend, retreat, criticalAction } from './engine.js';

const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const status = document.querySelector('#status');
const key = slot => `fortress-of-ash-v1-${slot}`;
let world = null;
let draft = null;
let selectedSlot = null;
let replacing = false;
let screen = 'menu';
let message = '';
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const button = (text, action, extra = '') => `<button data-action="${action}" ${extra}>${esc(text)}</button>`;

function read(slot) {
  const raw = localStorage.getItem(key(slot));
  if (!raw) return null;
  const result = JSON.parse(raw);
  if (result.version !== 1 || !result.character || !result.phase) throw new Error(`Save slot ${slot} is invalid or from an unsupported version.`);
  return result;
}
function save() {
  localStorage.setItem(key(world.slot), JSON.stringify(world));
  message = world.mode === 'nightmare' ? '' : 'World saved to this browser.';
}
function changed() {
  if (world.mode === 'nightmare') save();
}
function render() {
  notice.textContent = message;
  status.textContent = world ? `${world.mode === 'nightmare' ? 'Nightmare' : 'Sleeper'} · ${world.minutes.toFixed(1)} min` : '';
  if (screen === 'menu') return menu();
  if (screen === 'questionnaire') return questionnaire();
  if (screen === 'draft') return draftScreen();
  if (screen === 'game') return game();
}
function menu() {
  const slots = [
    { id: 0, name: 'Nightmare', description: 'Continuous saving; the Spell assigns the trial difficulty.' },
    { id: 1, name: 'Sleeper I', description: 'One manual save; choose trial difficulty.' },
    { id: 2, name: 'Sleeper II', description: 'One manual save; choose trial difficulty.' }
  ];
  app.innerHTML = `<section class="panel"><h2>Choose a world</h2><p>Survive a First Nightmare in a fortress under siege. Your choices, resources, and luck determine what happens.</p>
    <p class="muted">Prototype: one trial and three possible Aspects. Four authored choices per scene; local AI, free-form actions, multiple characters, and the wider world are not available yet. Saves are stored only in this browser.</p></section>
    ${slots.map(slot => {
      let existing;
      try { existing = read(slot.id); } catch (error) { existing = { invalid: error.message }; }
      return `<section class="panel"><h3>${slot.name}</h3><p>${slot.description}</p><p class="muted">${existing ? existing.invalid ? esc(existing.invalid) : `${esc(existing.character.name)} · ${esc(existing.phase)} · ${existing.minutes.toFixed(1)} min` : 'Empty slot'}</p><div class="row">
        ${existing && !existing.invalid ? button('Continue', 'load', `data-slot="${slot.id}"`) : ''}
        ${button(existing ? 'Start new world (replaces save)' : 'Start new world', 'new', `data-slot="${slot.id}" class="primary"`)}</div></section>`;
    }).join('')}`;
}
function questionnaire() {
  app.innerHTML = `<section class="panel"><h2>Create a character</h2><p>Family, age, Fate, First Nightmare role, Spell Attributes and initial stats are generated. Your answers influence your stats.</p>
    <form id="character-form"><label for="name">Name</label><input id="name" name="name" maxlength="60" required>
    <label for="background">What best describes your background?</label><select id="background" name="background">${backgroundsList.map(x => `<option>${x}</option>`).join('')}</select>
    <label for="personality">How would you describe your personality?</label><input id="personality" name="personality" maxlength="100" required placeholder="e.g. cautious but loyal">
    ${selectedSlot !== 0 ? '<label for="difficulty">First Nightmare rank</label><select id="difficulty" name="difficulty"><option>Dormant</option><option>Awakened</option><option>Fallen</option></select><p class="muted">Higher ranks increase check difficulty in this prototype; rewards are not guaranteed.</p>' : ''}
    <p><button class="primary" type="submit">Generate character</button> ${button('Back', 'menu', 'type="button"')}</p></form></section>`;
}
function draftScreen() {
  app.innerHTML = `<section class="panel"><h2>${esc(draft.name)}</h2><p>Age ${draft.age} · ${esc(draft.family)} · ${esc(draft.background)} · ${esc(draft.personality)}</p>
    <p>${draft.hasMemory ? 'Your family entrusted you with a simple charm Memory.' : 'You begin without a family Memory.'}</p>
    <h3>Numerical attributes</h3><p>${draft.points} total points · ${4 - draft.adjustments} point moves remaining. Each score is between 0 and 100.</p>
    <div class="stats">${stats.map(s => `<div class="stat"><span>${s}</span><strong>${draft.attributes[s]}</strong></div>`).join('')}</div>
    <div class="row"><label for="from">Move one point from</label><select id="from">${stats.map(s => `<option>${s}</option>`).join('')}</select><label for="to">to</label><select id="to">${stats.map(s => `<option>${s}</option>`).join('')}</select>${button('Move point', 'move')}</div>
    <p class="muted">Fate is hidden and cannot be adjusted. Spell Attributes and your trial role are revealed on entering the Nightmare.</p>
    <div class="row">${button('Enter the First Nightmare', 'begin', 'class="primary"')} ${button('Back', 'menu')}</div></section>`;
}
function game() {
  const c = world.character;
  let content = '';
  if (world.phase === 'scene') {
    const scene = scenes[world.scene];
    content = `<h2>${esc(scene.title)}</h2><p>${esc(scene.text)}</p><div class="choices">${scene.options.map((o, i) => button(o.label, 'choice', `data-index="${i}"`)).join('')}</div>
      <p class="muted">Free-form actions and the local AI interpreter are planned, but are not available in this prototype.</p>`;
  } else if (world.phase === 'combat') {
    content = `<h2>The creature</h2><p>The bone-and-soot creature faces you. Its shell protects its body; its head and legs are exposed.${world.enemy.legWounded ? ' Its leg is wounded.' : ''}</p>
      ${world.pendingAttack ? `<p>It strikes. Choose a reaction:</p><div class="choices">${button('Dodge (2 stamina)', 'defend', `data-kind="dodge" ${c.stamina < 2 ? 'disabled' : ''}`)} ${button('Block (2 stamina)', 'defend', `data-kind="block" ${c.stamina < 2 ? 'disabled' : ''}`)} ${button('Take the hit', 'defend', 'data-kind="none"')}</div>` :
        `<p>Choose your attack target or attempt to retreat.</p><div class="choices">${button('Attack its armored body', 'attack', 'data-kind="body"')} ${button('Aim for its head (harder)', 'attack', 'data-kind="head"')} ${button('Aim for its leg', 'attack', 'data-kind="leg"')} ${button('Retreat', 'retreat')}</div>`}`;
  } else if (world.phase === 'critical') {
    content = `<h2 class="danger">Critically injured</h2><p>You have ${world.critical} turns before your wounds become fatal.</p><div class="choices">${world.flags.bandage ? button('Use your field dressing', 'critical', 'data-kind="bandage"') : ''}${button('Try to endure and stabilize', 'critical', 'data-kind="endure"')}</div>`;
  } else if (world.phase === 'dead') {
    content = `<h2 class="danger">Your story ends</h2><p>${esc(c.name)} has died. In Nightmare mode the death is saved automatically; Sleeper mode can reload its last manual save.</p>${button('Create another character in this world', 'successor')}`;
  } else {
    content = `<h2 class="good">The Spell’s appraisal</h2><p>You survived the fall. ${world.flags.rescued || world.flags.helped ? 'The Spell remembers those you helped. ' : ''}${world.flags.creatureDefeated ? 'It remembers the creature you defeated. ' : ''}${world.flags.clue ? 'It remembers what you discovered. ' : ''}Your choices have shaped your story.</p>
      <p>You are now a <strong>Sleeper</strong>. Your Aspect is <strong>${esc(c.aspect.name)}</strong>: ${esc(c.aspect.detail)}</p><p><strong>Flaw:</strong> ${esc(c.flaw)}</p>
      <p class="muted">The prototype ends here. The Dream Realm, later advancement, and ongoing world are planned but not yet implemented.</p>`;
  }
  app.innerHTML = `<div class="layout"><div><section class="panel">${content}</section><section class="panel"><h3>Recent events</h3><ul>${world.log.slice(0, 8).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section></div>
    <aside><section class="panel"><h3>${esc(c.name)}</h3><p>${esc(c.rank)} · ${esc(c.role)} · age ${c.age}</p><p>Health: ${c.health}/${c.maxHealth}<br>Stamina: ${c.stamina}/${c.maxStamina}<br>Essence: unavailable</p>
    <h3>Attributes</h3><div class="stats">${stats.map(s => `<div class="stat"><span>${s}</span><strong>${c.attributes[s]}</strong></div>`).join('')}</div>
    <h3>Spell Attributes</h3><p class="muted">These traits are descriptive in this prototype.</p><ul>${c.traits.map(t => `<li><strong>${esc(t.name)}</strong>: ${esc(t.detail)}</li>`).join('')}</ul>
    ${c.hasMemory ? '<p>Family Memory: a simple charm.</p>' : ''}${world.flags.reward ? '<p>Memory: a faintly glowing charm.</p>' : ''}${world.flags.weapon ? '<p>Equipment: spear</p>' : ''}${world.flags.bandage ? '<p>Equipment: field dressing</p>' : ''}
    </section><section class="panel"><div class="choices">${world.mode === 'sleeper' ? button('Save world', 'save') + button('Reload last save', 'reload') : ''}${button('World menu', 'menu')}</div></section></aside></div>`;
}
function run(action) {
  try { action(); } catch (error) { message = `Unable to complete that action: ${error.message}`; }
  render();
}
app.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id !== 'character-form') return;
  run(() => {
    const data = new FormData(event.target);
    draft = createCharacter(data.get('name'), data.get('background'), data.get('personality'));
    draft.difficulty = data.get('difficulty') || 'Dormant';
    screen = 'draft'; message = '';
  });
});
app.addEventListener('click', event => {
  const el = event.target.closest('button[data-action]');
  if (!el) return;
  run(() => {
    const action = el.dataset.action;
    if (action === 'menu') {
      if (world?.mode === 'sleeper' && screen === 'game' && !confirm('Unsaved progress will be lost. Return to the menu?')) return;
      world = null; screen = 'menu'; message = '';
    } else if (action === 'new') {
      const slot = Number(el.dataset.slot);
      if (localStorage.getItem(key(slot)) && !confirm('This will replace the existing world in this slot. Continue?')) return;
      selectedSlot = slot; replacing = true; world = null; screen = 'questionnaire'; message = '';
    } else if (action === 'load') {
      world = read(Number(el.dataset.slot)); screen = 'game'; message = '';
    } else if (action === 'move') {
      message = movePoint(draft, document.querySelector('#from').value, document.querySelector('#to').value) ? '' : 'Choose different attributes, with a point available and moves remaining.';
    } else if (action === 'begin') {
      const old = world;
      world = startWorld(selectedSlot === 0 ? 'nightmare' : 'sleeper', selectedSlot, draft, draft.difficulty);
      if (old) { world.minutes = old.minutes; world.deaths = old.deaths; }
      if (replacing) { localStorage.removeItem(key(selectedSlot)); replacing = false; }
      screen = 'game'; message = world.mode === 'sleeper' ? 'Save manually to create a restore point.' : '';
      changed();
    } else if (action === 'successor') {
      selectedSlot = world.slot; replacing = false; screen = 'questionnaire'; message = 'Create a new character in the same world.';
    } else if (action === 'save') save();
    else if (action === 'reload') {
      if (!confirm('Discard unsaved progress and reload the last manual save?')) return;
      const saved = read(world.slot);
      if (!saved) throw new Error('There is no manual save yet.');
      world = saved; message = 'Last manual save restored.';
    } else {
      message = '';
      if (action === 'choice') choose(world, Number(el.dataset.index));
      else if (action === 'attack') attack(world, el.dataset.kind);
      else if (action === 'defend') defend(world, el.dataset.kind);
      else if (action === 'retreat') retreat(world);
      else if (action === 'critical') criticalAction(world, el.dataset.kind);
      changed();
    }
  });
});
render();
