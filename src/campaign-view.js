import { campaignChoices, campaignScene, calendar, trialFor } from './campaign.js';
import { modifier } from './progression.js';

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const btn = (label, action, attrs = '') => `<button data-action="${action}" ${attrs}>${esc(label)}</button>`;

export function campaignKey(world) {
  const s = world.campaign;
  return `campaign:${s.stage}:${s.trialId}:${s.step}:${s.region || ''}:${world.phase}:${!!world.pendingAttack}`;
}
export function campaignView(world, page, favoritesOnly) {
  const c = world.character, s = world.campaign;
  const scene = campaignScene(world);
  const choices = campaignChoices(world);
  const favorites = world.favorites?.[campaignKey(world)] || [];
  const filtered = favoritesOnly ? choices.filter(option => favorites.includes(option.id)) : choices;
  const pages = Math.max(1, Math.ceil(filtered.length / 5));
  page = Math.max(0, Math.min(page, pages - 1));
  const visible = filtered.slice(page * 5, page * 5 + 5);
  const aspect = c.aspect;
  const sidebar = `<section class="panel"><h3>${esc(c.name)}</h3>
    <p>${esc(c.gender || '')} · Age ${c.age} · ${esc(c.background)}<br>${esc(c.personality)}</p>
    <p><strong>${esc(c.rank === 'Dormant' ? 'Sleeper (Dormant)' : c.rank)}</strong></p>
    <p>Health ${c.health}/${c.maxHealth}<br>Stamina ${c.stamina}/${c.maxStamina}<br>
    ${c.maxEssence ? `Essence ${c.essence}/${c.maxEssence}` : 'Essence unavailable'}</p>
    <p>Credits ${s.credits} · Harvested cores ${s.cores}</p>
    ${c.soul ? `<p>Soul fragments ${c.soul.fragments}/${c.soul.capacity}<br>Soul cores ${c.soul.cores}</p>` : ''}
    ${s.prepared ? `<p>Prepared: +${s.prepared.amount} on next ${esc(s.prepared.stat)} check.</p>` : ''}
    <details><summary>Spell Runes: Aspect and Flaw</summary>${aspect ? `<h3>${esc(aspect.name)}</h3>
      <p>${esc(aspect.rank)} · ${esc(aspect.category)}</p><p>${esc(aspect.detail)}</p>
      <p><strong>Flaw: ${esc(aspect.flaw.name)}</strong><br>${esc(aspect.flaw.detail)}</p>` :
      '<p>No active Aspect has been assigned. Survive your First Nightmare.</p>'}</details>
    <details><summary>Numerical attributes and roll modifiers</summary><ul>${Object.entries(c.attributes).map(([name, value]) => `<li>${name}: ${value} (${modifier(c, name) >= 0 ? '+' : ''}${modifier(c, name)} on checks)</li>`).join('')}</ul></details>
    <details><summary>Spell Attributes (${c.traits.length})</summary><ul>${c.traits.map(trait => `<li><strong>${esc(trait.name)}</strong>: ${esc(trait.detail)}</li>`).join('')}</ul></details>
    <details><summary>Equipment and Memories</summary><p>${world.flags.weapon ? 'Weapon: spear.' : 'No mundane weapon acquired.'} ${world.flags.bandage ? 'Field dressing available.' : 'No field dressing.'}</p>
      ${c.hasMemory ? '<p>Family charm: a keepsake without an active effect in this playtest.</p>' : ''}
      <ul>${(c.memories || []).map(memory => `<li>${esc(memory.name)}: ${esc(memory.detail)}</li>`).join('')}</ul></details>
    <details><summary>World journal</summary><ul>${(world.legacyMilestones || []).concat(s.milestones).map(text => `<li>${esc(text)}</li>`).join('')}</ul></details>
    </section>`;
  const content = `<div class="layout"><div><section class="panel">
    <span class="eyebrow">${esc(calendar(world))} · ${esc(s.stage)}</span>
    <h2>${esc(scene.title)}</h2><p>${esc(scene.text)}</p>
    ${world.phase === 'dead' ? btn('Create another character in this world', 'successor') : ''}
    ${s.stage === 'trial' ? `<p class="muted">Trial rank: ${world.trialRank}. ${s.step < trialFor(world).stages.length ? `Decision ${s.step + 1} of ${trialFor(world).stages.length}, followed by an ending decision.` : 'Only endings supported by your achievements are shown.'}</p>` : ''}
    <div class="row">${btn(favoritesOnly ? 'All choices' : `Favorites (${favorites.length})`, 'favorites-view')}
      <span class="muted">Page ${page + 1}/${pages} · ${filtered.length} choices</span></div>
    <div class="choices">${visible.length ? visible.map(option => `<div class="choice-row"><button data-action="campaign-choice" data-id="${esc(option.id)}">
      ${esc(option.label)}${option.detail ? `<small class="choice-detail">${esc(option.detail)}</small>` : ''}</button>
      ${btn(favorites.includes(option.id) ? '★' : '☆', 'campaign-favorite', `data-id="${esc(option.id)}" aria-label="${favorites.includes(option.id) ? 'Remove' : 'Add'} favorite: ${esc(option.label)}"`)}
      </div>`).join('') : '<p>No favorites here yet. Select All choices to add some.</p>'}</div>
    <div class="row pagination">${btn('Previous', 'page-prev', page ? '' : 'disabled')}${btn('Next', 'page-next', page < pages - 1 ? '' : 'disabled')}</div>
    </section><section class="panel"><h3>Recent events</h3><ol>${world.log.slice(0, 10).map(text => `<li>${esc(text)}</li>`).join('')}</ol>
    <details><summary>Full recent history</summary><ol>${world.log.map(text => `<li>${esc(text)}</li>`).join('')}</ol></details></section></div>
    <aside>${sidebar}<section class="panel"><div class="choices">
    ${world.mode === 'sleeper' ? btn('Save world', 'save') + btn('Reload last save', 'reload') : '<p class="muted">Nightmare mode saves after every action.</p>'}
    ${btn('World menu', 'menu')}</div></section></aside></div>`;
  return { html: content, page };
}
