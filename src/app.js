import { stats, scenes, createRandomCharacter, sceneDescription, movePoint, startWorld, choose, chooseFortress, toggleFavorite, attack, defend, retreat, criticalAction } from './engine.js';
import { fortress, availableChoices, endings } from './fortress.js';
import { interpretAction, localEndpoint, onlineEndpoint } from './ai.js';
import { beginCampaign, campaignAct, campaignChoices } from './campaign.js';
import { campaignView, campaignKey } from './campaign-view.js';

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
let proposal = null;
let aiBusy = false;
let actionDraft = '';
let browserAiAccepted = false;
let choicePage = 0;
let favoritesOnly = false;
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
  app.innerHTML = `<section class="panel"><h2>Choose a world</h2><p>Survive an assigned First Nightmare, then build your own story across the waking world and Dream Realm. Your choices, resources, and luck determine what happens.</p>
    <p class="muted">World playtest: 12 assigned First Nightmares, 12 endings each, 100 Aspects, 200 Spell Attributes, and six Dream Realm starts. Survive, prepare in Haven, and face the winter solstice. Older saves keep their original fortress story. Saves are stored only in this browser.</p></section>
    ${slots.map(slot => {
      let existing;
      try { existing = read(slot.id); } catch (error) { existing = { invalid: error.message }; }
      return `<section class="panel"><h3>${slot.name}</h3><p>${slot.description}</p><p class="muted">${existing ? existing.invalid ? esc(existing.invalid) : `${esc(existing.character.name)} · ${esc(existing.phase)} · ${existing.minutes.toFixed(1)} min` : 'Empty slot'}</p><div class="row">
        ${existing && !existing.invalid ? button('Continue', 'load', `data-slot="${slot.id}"`) : ''}
        ${button(existing ? 'Start new world (replaces save)' : 'Start new world', 'new', `data-slot="${slot.id}" class="primary"`)}</div></section>`;
    }).join('')}`;
}
function questionnaire() {
  app.innerHTML = `<section class="panel"><h2>Create a character</h2><p>Choose your character's gender. Name, background, personality, family, age, Fate, First Nightmare role, Spell Attributes and initial stats are randomly generated.</p>
    <form id="character-form">
    <label for="gender">Gender</label><select id="gender" name="gender" required><option value="" selected disabled>Choose one</option><option value="male">Male</option><option value="female">Female</option></select>
    ${selectedSlot !== 0 ? '<label for="difficulty">First Nightmare rank</label><select id="difficulty" name="difficulty"><option>Dormant</option><option>Awakened</option><option>Fallen</option></select><p class="muted">Higher ranks increase check difficulty in this prototype; rewards are not guaranteed.</p>' : ''}
    <p><button class="primary" type="submit">Generate character</button> ${button('Back', 'menu', 'type="button"')}</p></form></section>`;
}
function draftScreen() {
  app.innerHTML = `<section class="panel"><h2>${esc(draft.name)}</h2><p>Age ${draft.age} · ${esc(draft.gender)} · ${esc(draft.family)} · ${esc(draft.background)} · ${esc(draft.personality)}</p>
    <p>${draft.hasMemory ? 'Your family entrusted you with a simple charm Memory.' : 'You begin without a family Memory.'}</p>
    <h3>Numerical attributes</h3><p>${draft.points} total points · ${4 - draft.adjustments} point moves remaining. Each score is between 0 and 100.</p>
    <div class="stats">${stats.map(s => `<div class="stat"><span>${s}</span><strong>${draft.attributes[s]}</strong></div>`).join('')}</div>
    <div class="row"><label for="from">Move one point from</label><select id="from">${stats.map(s => `<option>${s}</option>`).join('')}</select><label for="to">to</label><select id="to">${stats.map(s => `<option>${s}</option>`).join('')}</select>${button('Move point', 'move')}</div>
    <p class="muted">Fate is hidden and cannot be adjusted. Spell Attributes and your trial role are revealed on entering the Nightmare.</p>
    <div class="row">${button('Enter the First Nightmare', 'begin', 'class="primary"')} ${button('Back', 'menu')}</div></section>`;
}
function game() {
  if (world.campaign) {
    const view = campaignView(world, choicePage, favoritesOnly);
    choicePage = view.page;
    app.innerHTML = view.html;
    return;
  }
  const c = world.character;
  let content = '';
  if (world.phase === 'scene' && world.storyScene) {
    const scene = fortress[world.storyScene];
    if (!scene) throw new Error('This saved story location is unavailable.');
    const favorites = world.favorites?.[world.storyScene] || [];
    const choices = availableChoices(world);
    const shown = favoritesOnly ? choices.filter(option => favorites.includes(option.id)) : choices;
    const pages = Math.max(1, Math.ceil(shown.length / 5));
    choicePage = Math.min(choicePage, pages - 1);
    const visible = shown.slice(choicePage * 5, choicePage * 5 + 5);
    content = `<h2>${esc(scene.title)}</h2><p>${esc(sceneDescription(world))}</p>
      <p class="muted">Choose carefully: actions take time and may have lasting consequences. Some dangerous actions can be fatal.</p>
      <div class="row">${button(favoritesOnly ? 'Show all choices' : `Favorites (${favorites.length})`, 'favorites-view')}
      <span class="muted">Page ${choicePage + 1} of ${pages} · ${shown.length} ${favoritesOnly ? 'favorites' : 'available choices'}</span></div>
      <div class="choices">${visible.length ? visible.map(option => `<div class="choice-row">
        ${button(`${option.label}${option.lethal ? ' — potentially fatal' : ''}`, 'story-choice', `data-id="${esc(option.id)}"`)}
        ${button(favorites.includes(option.id) ? '★' : '☆', 'favorite', `data-id="${esc(option.id)}" aria-label="${favorites.includes(option.id) ? 'Remove favorite' : 'Add favorite'}: ${esc(option.label)}"`)}
      </div>`).join('') : '<p class="muted">No favorites for this scene yet. Show all choices to add some.</p>'}</div>
      <div class="row pagination">${button('Previous', 'page-prev', choicePage === 0 ? 'disabled' : '')}${button('Next', 'page-next', choicePage >= pages - 1 ? 'disabled' : '')}</div>`;
  } else if (world.phase === 'scene') {
    const scene = scenes[world.scene];
    const settings = aiSettings();
    content = `<h2>${esc(scene.title)}</h2><p>${esc(sceneDescription(world))}</p><div class="choices">${scene.options.map((o, i) => button(o.label, 'choice', `data-index="${i}"`)).join('')}</div>
      <form id="ai-form"><h3>Describe another action</h3><p class="muted">AI compares your idea with the four choices above. It cannot yet create new branches; an unsupported idea does not mean it is impossible in the world. Nothing happens until you confirm.</p>
      <label for="free-action">What do you attempt?</label><textarea id="free-action" name="action" maxlength="500" required rows="3" ${aiBusy ? 'disabled' : ''}>${esc(actionDraft)}</textarea>
      <details><summary>AI setup</summary><p class="muted">On-device AI is experimental. The first request downloads a model and engine (hundreds of MB); it needs WebGPU and may not work on every phone. The model runs locally; its files are downloaded from model hosts. Online AI sends your scene to a configured Cloudflare Worker and Google Gemini. Local Ollama requires an Ollama server on this device.</p>
      <label for="ai-provider">Provider</label><select id="ai-provider" name="provider"><option value="browser" ${settings.provider === 'browser' ? 'selected' : ''}>On-device (experimental)</option><option value="online" ${settings.provider === 'online' ? 'selected' : ''}>Online (Cloudflare / Gemini)</option><option value="local" ${settings.provider === 'local' ? 'selected' : ''}>Local (Ollama)</option></select>
      <label for="ai-url">Worker address or local Ollama address</label><input id="ai-url" name="url" value="${esc(settings.url)}">
      <label for="ai-model">Local Ollama model name (local mode only)</label><input id="ai-model" name="model" value="${esc(settings.model)}"></details>
      <p><button class="primary" type="submit" ${aiBusy ? 'disabled' : ''}>${aiBusy ? 'Thinking…' : 'Ask AI'}</button></p></form>
      ${proposal ? `<section class="panel"><strong>${proposal.choice === null ? 'No supported match' : 'Suggested action'}</strong><p>${esc(proposal.explanation)}</p>${proposal.choice === null ? '' : `<p>${esc(scene.options[proposal.choice].label)}</p>${button('Confirm this action', 'ai-confirm', 'class="primary"')}`}</section>` : ''}`;
  } else if (world.phase === 'combat') {
    content = `<h2>The creature</h2><p>The bone-and-soot creature faces you. Its shell protects its body; its head and legs are exposed.${world.enemy.legWounded ? ' Its leg is wounded.' : ''}</p>
      ${world.pendingAttack ? `<p>It strikes. Choose a reaction:</p><div class="choices">${button('Dodge (2 stamina)', 'defend', `data-kind="dodge" ${c.stamina < 2 ? 'disabled' : ''}`)} ${button('Block (2 stamina)', 'defend', `data-kind="block" ${c.stamina < 2 ? 'disabled' : ''}`)} ${button('Take the hit', 'defend', 'data-kind="none"')}</div>` :
        `<p>Choose your attack target or attempt to retreat.</p><div class="choices">${button('Attack its armored body', 'attack', 'data-kind="body"')} ${button('Aim for its head (harder)', 'attack', 'data-kind="head"')} ${button('Aim for its leg', 'attack', 'data-kind="leg"')} ${button('Retreat', 'retreat')}</div>`}`;
  } else if (world.phase === 'critical') {
    content = `<h2 class="danger">Critically injured</h2><p>You have ${world.critical} turns before your wounds become fatal.</p><div class="choices">${world.flags.bandage ? button('Use your field dressing', 'critical', 'data-kind="bandage"') : ''}${button('Try to endure and stabilize', 'critical', 'data-kind="endure"')}</div>`;
  } else if (world.phase === 'dead') {
    content = `<h2 class="danger">Your story ends</h2><p>${esc(c.name)} has died. In Nightmare mode the death is saved automatically; Sleeper mode can reload its last manual save.</p>${button('Create another character in this world', 'successor')}`;
  } else {
    content = `<h2 class="good">The Spell’s appraisal</h2>${world.ending && endings[world.ending] ? `<p>${esc(endings[world.ending])}</p>` : ''}<p>You survived the fall. ${world.flags.rescued || world.flags.helped ? 'The Spell remembers those you helped. ' : ''}${world.flags.creatureDefeated ? 'It remembers the creature you defeated. ' : ''}${world.flags.clue ? 'It remembers what you discovered. ' : ''}Your choices have shaped your story.</p>
      <p>You are now a <strong>Sleeper</strong>. Your Aspect is <strong>${esc(c.aspect.name)}</strong>: ${esc(c.aspect.detail)}</p><p><strong>Flaw:</strong> ${esc(c.flaw)}</p>
      <p class="muted">The prototype ends here. The Dream Realm, later advancement, and ongoing world are planned but not yet implemented.</p>`;
  }
  app.innerHTML = `<div class="layout"><div><section class="panel">${content}</section><section class="panel"><h3>Recent events</h3><ul>${world.log.slice(0, 8).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section></div>
    <aside><section class="panel"><h3>${esc(c.name)}</h3><p>${esc(c.rank)} · ${esc(c.role)} · age ${c.age}${c.gender ? ` · ${esc(c.gender)}` : ''}</p><p>Health: ${c.health}/${c.maxHealth}<br>Stamina: ${c.stamina}/${c.maxStamina}<br>Essence: unavailable</p>
    <h3>Attributes</h3><div class="stats">${stats.map(s => `<div class="stat"><span>${s}</span><strong>${c.attributes[s]}</strong></div>`).join('')}</div>
    <h3>Spell Attributes</h3><p class="muted">These traits are descriptive in this prototype.</p><ul>${c.traits.map(t => `<li><strong>${esc(t.name)}</strong>: ${esc(t.detail)}</li>`).join('')}</ul>
    ${c.hasMemory ? '<p>Family Memory: a simple charm.</p>' : ''}${world.flags.reward ? '<p>Memory: a faintly glowing charm.</p>' : ''}${world.flags.weapon ? '<p>Equipment: spear</p>' : ''}${world.flags.bandage ? '<p>Equipment: field dressing</p>' : ''}
    </section><section class="panel"><div class="choices">${world.mode === 'sleeper' ? button('Save world', 'save') + button('Reload last save', 'reload') : ''}${button('World menu', 'menu')}</div></section></aside></div>`;
}
function run(action) {
  try { action(); } catch (error) { message = `Unable to complete that action: ${error.message}`; }
  render();
}
function aiSettings() {
  return { provider: localStorage.getItem('fortress-ai-provider') || 'browser', url: localStorage.getItem('fortress-ai-url') || '', model: localStorage.getItem('fortress-ai-model') || '' };
}
app.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'ai-form') {
    const data = new FormData(event.target);
    const settings = { provider: data.get('provider'), url: data.get('url'), model: data.get('model') };
    const text = data.get('action');
    actionDraft = text;
    let before;
    try {
      if (settings.provider === 'online') onlineEndpoint(settings.url);
      else if (settings.provider === 'local') {
        localEndpoint(settings.url);
        if (!settings.model.trim()) throw new Error('Enter an installed local model name in AI setup.');
      } else if (settings.provider === 'browser') {
        if (!navigator.gpu || !globalThis.Worker) throw new Error('On-device AI requires a browser with WebGPU and web workers.');
        if (!browserAiAccepted && !confirm('On-device AI downloads hundreds of MB of model files from external hosts. Continue?')) return;
        browserAiAccepted = true;
      } else {
        throw new Error('Select a supported AI provider.');
      }
      localStorage.setItem('fortress-ai-provider', settings.provider);
      localStorage.setItem('fortress-ai-url', settings.url);
      localStorage.setItem('fortress-ai-model', settings.model);
      before = JSON.stringify(world);
    } catch (error) { message = error.message; render(); return; }
    settings.onProgress = progress => {
      if (screen === 'game' && JSON.stringify(world) === before) {
        notice.textContent = Number.isFinite(progress) ? `Preparing on-device AI: ${Math.round(progress * 100)}%` : 'Preparing on-device AI…';
      }
    };
    proposal = null; aiBusy = true; message = settings.provider === 'browser' ? 'Preparing on-device AI. This may take several minutes.' : ''; render();
    interpretAction(world, text, settings).then(result => {
      if (screen !== 'game' || JSON.stringify(world) !== before) return;
      proposal = { ...result, text, before };
      message = '';
    }).catch(error => {
      if (screen === 'game' && JSON.stringify(world) === before) message = error.message;
    }).finally(() => { aiBusy = false; render(); });
    return;
  }
  if (event.target.id !== 'character-form') return;
  run(() => {
    const data = new FormData(event.target);
    draft = createRandomCharacter(Math.random, data.get('gender'));
    draft.difficulty = data.get('difficulty') || 'Dormant';
    screen = 'draft'; message = '';
  });
});
app.addEventListener('click', event => {
  const el = event.target.closest('button[data-action]');
  if (!el) return;
  run(() => {
    const action = el.dataset.action;
    if (action !== 'ai-confirm') { proposal = null; actionDraft = ''; }
    if (action === 'campaign-choice') {
      message = '';
      campaignAct(world, el.dataset.id);
      choicePage = 0; favoritesOnly = false; changed();
    } else if (action === 'campaign-favorite') {
      const id = el.dataset.id;
      if (!campaignChoices(world).some(option => option.id === id)) throw new Error('That choice is not available.');
      const key = campaignKey(world);
      const favorites = (world.favorites ||= {})[key] ||= [];
      const index = favorites.indexOf(id);
      if (index >= 0) favorites.splice(index, 1);
      else favorites.push(id);
      changed();
    } else if (action === 'page-next') choicePage++;
    else if (action === 'page-prev') choicePage = Math.max(0, choicePage - 1);
    else if (action === 'favorites-view') { favoritesOnly = !favoritesOnly; choicePage = 0; }
    else if (action === 'favorite') {
      if (!toggleFavorite(world, el.dataset.id)) throw new Error('That choice is no longer available.');
      changed();
    } else if (action === 'story-choice') {
      if (!chooseFortress(world, el.dataset.id)) throw new Error('That choice is no longer available.');
      choicePage = 0; favoritesOnly = false; changed();
    } else if (action === 'menu') {
      if (world?.mode === 'sleeper' && screen === 'game' && !confirm('Unsaved progress will be lost. Return to the menu?')) return;
      world = null; screen = 'menu'; message = ''; choicePage = 0; favoritesOnly = false;
    } else if (action === 'new') {
      const slot = Number(el.dataset.slot);
      if (localStorage.getItem(key(slot)) && !confirm('This will replace the existing world in this slot. Continue?')) return;
      selectedSlot = slot; replacing = true; world = null; screen = 'questionnaire'; message = '';
    } else if (action === 'load') {
      world = read(Number(el.dataset.slot)); screen = 'game'; message = ''; choicePage = 0; favoritesOnly = false;
    } else if (action === 'move') {
      message = movePoint(draft, document.querySelector('#from').value, document.querySelector('#to').value) ? '' : 'Choose different attributes, with a point available and moves remaining.';
    } else if (action === 'begin') {
      const old = world;
      world = startWorld(selectedSlot === 0 ? 'nightmare' : 'sleeper', selectedSlot, draft, draft.difficulty);
      if (old) {
        world.minutes = old.minutes; world.deaths = old.deaths;
        world.legacyMilestones = [...(old.legacyMilestones || []), ...(old.campaign?.milestones || []), `${old.character.name} died at ${old.minutes.toFixed(1)} world minutes.`];
      }
      beginCampaign(world);
      if (replacing) { localStorage.removeItem(key(selectedSlot)); replacing = false; }
      screen = 'game'; message = world.mode === 'sleeper' ? 'Save manually to create a restore point.' : '';
      changed();
    } else if (action === 'successor') {
      selectedSlot = world.slot; replacing = false; screen = 'questionnaire'; message = 'Create a new character in the same world.';
    } else if (action === 'save') save();
    else if (action === 'ai-confirm') {
      if (!proposal || proposal.choice === null || proposal.before !== JSON.stringify(world)) throw new Error('The situation has changed; ask the AI again.');
      choose(world, proposal.choice); proposal = null; actionDraft = ''; changed();
    }
    else if (action === 'reload') {
      if (!confirm('Discard unsaved progress and reload the last manual save?')) return;
      const saved = read(world.slot);
      if (!saved) throw new Error('There is no manual save yet.');
      world = saved; message = 'Last manual save restored.'; choicePage = 0; favoritesOnly = false;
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
