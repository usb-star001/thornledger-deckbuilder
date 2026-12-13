// main.js — Gloamledger's game flow: title, runs across 3 acts, map travel,
// combat, rewards, shops, rest sites, events, the codex, and run endings.
// Also stages deterministic ?shot= scenes for screenshots.

import { makeRng, seedFromUrl } from './rng.js';
import { sfx } from './audio.js';
import { CARD_BY_ID, CARDS, rewardPool } from './data-cards.js';
import { foesForAct, bossForAct, FOE_BY_ID } from './data-foes.js';
import { RELICS, RELIC_BY_ID, POTIONS, EVENTS } from './data-relics.js';
import { newRun, generateMap, nodeById, saveRun, loadRun, clearRun, loadMeta, saveMeta, relicFx } from './state.js';
import { startCombat, playCard, endTurn, usePotion, canPlay, cardCost, combatRewards } from './combat.js';
import { renderApp } from './render.js';

const root = document.getElementById('app');
const rng = makeRng(seedFromUrl());

const state = {
  screen: 'title',
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  eventResult: null,
  treasure: null,
  restMode: null,
  removeMode: false,
  targeting: null,
  deckOpen: false,
  pileView: null,
  codexTab: 'cards',
  codexReturn: 'title',
  tutorial: false,
  muted: false,
  floaters: [],
  particles: [],
  hitFoes: [],
  heroHit: false,
  shake: false,
  meta: loadMeta(),
  hasSave: !!loadRun(),
  statusText: 'Gloamledger title screen',
  canPlayIdx: () => false,
  costOf: () => 0,
};

function render() {
  state.canPlayIdx = (i) => state.combat && state.combat.hand[i] && canPlay(state.combat, state.run, state.combat.hand[i]);
  state.costOf = (card) => (state.combat ? cardCost(state.combat, state.run, card) : CARD_BY_ID[card.id].cost);
  renderApp(state, root);
}

function announce(text) {
  state.statusText = text;
}

function persist() {
  if (state.run && state.screen !== 'victory' && state.screen !== 'defeat') saveRun(state.run);
  state.hasSave = !!loadRun();
}

function addFloater(text, cls, x, y) {
  const id = Math.random().toString(36).slice(2);
  state.floaters.push({ id, text, cls, x, y });
  setTimeout(() => {
    state.floaters = state.floaters.filter((f) => f.id !== id);
    if (state.screen === 'combat') render();
  }, 1150);
}

function burst(x, y, color) {
  const parts = [];
  for (let i = 0; i < 10; i++) {
    parts.push({ x, y, color, dx: Math.round((Math.random() - 0.5) * 130), dy: Math.round((Math.random() - 0.7) * 110) });
  }
  state.particles = parts;
  setTimeout(() => { state.particles = []; if (state.screen === 'combat') render(); }, 750);
}

function foeX(idx) {
  const n = state.combat.foes.length;
  return 42 + idx * (46 / Math.max(1, n)) + 8;
}

function playEvents() {
  const events = state.combat.events.splice(0);
  state.hitFoes = [];
  state.heroHit = false;
  state.shake = false;
  for (const e of events) {
    if (e.type === 'dmgFoe') {
      const idx = state.combat.foes.indexOf(e.foe);
      state.hitFoes.push(idx);
      addFloater(`-${e.amount}`, e.poison ? 'poison' : e.burn ? 'burn' : 'dmg', foeX(idx), 30);
      burst(foeX(idx), 34, e.poison ? '#7ee787' : e.burn ? '#ff9e64' : '#f7768e');
      if (e.amount >= 14) { sfx.bigHit(); state.shake = true; } else sfx.hit();
    } else if (e.type === 'dmgPlayer') {
      state.heroHit = true;
      addFloater(e.amount > 0 ? `-${e.amount}` : 'blocked', 'dmg', 14, 32);
      if (e.amount > 0) { sfx.hurt(); state.shake = true; } else sfx.block();
    } else if (e.type === 'block') {
      addFloater(`+${e.amount} Block`, 'block', 14, 40);
      sfx.block();
    } else if (e.type === 'heal') {
      addFloater(`+${e.amount} HP`, 'heal', 14, 26);
      sfx.heal();
    } else if (e.type === 'gold') {
      addFloater(`+${e.amount} gold`, 'gold', 14, 20);
      sfx.coin();
    } else if (e.type === 'play') {
      sfx.play();
    } else if (e.type === 'draw') {
      sfx.draw();
    } else if (e.type === 'kill') {
      sfx.bell();
    } else if (e.type === 'revive') {
      sfx.bell();
      addFloater('SECOND BELL!', 'heal', 14, 24);
    }
  }
}

function beginRun(continued) {
  if (continued) {
    state.run = loadRun();
    if (!state.run) return beginRun(false);
  } else {
    state.run = newRun(rng);
    state.meta.runs += 1;
    saveMeta(state.meta);
  }
  state.tutorial = !state.run.seenTutorial;
  if (continued && state.run.nodeId) {
    state.screen = 'map';
    announce('Run continued. Choose a room on the map.');
  } else {
    startFight('fight');
  }
  persist();
  render();
}

function pickFoes(kind) {
  const act = state.run.act;
  if (kind === 'boss') return [bossForAct(act)];
  if (kind === 'elite') {
    const elite = foesForAct(act, rng, true);
    return rng.chance(0.5) ? [elite] : [elite, foesForAct(act, rng, false)];
  }
  const first = foesForAct(act, rng, false);
  const maxFoes = act === 3 ? 3 : 2;
  const count = state.run.floor === 0 ? 2 : rng.int(1, maxFoes);
  const foes = [first];
  while (foes.length < count) foes.push(foesForAct(act, rng, false));
  return foes;
}

function startFight(kind) {
  state.combat = startCombat(state.run, pickFoes(kind), rng);
  state.combatKind = kind;
  state.screen = 'combat';
  state.targeting = null;
  playEvents();
  announce(`Combat: ${state.combat.foes.map((f) => f.def.name).join(', ')}. Your turn.`);
}

function afterCombat() {
  const run = state.run;
  const healAfter = 4 + (relicFx(run, 'healAfterCombat') || 0);
  run.hp = Math.min(run.maxHp, run.hp + healAfter);
  const kind = state.combatKind;
  const { gold, potionChance } = combatRewards(run, rng, kind);
  run.gold += gold;
  run.stats.goldEarned += gold;
  let potion = null;
  if (rng.chance(potionChance) && run.potions.length < 3) {
    potion = rng.pick(POTIONS).id;
    run.potions.push(potion);
  }
  const cardChoices = [0, 1, 2].map(() => {
    const def = rewardPool(rng, run.act);
    return { uid: Math.random().toString(36).slice(2), id: def.id, upgraded: false };
  });
  let relicChoices = [];
  if (kind === 'elite' || kind === 'boss') {
    relicChoices = pickRelicChoices(kind === 'boss' ? 3 : (relicFx(run, 'eliteBonus') ? 3 : 2));
  }
  state.reward = {
    title: kind === 'boss' ? 'Boss Silenced!' : kind === 'elite' ? 'Elite Silenced!' : 'Victory!',
    gold,
    potion,
    cardChoices,
    relicChoices,
    kind,
  };
  state.screen = 'reward';
  sfx.win();
  announce(`Victory. Earned ${gold} gold. Choose your spoils.`);
  persist();
  render();
}

function pickRelicChoices(n) {
  const owned = new Set(state.run.relics.map((r) => r.id));
  const pool = RELICS.filter((r) => !owned.has(r.id));
  return rng.shuffle(pool).slice(0, n);
}

function gainRelic(relic) {
  state.run.relics.push({ id: relic.id, name: relic.name, rarity: relic.rarity, text: relic.text, fx: relic.fx });
  if (relic.fx.maxHp) {
    state.run.maxHp += relic.fx.maxHp;
    state.run.hp += relic.fx.maxHp;
  }
}

function finishReward() {
  const kind = state.reward.kind;
  state.reward = null;
  advanceAfterNode(kind === 'boss');
}

function advanceAfterNode(wasBoss) {
  const run = state.run;
  if (wasBoss) {
    if (run.act >= 3) return endRun(true);
    run.act += 1;
    run.map = generateMap(rng, run.act);
    run.nodeId = null;
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.35));
    announce(`Act ${run.act} begins. You recover some strength.`);
  }
  state.screen = 'map';
  persist();
  render();
}

function endRun(won) {
  const run = state.run;
  state.meta.kills += run.stats.kills;
  state.meta.bestFloor = Math.max(state.meta.bestFloor, run.floor + 1);
  if (won) state.meta.wins += 1;
  saveMeta(state.meta);
  clearRun();
  state.hasSave = false;
  state.screen = won ? 'victory' : 'defeat';
  if (won) sfx.win(); else sfx.lose();
  announce(won ? 'Victory! The Great Bell falls silent.' : 'Defeat. The tide takes another tollkeeper.');
  render();
}

function enterNode(node) {
  const run = state.run;
  node.visited = true;
  run.nodeId = node.id;
  run.floor += 1;
  state.meta.bestFloor = Math.max(state.meta.bestFloor, run.floor);
  saveMeta(state.meta);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startFight(node.type);
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'rest') {
    state.restMode = null;
    state.screen = 'rest';
    announce('Rest site. Heal or upgrade a card.');
  } else if (node.type === 'event') {
    state.event = rng.pick(EVENTS);
    state.eventResult = null;
    state.screen = 'event';
    announce(`Event: ${state.event.name}.`);
  } else if (node.type === 'treasure') {
    const gold = rng.int(30, 60);
    run.gold += gold;
    run.stats.goldEarned += gold;
    state.treasure = { gold, relicChoices: pickRelicChoices(3) };
    state.screen = 'treasure';
    sfx.coin();
    announce(`Treasure: ${gold} gold and a relic choice.`);
  }
  persist();
  render();
}

function openShop() {
  const run = state.run;
  const cards = [0, 1, 2, 3, 4].map(() => {
    const def = rewardPool(rng, run.act);
    const price = def.rarity === 'rare' ? rng.int(130, 170) : def.rarity === 'uncommon' ? rng.int(65, 95) : rng.int(40, 60);
    return { card: { uid: Math.random().toString(36).slice(2), id: def.id, upgraded: false }, price, sold: false };
  });
  const relics = pickRelicChoices(2).map((relic) => ({
    relic,
    price: relic.rarity === 'rare' ? rng.int(220, 280) : relic.rarity === 'uncommon' ? rng.int(140, 180) : rng.int(90, 120),
    sold: false,
  }));
  state.shop = { cards, relics, potion: rng.pick(POTIONS).id, potionPrice: 45, removePrice: 75, removed: false };
  state.removeMode = false;
  state.screen = 'shop';
  announce('The Ledger Merchant. Spend your gold.');
}

function applyEventFx(fx) {
  const run = state.run;
  const notes = [];
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`Healed ${fx.heal} HP.`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; notes.push(`Max HP +${fx.maxHp}.`); }
  if (fx.gold) {
    if (fx.gold < 0 && run.gold < -fx.gold) { notes.push('You cannot afford that. Nothing happens.'); return notes.join(' '); }
    run.gold += fx.gold;
    if (fx.gold > 0) run.stats.goldEarned += fx.gold;
    notes.push(fx.gold > 0 ? `Gained ${fx.gold} gold.` : `Paid ${-fx.gold} gold.`);
  }
  if (fx.selfDmg) { run.hp -= fx.selfDmg; notes.push(`Lost ${fx.selfDmg} HP.`); }
  if (fx.upgradeRandom) {
    const n = fx.upgradeRandom === true ? 1 : fx.upgradeRandom;
    for (let i = 0; i < n; i++) {
      const candidates = run.deck.filter((c) => !c.upgraded);
      if (candidates.length) {
        const c = rng.pick(candidates);
        c.upgraded = true;
        notes.push(`Upgraded ${CARD_BY_ID[c.id].name}.`);
      }
    }
  }
  if (fx.removeRandom && run.deck.length > 5) {
    const idx = rng.int(0, run.deck.length - 1);
    const [gone] = run.deck.splice(idx, 1);
    notes.push(`Lost ${CARD_BY_ID[gone.id].name}.`);
  }
  if (fx.gainCard) {
    let pool;
    if (fx.gainCard === 'power') pool = CARDS.filter((c) => c.type === 'power');
    else pool = CARDS.filter((c) => c.rarity === fx.gainCard);
    const def = rng.pick(pool);
    run.deck.push({ uid: Math.random().toString(36).slice(2), id: def.id, upgraded: false });
    notes.push(`Gained ${def.name}.`);
  }
  if (fx.tradeRare && run.deck.length > 5) {
    const idx = rng.int(0, run.deck.length - 1);
    const [gone] = run.deck.splice(idx, 1);
    const def = rng.pick(CARDS.filter((c) => c.rarity === 'rare'));
    run.deck.push({ uid: Math.random().toString(36).slice(2), id: def.id, upgraded: false });
    notes.push(`Traded ${CARD_BY_ID[gone.id].name} for ${def.name}.`);
  }
  if (fx.buyRelic) {
    if (run.gold >= fx.buyRelic) {
      run.gold -= fx.buyRelic;
      const [relic] = pickRelicChoices(1);
      if (relic) { gainRelic(relic); notes.push(`Bought ${relic.name} for ${fx.buyRelic} gold.`); }
    } else notes.push('You cannot afford a relic. The merchant rows on.');
  }
  if (fx.gainRelic) {
    const [relic] = pickRelicChoices(1);
    if (relic) { gainRelic(relic); notes.push(`Gained ${relic.name}.`); }
  }
  if (fx.potions) {
    for (let i = 0; i < fx.potions && run.potions.length < 3; i++) run.potions.push(rng.pick(POTIONS).id);
    notes.push('Gained potions.');
  }
  if (!notes.length) notes.push('You move on, unchanged.');
  return notes.join(' ');
}

function checkCombatEnd() {
  playEvents();
  if (state.combat.over) {
    if (state.combat.won) {
      setTimeout(() => afterCombat(), 650);
    } else {
      setTimeout(() => endRun(false), 650);
    }
    render();
    return true;
  }
  return false;
}

function tryPlayCard(idx) {
  const combat = state.combat;
  const card = combat.hand[idx];
  if (!card || !canPlay(combat, state.run, card)) return;
  const def = CARD_BY_ID[card.id];
  const fx = def.fx;
  const needsTarget = !fx.aoe && combat.foes.filter((f) => !f.dead).length > 1 &&
    (fx.dmg || fx.poison || fx.burn || fx.weak || fx.vuln || fx.frail || fx.dmgEqBlock || fx.dmgPerHand || fx.dmgIfPoisoned);
  if (needsTarget && state.targeting !== idx) {
    state.targeting = idx;
    sfx.click();
    render();
    return;
  }
  const targetIdx = combat.foes.findIndex((f) => !f.dead);
  state.targeting = null;
  playCard(combat, state.run, idx, targetIdx);
  if (!checkCombatEnd()) render();
  persist();
}

function handleAction(action, el) {
  const idx = el.dataset.idx !== undefined ? parseInt(el.dataset.idx, 10) : null;
  switch (action) {
    case 'new-run': sfx.bell(); beginRun(false); break;
    case 'continue': beginRun(true); break;
    case 'how': state.tutorial = true; render(); break;
    case 'tutorial-done':
      state.tutorial = false;
      if (state.run) { state.run.seenTutorial = true; persist(); }
      render();
      break;
    case 'menu':
      state.screen = 'title';
      state.hasSave = !!loadRun();
      announce('Gloamledger title screen');
      render();
      break;
    case 'mute': state.muted = sfx.toggleMute(); render(); break;
    case 'codex':
      state.codexReturn = state.screen === 'codex' ? state.codexReturn : state.screen;
      state.screen = 'codex';
      render();
      break;
    case 'codex-tab': state.codexTab = el.dataset.tab; render(); break;
    case 'codex-close': state.screen = state.codexReturn === 'codex' ? 'title' : state.codexReturn; render(); break;
    case 'deck': state.deckOpen = true; render(); break;
    case 'deck-close': state.deckOpen = false; render(); break;
    case 'pile': state.pileView = el.dataset.pile; render(); break;
    case 'pile-close': state.pileView = null; render(); break;
    case 'card': tryPlayCard(idx); break;
    case 'target': {
      const cardIdx = state.targeting;
      state.targeting = null;
      playCard(state.combat, state.run, cardIdx, idx);
      if (!checkCombatEnd()) render();
      persist();
      break;
    }
    case 'cancel-target': state.targeting = null; render(); break;
    case 'end-turn': {
      state.targeting = null;
      endTurn(state.combat, state.run);
      sfx.click();
      if (!checkCombatEnd()) {
        announce(`Turn ${state.combat.turn}. ${state.combat.foes.filter((f) => !f.dead).map((f) => `${f.def.name} intends: ${f.def.moves[f.moveIdx % f.def.moves.length].kind}`).join('; ')}`);
        render();
      }
      persist();
      break;
    }
    case 'potion': {
      if (state.screen === 'combat' && state.combat) {
        const targetIdx = state.combat.foes.findIndex((f) => !f.dead);
        usePotion(state.combat, state.run, idx, targetIdx);
        if (!checkCombatEnd()) render();
        persist();
      } else if (state.run && state.run.potions[idx] === 'p_heal') {
        state.run.potions.splice(idx, 1);
        state.run.hp = Math.min(state.run.maxHp, state.run.hp + 15);
        sfx.heal();
        persist();
        render();
      }
      break;
    }
    case 'node': {
      const node = nodeById(state.run, el.dataset.id);
      if (node) { sfx.click(); enterNode(node); }
      break;
    }
    case 'reward-card': {
      state.run.deck.push(state.reward.cardChoices[idx]);
      sfx.coin();
      finishReward();
      break;
    }
    case 'reward-relic': {
      gainRelic(state.reward.relicChoices[idx]);
      state.reward.relicChoices = [];
      sfx.bell();
      render();
      break;
    }
    case 'reward-skip': finishReward(); break;
    case 'buy-card': {
      const item = state.shop.cards[idx];
      if (!item.sold && state.run.gold >= item.price) {
        state.run.gold -= item.price;
        state.run.deck.push(item.card);
        item.sold = true;
        sfx.coin();
      }
      persist(); render();
      break;
    }
    case 'buy-relic': {
      const item = state.shop.relics[idx];
      if (!item.sold && state.run.gold >= item.price) {
        state.run.gold -= item.price;
        gainRelic(item.relic);
        item.sold = true;
        sfx.bell();
      }
      persist(); render();
      break;
    }
    case 'buy-potion':
      if (state.run.gold >= state.shop.potionPrice && state.run.potions.length < 3) {
        state.run.gold -= state.shop.potionPrice;
        state.run.potions.push(state.shop.potion);
        state.shop.potion = rng.pick(POTIONS).id;
        sfx.coin();
      }
      persist(); render();
      break;
    case 'remove-card': state.removeMode = true; render(); break;
    case 'remove-pick':
      if (state.run.gold >= state.shop.removePrice && state.run.deck.length > 5) {
        state.run.gold -= state.shop.removePrice;
        state.run.deck.splice(idx, 1);
        state.shop.removed = true;
        state.removeMode = false;
        sfx.click();
      }
      persist(); render();
      break;
    case 'leave':
      state.event = null;
      state.eventResult = null;
      advanceAfterNode(false);
      break;
    case 'rest-heal': {
      const heal = Math.floor(state.run.maxHp * 0.4);
      state.run.hp = Math.min(state.run.maxHp, state.run.hp + heal);
      sfx.heal();
      advanceAfterNode(false);
      break;
    }
    case 'rest-upgrade': state.restMode = 'upgrade'; render(); break;
    case 'upgrade-pick':
      state.run.deck[idx].upgraded = true;
      sfx.bell();
      advanceAfterNode(false);
      break;
    case 'event-choice': {
      const choice = state.event.choices[idx];
      state.eventResult = applyEventFx(choice.fx);
      if (state.run.hp <= 0) { endRun(false); break; }
      sfx.click();
      persist(); render();
      break;
    }
    case 'treasure-relic': gainRelic(state.treasure.relicChoices[idx]); sfx.bell(); state.treasure = null; advanceAfterNode(false); break;
    case 'treasure-skip': state.treasure = null; advanceAfterNode(false); break;
    default: break;
  }
}

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  handleAction(el.dataset.action, el);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    state.targeting = null;
    state.deckOpen = false;
    state.pileView = null;
    render();
    return;
  }
  if (e.key === 'd' || e.key === 'D') {
    if (state.run) { state.deckOpen = !state.deckOpen; render(); }
    return;
  }
  if (state.screen !== 'combat' || !state.combat || state.combat.over) return;
  if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
    handleAction('end-turn', document.body);
    return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 9) tryPlayCard(n - 1);
});

// ---------- deterministic screenshot staging ----------
function stageShot(name) {
  document.body.classList.add('shot');
  const shotRng = makeRng(20261213);
  state.run = newRun(shotRng);
  const run = state.run;
  run.seenTutorial = true;
  state.tutorial = false;
  if (name === 'map') {
    run.act = 2;
    run.floor = 11;
    run.hp = 63;
    run.gold = 187;
    run.map = generateMap(shotRng, 2);
    const mid = run.map.nodes.find((n) => n.row === 3 && n.lane === 1) || run.map.nodes[5];
    run.nodeId = mid.id;
    mid.visited = true;
    for (const n of run.map.nodes) if (n.row < 3) n.visited = true;
    run.relics = ['clapper', 'anchor', 'bellrope', 'emberbox'].map((id) => RELIC_BY_ID[id]);
    run.deck.push({ uid: 's1', id: 'flurry', upgraded: true }, { uid: 's2', id: 'ironwall', upgraded: false }, { uid: 's3', id: 'venomblade', upgraded: false });
    state.screen = 'map';
    announce('Act 2 map');
    render();
    return;
  }
  if (name === 'codex') {
    state.screen = 'codex';
    state.codexTab = 'cards';
    state.codexReturn = 'title';
    render();
    return;
  }
  if (name === 'shop') {
    run.hp = 71;
    run.gold = 264;
    run.floor = 6;
    openShop();
    render();
    return;
  }
  // combat and boss: a rich mid-fight moment
  run.floor = name === 'boss' ? 23 : 9;
  run.act = name === 'boss' ? 3 : 2;
  run.hp = name === 'boss' ? 48 : 57;
  run.maxHp = 92;
  run.gold = 143;
  run.relics = ['clapper', 'anchor', 'bellrope', 'emberbox', 'chalice', 'venomgland'].map((id) => RELIC_BY_ID[id]);
  run.potions = ['p_fire', 'p_heal'];
  run.stats = { kills: name === 'boss' ? 21 : 8, cardsPlayed: name === 'boss' ? 64 : 23, goldEarned: 312, damageDealt: name === 'boss' ? 918 : 286, startedAt: Date.now() - 600000 };
  run.deck = [
    'strike', 'strike', 'defend', 'defend', 'bash', 'ring', 'flurry', 'ironwall', 'venomblade', 'sunder',
    'meditate', 'strength', 'wildfire', 'ward', 'plague', 'cascade',
  ].map((id, i) => ({ uid: `shot${i}`, id, upgraded: i % 4 === 0 }));
  const foeDefs = name === 'boss'
    ? [FOE_BY_ID.boss3]
    : [FOE_BY_ID.widow, FOE_BY_ID.inkling, FOE_BY_ID.penitent];
  state.combat = startCombat(run, foeDefs, shotRng);
  const c = state.combat;
  c.turn = name === 'boss' ? 6 : 4;
  c.player.block = 14;
  c.player.energy = 2;
  c.player.firstCardPlayed = true;
  c.player.attackedThisTurn = true;
  c.player.statuses.str = 2;
  c.player.statuses.dex = 1;
  c.player.statuses.thorns = 3;
  c.player.powers = { draw: 1, burn: 4 };
  c.foes[0].hp = Math.floor(c.foes[0].maxHp * 0.55);
  c.foes[0].statuses.poison = 6;
  c.foes[0].statuses.vuln = 2;
  if (c.foes[1]) { c.foes[1].hp = Math.floor(c.foes[1].maxHp * 0.8); c.foes[1].statuses.burn = 4; c.foes[1].block = 8; }
  if (c.foes[2]) { c.foes[2].statuses.weak = 2; c.foes[2].statuses.str = 3; c.foes[2].moveIdx = 1; }
  c.hand = ['cascade', 'sunder', 'ward', 'venomblade', 'meditate'].map((id, i) => ({ uid: `hand${i}`, id, upgraded: i === 1 }));
  c.drawPile = run.deck.slice(0, 7);
  c.discard = run.deck.slice(7, 11);
  c.exhaust = run.deck.slice(11, 12);
  c.log = [
    `Turn ${c.turn}.`,
    name === 'boss' ? 'The Gloamledger Itself attacks for 12.' : 'Bell Widow applies 4 Poison.',
    'Played Cascade of Chimes — 15 damage.',
    'Ember Heart burns all foes for 4.',
    name === 'boss' ? 'Played Sunder the Bell — 18 damage, 3 Vulnerable.' : 'Played Venom Psalm Blade — 6 Poison.',
  ];
  c.events = [];
  state.combatKind = name === 'boss' ? 'boss' : 'elite';
  state.screen = 'combat';
  state.floaters = [
    { id: 'f1', text: '-18', cls: 'dmg static', x: 52, y: 30 },
    { id: 'f2', text: '-6 poison', cls: 'poison static', x: 52, y: 21 },
    { id: 'f3', text: '+14 Block', cls: 'block static', x: 14, y: 40 },
    { id: 'f4', text: '-9', cls: 'dmg static', x: 70, y: 26 },
  ];
  state.particles = [
    { x: 52, y: 34, color: '#f7768e', dx: -40, dy: -30 },
    { x: 52, y: 34, color: '#ffd98a', dx: 30, dy: -44 },
    { x: 52, y: 34, color: '#7ee787', dx: 8, dy: -58 },
  ];
  announce(name === 'boss' ? 'Boss combat' : 'Elite combat');
  render();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else render();

// Exposed for automated playtests: drive a whole run headlessly.
window.__gloam = { state, beginRun, enterNode, tryPlayCard, handleAction, render };
