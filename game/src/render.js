// render.js — draws every screen of Gloamledger as DOM: title, combat arena,
// branching map, rewards, shop, rest site, events, codex and run endings.
// main.js owns state and input; this file only turns state into HTML.

import { CARD_BY_ID, CARDS, cardFx, cardText } from './data-cards.js';
import { FOES, intentText } from './data-foes.js';
import { RELICS, RELIC_BY_ID, POTION_BY_ID } from './data-relics.js';
import { ACT_NAMES, MAP_LANES, MAP_ROWS, nodeById, reachableNodes } from './state.js';
import { currentMove } from './combat.js';
import { foeSvg, heroSvg, cardIcon, NODE_ICONS, NODE_NAMES } from './art.js';

export const GAME_TITLE = 'Gloamledger';
export const GAME_TAGLINE = '72 cards · 27 foes · 18 relics · 10 events · 3 acts';

const STATUS_META = [
  ['poison', 'Poison', '#7ee787'],
  ['burn', 'Burn', '#ff9e64'],
  ['weak', 'Weak', '#c0caf5'],
  ['vuln', 'Vuln', '#f7768e'],
  ['frail', 'Frail', '#bb9af7'],
  ['str', 'Str', '#ffd98a'],
  ['dex', 'Dex', '#7dcfff'],
  ['thorns', 'Thorns', '#9ece6a'],
  ['regen', 'Regen', '#73daca'],
];

export function statusChips(statuses) {
  const chips = STATUS_META
    .filter(([k]) => statuses[k] > 0)
    .map(([k, label, color]) => `<span class="chip" style="border-color:${color};color:${color}">${label} ${statuses[k]}</span>`)
    .join('');
  return chips ? `<div class="chips">${chips}</div>` : '';
}

function hpBar(hp, maxHp, cls) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls || ''}"><div class="hpfill" style="width:${pct}%"></div><span class="hptext">${hp} / ${maxHp}</span></div>`;
}

export function hudHtml(state) {
  const run = state.run;
  if (!run) return '';
  const relics = run.relics.map((r) => `<span class="relic" title="${r.name}: ${r.text}">${r.name.split(' ').map((w) => w[0]).join('')}</span>`).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    return `<button class="potion" data-action="potion" data-idx="${i}" title="${p.name}: ${p.text} (click to drink)">${p.name}</button>`;
  }).join('');
  return `<header class="hud">
    <div class="hud-left">
      <span class="hud-title">${GAME_TITLE}</span>
      <span class="hud-act">Act ${run.act} — ${ACT_NAMES[run.act - 1]}</span>
      <span class="hud-floor">Floor ${run.floor + 1}</span>
    </div>
    <div class="hud-mid">
      <span class="hud-hp">❤ ${run.hp}/${run.maxHp}</span>
      ${hpBar(run.hp, run.maxHp, 'hudbar')}
      <span class="hud-gold">◉ ${run.gold} gold</span>
      <span class="hud-deck">Deck ${run.deck.length}</span>
    </div>
    <div class="hud-right">
      <div class="relic-row" title="Relics">${relics || '<span class="relic-none">no relics yet</span>'}</div>
      <div class="potion-row">${potions}</div>
      <button class="hud-btn" data-action="deck">Deck</button>
      <button class="hud-btn" data-action="codex">Codex</button>
      <button class="hud-btn" data-action="mute">${state.muted ? 'Unmute' : 'Mute'}</button>
      <button class="hud-btn" data-action="menu">Menu</button>
    </div>
  </header>`;
}

export function cardHtml(card, opts) {
  const def = CARD_BY_ID[card.id];
  const fx = cardFx({ ...def, upgraded: card.upgraded });
  const o = opts || {};
  const playable = o.playable !== false;
  const cost = o.cost !== undefined ? o.cost : def.cost;
  const rot = o.rot || 0;
  const sel = o.selected ? ' selected' : '';
  return `<button class="card rarity-${def.rarity} type-${def.type}${playable ? '' : ' unplayable'}${sel}"
      style="transform: rotate(${rot}deg) translateY(${Math.abs(rot) * 1.6}px)"
      ${o.action ? `data-action="${o.action}" data-idx="${o.idx}"` : ''}
      title="${def.name}${card.upgraded ? '+' : ''} — ${cardText({ ...def, upgraded: card.upgraded })}">
    <span class="card-cost">${cost}</span>
    <span class="card-name">${def.name}${card.upgraded ? '+' : ''}</span>
    <span class="card-art">${cardIcon(fx, def.type)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${cardText({ ...def, upgraded: card.upgraded })}</span>
    ${o.price ? `<span class="card-price">◉ ${o.price}</span>` : ''}
    ${o.key ? `<span class="card-key">${o.key}</span>` : ''}
  </button>`;
}

function intentBadge(move) {
  if (move.kind === 'attack') {
    return `<span class="intent intent-atk" title="${intentText(move)}">⚔ ${move.dmg}${move.hits > 1 ? `×${move.hits}` : ''}</span>`;
  }
  if (move.kind === 'defend') return `<span class="intent intent-def" title="${intentText(move)}">🛡 Block ${move.block}</span>`;
  if (move.kind === 'buff') return `<span class="intent intent-buff" title="${intentText(move)}">⬆ +${move.str} Str</span>`;
  if (move.kind === 'heal') return `<span class="intent intent-heal" title="${intentText(move)}">✚ Heal ${move.heal}</span>`;
  return `<span class="intent intent-debuff" title="${intentText(move)}">☠ Curse</span>`;
}

function foeHtml(state, foe, idx) {
  const combat = state.combat;
  const move = currentMove(foe);
  const targeting = state.targeting !== null && state.targeting !== undefined;
  const deadCls = foe.dead ? ' dead' : '';
  const hitCls = state.hitFoes && state.hitFoes.includes(idx) ? ' hit' : '';
  return `<div class="foe${deadCls}${hitCls}" ${targeting && !foe.dead ? `data-action="target" data-idx="${idx}"` : ''}>
    <div class="foe-head">
      <span class="foe-name">${foe.def.name}${foe.def.elite ? ' ★' : ''}${foe.def.boss ? ' ♛' : ''}</span>
      ${foe.dead ? '<span class="intent intent-dead">silenced</span>' : intentBadge(move)}
    </div>
    <div class="foe-portrait">${foeSvg(foe, foe.def.boss ? 230 : 185)}</div>
    ${hpBar(foe.hp, foe.maxHp, 'foebar')}
    <div class="foe-sub">
      ${foe.block > 0 ? `<span class="blockbadge">🛡 ${foe.block}</span>` : ''}
      ${statusChips(foe.statuses)}
    </div>
    ${targeting && !foe.dead ? '<div class="target-hint">click to strike</div>' : ''}
  </div>`;
}

function floatersHtml(state) {
  return (state.floaters || []).map((f) => `<span class="floater ${f.cls}" style="left:${f.x}%;top:${f.y}%">${f.text}</span>`).join('');
}

function particlesHtml(state) {
  return (state.particles || []).map((p) => `<span class="particle" style="left:${p.x}%;top:${p.y}%;background:${p.color};--dx:${p.dx}px;--dy:${p.dy}px"></span>`).join('');
}

export function combatHtml(state) {
  const { run, combat } = state;
  const p = combat.player;
  const orbs = Array.from({ length: Math.max(3, p.energy) }, (_, i) => `<span class="orb${i < p.energy ? ' full' : ''}"></span>`).join('');
  const hand = combat.hand.map((card, i) => {
    const mid = (combat.hand.length - 1) / 2;
    return cardHtml(card, {
      action: 'card',
      idx: i,
      rot: (i - mid) * 4,
      playable: state.canPlayIdx(i),
      cost: state.costOf(card),
      selected: state.targeting === i,
      key: i + 1,
    });
  }).join('');
  const powers = Object.entries(p.powers).filter(([, v]) => v).map(([k, v]) => `<span class="chip power">${k}${typeof v === 'number' ? ` ${v}` : ''}</span>`).join('');
  return `<section class="screen combat ${state.shake ? 'shake' : ''}">
    <div class="arena">
      <div class="hero-panel">
        <div class="hero-head"><span class="hero-name">The Tollkeeper</span><span class="turn-badge">Turn ${combat.turn}</span></div>
        <div class="hero-portrait ${state.heroHit ? 'hit' : ''}">${heroSvg(175)}</div>
        ${hpBar(run.hp, run.maxHp, 'herobar')}
        <div class="hero-sub">
          ${p.block > 0 ? `<span class="blockbadge big">🛡 ${p.block} Block</span>` : '<span class="blockbadge none">no Block</span>'}
          <span class="energy"><span class="energy-label">Energy</span>${orbs}<span class="energy-num">${p.energy}</span></span>
        </div>
        ${statusChips(p.statuses)}
        ${powers ? `<div class="chips">${powers}</div>` : ''}
        <div class="hero-stats">Kills ${run.stats.kills} · Cards played ${run.stats.cardsPlayed} · Damage dealt ${run.stats.damageDealt}</div>
      </div>
      <div class="foes">${combat.foes.map((f, i) => foeHtml(state, f, i)).join('')}</div>
      <aside class="log-panel">
        <h3>Combat log</h3>
        ${combat.log.slice(0, 9).map((l) => `<p>${l}</p>`).join('')}
        <div class="log-help">Keys: 1–9 play card · E end turn · D deck</div>
      </aside>
    </div>
    <div class="handbar">
      <div class="piles">
        <button class="pile" data-action="pile" data-pile="draw">Draw<br><b>${combat.drawPile.length}</b></button>
        <button class="pile" data-action="pile" data-pile="discard">Discard<br><b>${combat.discard.length}</b></button>
        <button class="pile" data-action="pile" data-pile="exhaust">Exhaust<br><b>${combat.exhaust.length}</b></button>
      </div>
      <div class="hand">${hand || '<p class="empty-hand">No cards in hand — end your turn.</p>'}</div>
      <div class="turn-controls">
        ${state.targeting !== null && state.targeting !== undefined ? '<button class="btn warn" data-action="cancel-target">Cancel (Esc)</button>' : ''}
        <button class="btn end-turn" data-action="end-turn">End Turn ⏎</button>
        <div class="turn-hint">${state.targeting !== null && state.targeting !== undefined ? 'Choose a foe to strike' : 'Play cards, then end your turn'}</div>
      </div>
    </div>
    <div class="fx-layer">${floatersHtml(state)}${particlesHtml(state)}</div>
    ${state.tutorial ? tutorialHtml() : ''}
  </section>`;
}

function tutorialHtml() {
  return `<div class="overlay">
    <div class="panel tutorial">
      <h2>How to ring the Gloamledger</h2>
      <ol>
        <li><b>Energy orbs</b> pay for cards. You start each turn with 3.</li>
        <li><b>Intent badges</b> above each foe show exactly what it will do next — plan around them.</li>
        <li><b>Block</b> (🛡) absorbs damage until your next turn. <b>Poison</b> and <b>Burn</b> tick every turn; <b>Weak</b> cuts damage dealt, <b>Vulnerable</b> raises damage taken.</li>
        <li>Win fights to draft new cards, earn gold and find relics. Climb the map through <b>3 acts</b> and silence <b>The Gloamledger Itself</b>.</li>
        <li>Keys <b>1–9</b> play cards, <b>E</b> ends the turn. Click an Attack, then click a foe.</li>
      </ol>
      <button class="btn primary" data-action="tutorial-done">To battle</button>
    </div>
  </div>`;
}

export function mapHtml(state) {
  const run = state.run;
  const reach = new Set(reachableNodes(run).map((n) => n.id));
  const W = 760;
  const H = 560;
  const xFor = (lane) => 140 + lane * 240;
  const yFor = (row) => H - 60 - row * ((H - 120) / (MAP_ROWS - 1));
  let lines = '';
  for (const node of run.map.nodes) {
    for (const eid of node.edges) {
      const t = nodeById(run, eid);
      if (!t) continue;
      const active = node.id === run.nodeId && reach.has(eid);
      lines += `<line x1="${xFor(node.lane)}" y1="${yFor(node.row)}" x2="${xFor(t.lane)}" y2="${yFor(t.row)}" class="map-line${active ? ' active' : ''}"/>`;
    }
  }
  const nodes = run.map.nodes.map((node) => {
    const isReach = reach.has(node.id);
    const isHere = node.id === run.nodeId;
    const cls = `map-node type-${node.type}${isReach ? ' reachable' : ''}${isHere ? ' here' : ''}${node.visited ? ' visited' : ''}`;
    return `<button class="${cls}" style="left:${xFor(node.lane) - 27}px;top:${yFor(node.row) - 27}px"
      ${isReach ? `data-action="node" data-id="${node.id}"` : 'disabled'}
      title="${NODE_NAMES[node.type]}${node.type === 'boss' ? ' — silence the act boss' : ''}">
      <span class="node-icon">${NODE_ICONS[node.type]}</span><span class="node-label">${NODE_NAMES[node.type]}</span>
    </button>`;
  }).join('');
  return `<section class="screen map-screen">
    <h2>Act ${run.act} — ${ACT_NAMES[run.act - 1]}</h2>
    <p class="map-sub">Floor ${run.floor + 1} of the descent · choose a glowing room. Every road ends at the boss ♛ — clear all 3 acts to win the run.</p>
    <div class="map-board" style="width:${W}px;height:${H}px">
      <svg class="map-svg" width="${W}" height="${H}">${lines}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${Object.keys(NODE_NAMES).map((k) => `<span><b>${NODE_ICONS[k]}</b> ${NODE_NAMES[k]}</span>`).join('')}</div>
  </section>`;
}

export function rewardHtml(state) {
  const r = state.reward;
  const cards = r.cardChoices.map((card, i) => cardHtml(card, { action: 'reward-card', idx: i })).join('');
  const relics = (r.relicChoices || []).map((rel, i) => `<button class="relic-card" data-action="reward-relic" data-idx="${i}">
      <span class="relic-card-name">${rel.name}</span><span class="relic-card-rarity">${rel.rarity}</span><span>${rel.text}</span></button>`).join('');
  return `<section class="screen reward-screen">
    <h2>${r.title}</h2>
    <p class="reward-line">Spoils: <b>◉ ${r.gold} gold</b>${r.potion ? ` · found <b>${POTION_BY_ID[r.potion].name}</b>` : ''}</p>
    ${relics ? `<h3>Choose a relic</h3><div class="relic-choices">${relics}</div>` : ''}
    ${cards ? `<h3>Add a card to your deck (${state.run.deck.length} cards)</h3><div class="card-choices">${cards}</div>` : ''}
    <button class="btn" data-action="reward-skip">${cards || relics ? 'Skip and continue' : 'Continue'}</button>
  </section>`;
}

export function shopHtml(state) {
  const s = state.shop;
  const run = state.run;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="card sold">SOLD</div>'
    : cardHtml(item.card, { action: 'buy-card', idx: i, price: item.price, playable: run.gold >= item.price })).join('');
  const relics = s.relics.map((item, i) => item.sold
    ? '<div class="relic-card sold">SOLD</div>'
    : `<button class="relic-card" data-action="buy-relic" data-idx="${i}" ${run.gold < item.price ? 'disabled' : ''}>
        <span class="relic-card-name">${item.relic.name}</span><span class="relic-card-rarity">${item.relic.rarity} · ◉ ${item.price}</span><span>${item.relic.text}</span></button>`).join('');
  return `<section class="screen shop-screen">
    <h2>The Ledger Merchant</h2>
    <p class="reward-line">You carry <b>◉ ${run.gold} gold</b>. Prices are final; the tide does not haggle.</p>
    <h3>Cards</h3><div class="card-choices">${cards}</div>
    <h3>Relics</h3><div class="relic-choices">${relics}</div>
    <div class="shop-services">
      <button class="btn" data-action="buy-potion" ${run.gold < s.potionPrice || run.potions.length >= 3 ? 'disabled' : ''}>Buy ${POTION_BY_ID[s.potion].name} — ◉ ${s.potionPrice}</button>
      <button class="btn" data-action="remove-card" ${run.gold < s.removePrice || s.removed ? 'disabled' : ''}>Remove a card from your deck — ◉ ${s.removePrice}</button>
      <button class="btn primary" data-action="leave">Leave the shop</button>
    </div>
    ${state.removeMode ? `<h3>Choose a card to remove</h3><div class="card-choices small">${run.deck.map((c, i) => cardHtml(c, { action: 'remove-pick', idx: i })).join('')}</div>` : ''}
  </section>`;
}

export function restHtml(state) {
  const run = state.run;
  const healAmt = Math.floor(run.maxHp * 0.4);
  return `<section class="screen rest-screen">
    <h2>Rest Site — a dry ledge above the flood</h2>
    <p class="reward-line">HP ${run.hp}/${run.maxHp}. The bell above you is silent, for once.</p>
    ${state.restMode === 'upgrade'
      ? `<h3>Choose a card to upgrade</h3><div class="card-choices small">${run.deck.filter((c) => !c.upgraded).map((c) => cardHtml(c, { action: 'upgrade-pick', idx: run.deck.indexOf(c) })).join('') || '<p>Every card is already upgraded.</p>'}</div>`
      : `<div class="rest-choices">
          <button class="relic-card" data-action="rest-heal"><span class="relic-card-name">Rest</span><span>Heal ${healAmt} HP (40% of max).</span></button>
          <button class="relic-card" data-action="rest-upgrade"><span class="relic-card-name">Smith</span><span>Upgrade a card in your deck, permanently.</span></button>
        </div>`}
  </section>`;
}

export function eventHtml(state) {
  const e = state.event;
  return `<section class="screen event-screen">
    <h2>${e.name}</h2>
    <p class="event-text">${e.text}</p>
    ${state.eventResult
      ? `<p class="event-result">${state.eventResult}</p><button class="btn primary" data-action="leave">Continue</button>`
      : `<div class="event-choices">${e.choices.map((c, i) => `<button class="btn event-choice" data-action="event-choice" data-idx="${i}">${c.label}</button>`).join('')}</div>`}
  </section>`;
}

export function treasureHtml(state) {
  const t = state.treasure;
  const relics = t.relicChoices.map((rel, i) => `<button class="relic-card" data-action="treasure-relic" data-idx="${i}">
    <span class="relic-card-name">${rel.name}</span><span class="relic-card-rarity">${rel.rarity}</span><span>${rel.text}</span></button>`).join('');
  return `<section class="screen reward-screen">
    <h2>A Tithe Chest</h2>
    <p class="reward-line">Inside: <b>◉ ${t.gold} gold</b> and a relic of the drowned abbey.</p>
    <div class="relic-choices">${relics}</div>
    <button class="btn" data-action="treasure-skip">Take only the gold</button>
  </section>`;
}

export function codexHtml(state) {
  const tab = state.codexTab || 'cards';
  let body = '';
  if (tab === 'cards') {
    body = `<div class="codex-grid">${CARDS.map((def) => cardHtml({ id: def.id, upgraded: false }, {})).join('')}</div>`;
  } else if (tab === 'foes') {
    body = `<div class="codex-foes">${FOES.map((f) => `<div class="codex-foe">
      ${foeSvg({ def: f }, 110)}
      <b>${f.name}</b><span>Act ${f.act}${f.boss ? ' · BOSS' : f.elite ? ' · Elite' : ''} · HP ${f.hp[0]}–${f.hp[1]}</span>
      <span class="codex-moves">${f.moves.map((m) => intentText(m)).join(' · ')}</span>
    </div>`).join('')}</div>`;
  } else {
    body = `<div class="codex-relics">${RELICS.map((r) => `<div class="relic-card static"><span class="relic-card-name">${r.name}</span><span class="relic-card-rarity">${r.rarity}</span><span>${r.text}</span></div>`).join('')}</div>`;
  }
  return `<section class="screen codex-screen">
    <h2>Codex of the Gloamledger</h2>
    <p class="reward-line">The complete ledger: <b>${CARDS.length} cards</b> · <b>${FOES.length} foes</b> (3 bosses) · <b>${RELICS.length} relics</b> · 6 potions · 10 events · 3 acts.</p>
    <div class="codex-tabs">
      <button class="btn${tab === 'cards' ? ' primary' : ''}" data-action="codex-tab" data-tab="cards">Cards (${CARDS.length})</button>
      <button class="btn${tab === 'foes' ? ' primary' : ''}" data-action="codex-tab" data-tab="foes">Foes (${FOES.length})</button>
      <button class="btn${tab === 'relics' ? ' primary' : ''}" data-action="codex-tab" data-tab="relics">Relics (${RELICS.length})</button>
      <button class="btn" data-action="codex-close">Back</button>
    </div>
    ${body}
  </section>`;
}

export function deckHtml(state) {
  const run = state.run;
  const cards = run.deck.map((c) => cardHtml(c, {})).join('');
  return `<div class="overlay"><div class="panel deck-panel">
    <h2>Your deck — ${run.deck.length} cards</h2>
    <div class="card-choices small">${cards}</div>
    <button class="btn primary" data-action="deck-close">Close (D)</button>
  </div></div>`;
}

export function pileHtml(state) {
  const combat = state.combat;
  const pile = state.pileView;
  const cards = combat[pile === 'draw' ? 'drawPile' : pile].map((c) => cardHtml(c, {})).join('');
  return `<div class="overlay"><div class="panel deck-panel">
    <h2>${pile === 'draw' ? 'Draw pile' : pile === 'discard' ? 'Discard pile' : 'Exhaust pile'} — ${combat[pile === 'draw' ? 'drawPile' : pile].length} cards</h2>
    <div class="card-choices small">${cards || '<p>Empty.</p>'}</div>
    <button class="btn primary" data-action="pile-close">Close</button>
  </div></div>`;
}

export function titleHtml(state) {
  const meta = state.meta;
  return `<section class="screen title-screen">
    <div class="title-art">${heroSvg(150)}${foeSvg({ def: FOES[FOES.length - 1] }, 150)}</div>
    <h1>${GAME_TITLE}</h1>
    <p class="tagline">${GAME_TAGLINE}</p>
    <p class="title-blurb">A roguelike deckbuilder in a drowned abbey of bells. Draft cards, read enemy intents, stack Poison, Burn and Block — and climb three flooded acts to silence the Gloamledger itself.</p>
    <div class="title-buttons">
      <button class="btn primary big" data-action="new-run">New Run — straight into battle</button>
      ${state.hasSave ? '<button class="btn big" data-action="continue">Continue Run</button>' : ''}
      <button class="btn big" data-action="codex">Codex (${CARDS.length} cards)</button>
      <button class="btn big" data-action="how">How to Play</button>
    </div>
    <div class="meta-stats">
      <span>Runs ${meta.runs}</span><span>Victories ${meta.wins}</span><span>Best floor ${meta.bestFloor}</span><span>Total kills ${meta.kills}</span>
    </div>
    <p class="title-foot">Keyboard &amp; mouse · runs offline · progress saves in your browser</p>
    ${state.tutorial ? tutorialHtml() : ''}
  </section>`;
}

export function endHtml(state) {
  const run = state.run;
  const won = state.screen === 'victory';
  const mins = Math.max(1, Math.round((Date.now() - run.stats.startedAt) / 60000));
  return `<section class="screen end-screen">
    <h1 class="${won ? 'win' : 'lose'}">${won ? 'The Great Bell Falls Silent' : 'The Tide Takes Another Tollkeeper'}</h1>
    <p class="tagline">${won ? 'You silenced The Gloamledger Itself and closed the ledger of the drowned.' : `Your run ended on floor ${run.floor + 1} of Act ${run.act}. The bells ring on without you.`}</p>
    <div class="end-stats">
      <div><b>${run.floor + 1}</b><span>floors climbed</span></div>
      <div><b>${run.stats.kills}</b><span>foes silenced</span></div>
      <div><b>${run.stats.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${run.stats.damageDealt}</b><span>damage dealt</span></div>
      <div><b>${run.stats.goldEarned}</b><span>gold earned</span></div>
      <div><b>${run.deck.length}</b><span>cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>relics held</span></div>
      <div><b>${mins} min</b><span>run time</span></div>
    </div>
    <div class="title-buttons">
      <button class="btn primary big" data-action="new-run">New Run</button>
      <button class="btn big" data-action="codex">Codex</button>
      <button class="btn big" data-action="menu">Title Screen</button>
    </div>
  </section>`;
}

export function renderApp(state, root) {
  let body = '';
  if (state.screen === 'title') body = titleHtml(state);
  else if (state.screen === 'combat') body = combatHtml(state);
  else if (state.screen === 'map') body = mapHtml(state);
  else if (state.screen === 'reward') body = rewardHtml(state);
  else if (state.screen === 'shop') body = shopHtml(state);
  else if (state.screen === 'rest') body = restHtml(state);
  else if (state.screen === 'event') body = eventHtml(state);
  else if (state.screen === 'treasure') body = treasureHtml(state);
  else if (state.screen === 'codex') body = codexHtml(state);
  else if (state.screen === 'victory' || state.screen === 'defeat') body = endHtml(state);
  const hud = state.run && state.screen !== 'title' ? hudHtml(state) : '';
  const overlays = `${state.deckOpen ? deckHtml(state) : ''}${state.pileView ? pileHtml(state) : ''}`;
  root.innerHTML = `${hud}<main class="stage">${body}</main>${overlays}`;
  const status = document.getElementById('status');
  if (status) status.textContent = state.statusText || '';
}
