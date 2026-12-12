// THORNLEDGER game shell: screens, input, combat flow, shop, rest, events, save.
import { CARDS, resolveCard } from "./data-cards.js";
import { ENEMIES } from "./data-enemies.js";
import { EVENTS, RELICS, eventById, relicById } from "./data-relics.js";
import { canPlayCard, createCombat, endPlayerTurn, finishCombat, incomingDamage, playCard, startPlayerTurn } from "./engine-combat.js";
import { ACT_NAMES, afterCombatWin, applyEventChoice, createRun, enterNode, gainRelic, mapNode, randomRelic, removalPrice, restHealAmount, runRng, syncRng } from "./engine-run.js";
import { cardHtml, countsLine, enemyHtml, esc, playerHtml, relicChips } from "./ui-render.js";
import { mapSvg } from "./ui-map.js";
import { ensureAudio, isMuted, playSfx, setMuted } from "./audio.js";
import { clearRun, loadMuted, loadRun, saveMuted, saveRun } from "./save.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
let state = { screen: "title", run: null, combat: null, selected: -1, overlay: null, pickMode: null, message: "", eventResult: null, seedInput: params.get("seed") || "" };

setMuted(loadMuted());

export function persist() {
  if (state.run && !state.run.over) {
    saveRun({ run: state.run, combat: state.combat, screen: state.screen });
  }
}

export function soundForEvents(events) {
  for (const e of events) {
    if (e.type === "cardPlay") playSfx("card");
    else if (e.type === "damage") playSfx(e.label === "You" ? "hurt" : "hit");
    else if (e.type === "block") playSfx("block");
    else if (e.type === "poison") playSfx("poison");
    else if (e.type === "enemyDeath") playSfx("death");
    else if (e.type === "victory") playSfx("victory");
    else if (e.type === "defeat") playSfx("defeat");
  }
}

export function eventLine(e) {
  if (e.type === "cardPlay") return `Played ${e.label}.`;
  if (e.type === "damage") return `${e.label} takes ${e.hpLoss} damage${e.blocked ? ` (${e.blocked} blocked)` : ""}.`;
  if (e.type === "block") return `${e.label} gains ${e.amount} Block.`;
  if (e.type === "poison") return `${e.label} takes ${e.amount} Poison damage.`;
  if (e.type === "heal") return `${e.label} heals ${e.amount} HP.`;
  if (e.type === "status") return `${e.label} gains ${e.amount} ${e.key}.`;
  if (e.type === "enemyDeath") return `${e.label} is slain.`;
  if (e.type === "enemyMove") return `${e.label} uses ${e.move}.`;
  if (e.type === "phase") return `${e.label} enters Phase 2.`;
  if (e.type === "steal") return `${e.label} steals ${e.amount} gold.`;
  if (e.type === "turnStart") return `${e.label} begins.`;
  if (e.type === "victory") return "Combat won.";
  if (e.type === "defeat") return "You have fallen.";
  if (e.type === "power") return `${e.label} takes hold.`;
  if (e.type === "reshuffle") return "Discard shuffled into draw pile.";
  return "";
}

export function spawnFloats(events) {
  const board = document.querySelector(".combat-board");
  if (!board) return;
  let i = 0;
  for (const e of events) {
    let text = "";
    let cls = "float-dmg";
    if (e.type === "damage" && e.hpLoss > 0) { text = `-${e.hpLoss}`; cls = "float-dmg"; }
    else if (e.type === "block") { text = `+${e.amount} Block`; cls = "float-block"; }
    else if (e.type === "heal") { text = `+${e.amount} HP`; cls = "float-heal"; }
    else if (e.type === "poison") { text = `-${e.amount} Poison`; cls = "float-poison"; }
    if (!text) continue;
    const span = document.createElement("span");
    span.className = `float-num ${cls}`;
    span.textContent = text;
    span.style.left = `${38 + (i % 4) * 9}%`;
    span.style.top = `${22 + (i % 3) * 10}%`;
    board.appendChild(span);
    setTimeout(() => span.remove(), 1000);
    i += 1;
  }
}

export function hudHtml() {
  const run = state.run;
  if (!run) return "";
  return `<div class="hud">
    <span class="hud-item hud-hp">HP ${run.hp} / ${run.maxHp}</span>
    <span class="hud-item hud-gold">Gold ${run.gold}</span>
    <span class="hud-item">${esc(ACT_NAMES[run.act - 1])}</span>
    <span class="hud-item">Floor ${Math.max(1, run.floor)}</span>
    <span class="hud-item">Deck ${run.deck.length}</span>
    <span class="hud-item hud-seed">Seed ${esc(run.seed)}</span>
    <span class="hud-spacer"></span>
    <button class="hud-btn" data-action="deck">View Deck</button>
    <button class="hud-btn" data-action="help">How to Play</button>
    <button class="hud-btn" data-action="mute">${isMuted() ? "Unmute (M)" : "Mute (M)"}</button>
    <button class="hud-btn" data-action="quit">Abandon Run</button>
  </div>
  <div class="relic-row"><b>Relics:</b> ${relicChips(run.relics, relicById)}</div>`;
}

export function titleHtml() {
  const saved = loadRun();
  const thorn = '<svg viewBox="0 0 220 70" class="title-thorn" aria-hidden="true"><path d="M10 55 C60 20 160 20 210 55" stroke="#15803d" stroke-width="6" fill="none"/><path d="M50 38 L42 18 L62 30 M110 28 L104 6 L122 22 M170 38 L178 18 L158 30" stroke="#d97706" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
  return `<div class="title-screen">
    ${thorn}
    <h1 class="game-title">THORNLEDGER</h1>
    <div class="game-subtitle">Descent of the Pale Vault</div>
    <p class="title-tagline">You are the debt-collector knight. Descend the thorn-choked vault, build your deck, and collect the Pale King's unpaid tithe.</p>
    <div><span class="counts-line">${countsLine()}</span></div>
    <div class="title-buttons">
      <button class="big-btn" data-action="new-run">New Run</button>
      ${saved ? '<button class="big-btn secondary" data-action="continue">Continue Run</button>' : ""}
      <button class="big-btn secondary" data-action="help">How to Play</button>
    </div>
    <div class="seed-row">Run seed (optional): <input id="seed-input" value="${esc(state.seedInput)}" placeholder="any text or number"> <button class="hud-btn" data-action="mute">${isMuted() ? "Unmute" : "Mute"}</button></div>
    <p class="muted">Keyboard: 1-9 play cards · Space ends turn · Esc closes · M mutes. A run saves automatically; refresh to resume.</p>
  </div>`;
}

export function helpHtml() {
  return `<div class="overlay"><div class="overlay-box">
    <h2>How to Play — THORNLEDGER</h2>
    <p><b>Goal:</b> climb 3 acts of a branching map and defeat the Pale King, Unpaid. Lose all HP and the run ends.</p>
    <p><b>Content:</b> 48 distinct cards (20 Attacks, 20 Skills, 8 Powers; common, uncommon, rare, epic, legendary), every card with an upgraded version. 14 normal enemies, 4 elites, 3 bosses. 18 relics. 6 events. 6 status effects: Poison, Weak, Vulnerable, Strength, Frail, Regen. 3 acts, 12 map rows each.</p>
    <ul>
      <li>Each turn: 3 Energy, draw 5 cards. Block fades at the start of your turn. Hand limit 10; the discard reshuffles into the draw pile.</li>
      <li>Click a card, then click an enemy to target it. Self and all-enemy cards play at once. Keys 1-9 select cards; Space or Enter ends the turn.</li>
      <li>Enemy intents show before they act: Attack with damage, Defend, Buff, Debuff, or a named special move. Plan block against the incoming total.</li>
      <li>Poison deals damage at turn start, then drops by 1. Weak cuts attack damage 25%. Vulnerable raises damage taken 50%. Strength adds damage per hit. Frail cuts Block gained 25%. Regen heals at turn start, then drops by 1.</li>
      <li>After a fight, pick 1 of 3 cards or skip. Elites and treasure give relics. Shops sell cards and a relic, and remove cards for a rising price. Rest sites heal 30% of max HP or upgrade one card.</li>
      <li>Bosses change moves below half HP. Your run saves after every action; add a seed on the title screen for a repeatable run.</li>
    </ul>
    <button class="big-btn" data-action="close-overlay">Close</button>
  </div></div>`;
}

export function deckHtml() {
  const run = state.run;
  const pick = state.pickMode;
  const title = pick === "remove" ? "Choose a card to remove" : pick === "upgrade" ? "Choose a card to upgrade" : `Your Deck (${run.deck.length} cards)`;
  const cards = run.deck.map((held, i) => {
    const card = resolveCard(held.id, held.up);
    const disabled = pick === "upgrade" && held.up ? 'disabled style="opacity:0.45"' : "";
    return `<div class="shop-item">${cardHtml(held, { index: i, button: true, extra: `data-action="deck-pick" data-deck-idx="${i}" ${disabled}` })}<div class="muted">${card.upgraded ? "Upgraded" : "Base"}</div></div>`;
  }).join("");
  return `<div class="overlay"><div class="overlay-box" style="max-width:980px">
    <h2>${title}</h2>
    <div class="deck-grid">${cards}</div>
    ${pick ? "" : '<button class="big-btn" data-action="close-overlay">Close</button>'}
    ${pick === "remove" || pick === "upgrade" ? '<button class="big-btn secondary" data-action="cancel-pick">Cancel</button>' : ""}
  </div></div>`;
}

export function mapHtml() {
  return `${hudHtml()}${mapSvg(state.run)}
    <p class="combat-hint" style="text-align:center">Gold-ringed rooms are reachable. The crown at the top is this act's boss.</p>`;
}

export function combatHtml() {
  const combat = state.combat;
  const run = state.run;
  const selectedCard = state.selected >= 0 ? resolveCard(combat.hand[state.selected].id, combat.hand[state.selected].up) : null;
  const targetable = selectedCard && selectedCard.target === "enemy";
  const enemies = combat.enemies.map((e, i) => enemyHtml(e, i, targetable)).join("");
  const hand = combat.hand.map((held, i) => {
    const card = resolveCard(held.id, held.up);
    const playable = canPlayCard(combat, i);
    return cardHtml(held, { index: i, playable, selected: i === state.selected, dim: !playable, keyHint: String(i + 1), extra: `data-action="card"` });
  }).join("");
  const powers = combat.powers.length ? `<span class="pile-counts"><span>Powers: ${combat.powers.map((p) => esc(p.kind)).join(", ")}</span></span>` : "";
  const logLines = combat.log.slice(-6).map(eventLine).filter(Boolean).map((l) => `<div>${esc(l)}</div>`).join("");
  const hint = targetable ? `Choose a target for ${esc(selectedCard.name)}.` : "Click a card to play it. Targeted cards then ask for an enemy.";
  return `${hudHtml()}
  <div class="combat-board" id="combat-board">
    <div class="combat-top">
      <span class="turn-label">Turn ${combat.turn} — ${run.combatKind === "boss" ? "Boss Fight" : run.combatKind === "elite" ? "Elite Fight" : "Fight"}</span>
      <span class="incoming-label">Incoming attack: ${incomingDamage(combat)}</span>
    </div>
    <div class="battlefield">${playerHtml(combat)}${enemies}</div>
    <div class="combat-controls">
      <div class="energy-orb"><span class="energy-num" id="energy-num">${combat.energy}</span><span class="energy-label">ENERGY</span></div>
      <div class="pile-counts"><span>Draw ${combat.drawPile.length}</span><span>Discard ${combat.discard.length}</span><span>Exhaust ${combat.exhaust.length}</span><span>Hand ${combat.hand.length}/10</span></div>
      ${powers}
      <span class="combat-hint">${hint}</span>
      <button class="end-turn-btn" data-action="end-turn">End Turn (Space)</button>
    </div>
    <div class="hand" id="hand">${hand || '<p class="muted">No cards in hand. End your turn.</p>'}</div>
    <div class="combat-log">${logLines || "<div>The fight begins.</div>"}</div>
  </div>`;
}

export function rewardHtml() {
  const run = state.run;
  const cards = run.rewardCards.map((id, i) => cardHtml({ id, up: false }, { index: i, extra: `data-action="reward-pick" data-reward-idx="${i}"` })).join("");
  const relicNote = run.lastRelic ? `<p><b>Relic gained:</b> ${esc(relicById(run.lastRelic).name)} — ${esc(relicById(run.lastRelic).desc)}</p>` : "";
  return `${hudHtml()}<div class="panel">
    <h2>Victory — Choose a Card</h2>
    <p>Gold gained. Pick 1 of 3 cards for your deck, or skip to keep it lean.</p>
    ${relicNote}
    <div class="card-grid">${cards}</div>
    <div class="title-buttons"><button class="big-btn secondary" data-action="reward-skip">Skip Reward</button></div>
  </div>`;
}

export function shopHtml() {
  const run = state.run;
  const cards = run.shopCards.map((item, i) => {
    if (item.sold) return `<div class="shop-item"><p class="muted">Sold</p></div>`;
    return `<div class="shop-item">${cardHtml({ id: item.id, up: false }, { extra: `data-action="shop-card" data-shop-idx="${i}"` })}<div class="price-tag">${item.price} gold</div></div>`;
  }).join("");
  const relic = run.shopRelic && !run.shopRelic.sold
    ? `<div class="choice-list"><button class="choice-btn" data-action="shop-relic">Buy relic: ${esc(relicById(run.shopRelic.id).name)} — ${esc(relicById(run.shopRelic.id).desc)} (${run.shopRelic.price} gold)</button></div>` : "";
  return `${hudHtml()}<div class="panel">
    <h2>Vault Shop</h2>
    <p>Buy cards and a relic, or pay to remove a card from your deck. Removal costs ${removalPrice(run)} gold and rises each use.</p>
    ${state.message ? `<p class="combat-hint">${esc(state.message)}</p>` : ""}
    <div class="card-grid">${cards}</div>
    ${relic}
    <div class="choice-list">
      <button class="choice-btn" data-action="shop-remove" ${run.gold < removalPrice(run) ? "disabled" : ""}>Remove a card (${removalPrice(run)} gold)</button>
      <button class="choice-btn" data-action="leave">Leave shop</button>
    </div>
  </div>`;
}

export function restHtml() {
  const run = state.run;
  return `${hudHtml()}<div class="panel">
    <h2>Rest Site</h2>
    <p>A brazier of thornwood. Rest to heal ${restHealAmount(run)} HP (30% of max), or forge one card into its upgraded version.</p>
    <div class="choice-list">
      <button class="choice-btn" data-action="rest-heal">Rest: heal ${restHealAmount(run)} HP</button>
      <button class="choice-btn" data-action="rest-upgrade">Forge: upgrade a card</button>
    </div>
  </div>`;
}

export function eventHtml() {
  const run = state.run;
  const ev = eventById(run.eventId) || EVENTS[0];
  if (state.eventResult) {
    return `${hudHtml()}<div class="panel"><h2>${esc(ev.name)}</h2><p>${esc(state.eventResult)}</p>
      <div class="choice-list"><button class="choice-btn" data-action="leave">Continue</button></div></div>`;
  }
  const choices = ev.choices.map((c, i) => `<button class="choice-btn" data-action="event-choice" data-choice-idx="${i}">${esc(c.label)}</button>`).join("");
  return `${hudHtml()}<div class="panel"><h2>${esc(ev.name)}</h2><p>${esc(ev.text)}</p><div class="choice-list">${choices}</div></div>`;
}

export function treasureHtml() {
  const run = state.run;
  const relic = run.treasureRelic ? relicById(run.treasureRelic) : null;
  return `${hudHtml()}<div class="panel"><h2>Treasure</h2>
    <p>A tithe chest opens on a bed of thorns.</p>
    ${relic ? `<p><b>${esc(relic.name)}</b> — ${esc(relic.desc)}</p>` : "<p>No relics remain in the vault.</p>"}
    <div class="choice-list"><button class="choice-btn" data-action="treasure-claim">${relic ? "Take the relic" : "Continue"}</button></div>
  </div>`;
}

export function endHtml(won) {
  const run = state.run;
  const s = run.stats;
  return `<div class="panel" style="text-align:center">
    <div class="end-title">${won ? "The Tithe Is Paid" : "The Ledger Closes"}</div>
    <p>${won ? "The Pale King, Unpaid falls. Every debt in the vault is settled." : "Your run ends in the thorns. The vault keeps its gold, this time."}</p>
    <div class="stats-grid">
      <div class="stat-box"><div class="stat-num">${s.floors}</div><div class="stat-label">Floor reached</div></div>
      <div class="stat-box"><div class="stat-num">${s.cardsPlayed}</div><div class="stat-label">Cards played</div></div>
      <div class="stat-box"><div class="stat-num">${s.damageDealt}</div><div class="stat-label">Damage dealt</div></div>
      <div class="stat-box"><div class="stat-num">${s.slain}</div><div class="stat-label">Enemies slain</div></div>
      <div class="stat-box"><div class="stat-num">${s.goldEarned}</div><div class="stat-label">Gold earned</div></div>
      <div class="stat-box"><div class="stat-num">${run.deck.length}</div><div class="stat-label">Final deck size</div></div>
    </div>
    <p class="muted">Seed ${esc(run.seed)} · Act ${run.act} of 3 · ${run.relics.length} relics collected</p>
    <div class="title-buttons"><button class="big-btn" data-action="new-run">New Run</button><button class="big-btn secondary" data-action="title">Title Screen</button></div>
  </div>`;
}

export function render() {
  let html = "";
  if (state.screen === "title") html = titleHtml();
  else if (state.screen === "map") html = mapHtml();
  else if (state.screen === "combat") html = combatHtml();
  else if (state.screen === "reward") html = rewardHtml();
  else if (state.screen === "shop") html = shopHtml();
  else if (state.screen === "rest") html = restHtml();
  else if (state.screen === "event") html = eventHtml();
  else if (state.screen === "treasure") html = treasureHtml();
  else if (state.screen === "victory") html = endHtml(true);
  else if (state.screen === "defeat") html = endHtml(false);
  if (state.overlay === "help") html += helpHtml();
  if (state.overlay === "deck") html += deckHtml();
  app.innerHTML = html;
}

export function goMap() {
  state.screen = "map";
  state.run.screen = "map";
  state.combat = null;
  state.selected = -1;
  state.message = "";
  state.eventResult = null;
  persist();
  render();
}

export function startCombat() {
  const run = state.run;
  const rng = runRng(run);
  state.combat = createCombat(run, run.pendingEnemies, rng);
  const events = [];
  startPlayerTurn(state.combat, run, rng, events);
  syncRng(run, rng);
  state.selected = -1;
  persist();
  render();
  spawnFloats(events);
}

export function resolveCombatEnd() {
  const run = state.run;
  const combat = state.combat;
  finishCombat(run, combat);
  if (combat.won) {
    playSfx("coin");
    const rng = runRng(run);
    afterCombatWin(run, rng);
    state.screen = run.screen;
    state.combat = null;
    if (run.over && run.won) clearRun();
    else persist();
    render();
  } else {
    run.over = true;
    run.won = false;
    state.screen = "defeat";
    state.combat = null;
    clearRun();
    render();
  }
}

export function afterPlay(events) {
  soundForEvents(events);
  const run = state.run;
  run.hp = state.combat.player.hp;
  state.selected = -1;
  persist();
  render();
  spawnFloats(events);
  if (state.combat.over) {
    setTimeout(resolveCombatEnd, 650);
  }
}

export function tryPlayCard(handIdx, targetIdx) {
  const combat = state.combat;
  if (!combat || combat.over) return;
  const card = resolveCard(combat.hand[handIdx].id, combat.hand[handIdx].up);
  if (!canPlayCard(combat, handIdx)) return;
  if (card.target === "enemy" && targetIdx === undefined) {
    state.selected = handIdx;
    playSfx("click");
    render();
    return;
  }
  const rng = runRng(state.run);
  const events = playCard(combat, state.run, rng, handIdx, targetIdx);
  syncRng(state.run, rng);
  if (events.length) afterPlay(events);
}

export function doEndTurn() {
  const combat = state.combat;
  if (!combat || combat.over) return;
  const rng = runRng(state.run);
  const events = endPlayerTurn(combat, state.run, rng);
  syncRng(state.run, rng);
  afterPlay(events);
}

export function newRun() {
  ensureAudio();
  const input = document.getElementById("seed-input");
  const seed = input && input.value.trim() ? input.value.trim() : state.seedInput;
  state.run = createRun(seed || undefined);
  state.combat = null;
  state.overlay = null;
  state.pickMode = null;
  state.eventResult = null;
  state.screen = "map";
  playSfx("coin");
  persist();
  render();
}

export function continueRun() {
  const saved = loadRun();
  if (!saved) return;
  ensureAudio();
  state.run = saved.run;
  state.combat = saved.combat;
  state.screen = saved.screen || saved.run.screen || "map";
  if (state.screen === "combat" && !state.combat) state.screen = "map";
  render();
}

export function finishPick(deckIdx) {
  const run = state.run;
  if (state.pickMode === "remove") {
    const removed = run.deck.splice(deckIdx, 1)[0];
    state.message = removed ? `Removed ${resolveCard(removed.id, removed.up).name}.` : "";
    if (state.screen === "shop") {
      run.removalCost += 25;
    }
  } else if (state.pickMode === "upgrade") {
    run.deck[deckIdx].up = true;
    state.message = `Upgraded ${resolveCard(run.deck[deckIdx].id, true).name}.`;
  }
  const fromShop = state.screen === "shop";
  const fromEvent = state.screen === "event";
  state.pickMode = null;
  state.overlay = null;
  if (fromShop) {
    persist();
    render();
  } else if (fromEvent) {
    state.eventResult = state.message || "Done.";
    if (run.over) { state.screen = "defeat"; clearRun(); }
    persist();
    render();
  } else {
    goMap();
  }
}

app.addEventListener("click", (ev) => {
  ensureAudio();
  const nodeEl = ev.target.closest("[data-node-id]");
  if (nodeEl && state.screen === "map") {
    const node = mapNode(state.run.map, Number(nodeEl.getAttribute("data-node-id")));
    const rng = runRng(state.run);
    enterNode(state.run, node, rng);
    playSfx("click");
    if (state.run.screen === "combat") {
      state.screen = "combat";
      startCombat();
    } else {
      state.screen = state.run.screen;
      if (state.screen === "treasure") {
        const rng2 = runRng(state.run);
        state.run.treasureRelic = randomRelic(state.run, rng2);
        syncRng(state.run, rng2);
      }
      persist();
      render();
    }
    return;
  }
  const enemyEl = ev.target.closest("[data-enemy-idx]");
  if (enemyEl && state.screen === "combat" && state.selected >= 0) {
    tryPlayCard(state.selected, Number(enemyEl.getAttribute("data-enemy-idx")));
    return;
  }
  const el = ev.target.closest("[data-action]");
  if (!el) return;
  const action = el.getAttribute("data-action");
  if (action === "new-run") newRun();
  else if (action === "continue") continueRun();
  else if (action === "title") { state.screen = "title"; state.overlay = null; render(); }
  else if (action === "help") { state.overlay = "help"; render(); }
  else if (action === "deck") { state.overlay = "deck"; state.pickMode = null; render(); }
  else if (action === "close-overlay") { state.overlay = null; render(); }
  else if (action === "mute") { setMuted(!isMuted()); saveMuted(isMuted()); render(); }
  else if (action === "quit") { clearRun(); state.run = null; state.combat = null; state.screen = "title"; render(); }
  else if (action === "card") tryPlayCard(Number(el.getAttribute("data-card-idx")));
  else if (action === "end-turn") doEndTurn();
  else if (action === "reward-pick") {
    const id = state.run.rewardCards[Number(el.getAttribute("data-reward-idx"))];
    state.run.deck.push({ id, up: false });
    playSfx("coin");
    goMap();
  } else if (action === "reward-skip") goMap();
  else if (action === "shop-card") {
    const item = state.run.shopCards[Number(el.getAttribute("data-shop-idx"))];
    if (state.run.gold >= item.price) {
      state.run.gold -= item.price;
      item.sold = true;
      state.run.deck.push({ id: item.id, up: false });
      state.message = `Bought ${resolveCard(item.id, false).name}.`;
      playSfx("coin");
    } else state.message = "Not enough gold.";
    persist(); render();
  } else if (action === "shop-relic") {
    const item = state.run.shopRelic;
    if (item && state.run.gold >= item.price) {
      state.run.gold -= item.price;
      item.sold = true;
      gainRelic(state.run, item.id);
      state.message = `Bought ${relicById(item.id).name}.`;
      playSfx("coin");
    } else state.message = "Not enough gold.";
    persist(); render();
  } else if (action === "shop-remove") {
    if (state.run.gold >= removalPrice(state.run)) {
      state.run.gold -= removalPrice(state.run);
      state.pickMode = "remove";
      state.overlay = "deck";
      render();
    }
  } else if (action === "rest-heal") {
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + restHealAmount(state.run));
    playSfx("coin");
    goMap();
  } else if (action === "rest-upgrade") {
    state.pickMode = "upgrade";
    state.overlay = "deck";
    render();
  } else if (action === "deck-pick") {
    if (state.pickMode) finishPick(Number(el.getAttribute("data-deck-idx")));
  } else if (action === "cancel-pick") {
    state.pickMode = null;
    state.overlay = null;
    if (state.screen === "rest") goMap();
    else render();
  } else if (action === "event-choice") {
    const evDef = eventById(state.run.eventId);
    const choice = evDef.choices[Number(el.getAttribute("data-choice-idx"))];
    const rng = runRng(state.run);
    const result = applyEventChoice(state.run, rng, choice);
    syncRng(state.run, rng);
    if (state.run.over) { state.screen = "defeat"; clearRun(); render(); return; }
    if (result.needsRemove) { state.pickMode = "remove"; state.overlay = "deck"; persist(); render(); return; }
    if (result.needsUpgrade) { state.pickMode = "upgrade"; state.overlay = "deck"; persist(); render(); return; }
    state.eventResult = result.message;
    playSfx("coin");
    persist(); render();
  } else if (action === "treasure-claim") {
    if (state.run.treasureRelic) gainRelic(state.run, state.run.treasureRelic);
    state.run.treasureRelic = null;
    playSfx("coin");
    goMap();
  } else if (action === "leave") goMap();
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "m" || ev.key === "M") { setMuted(!isMuted()); saveMuted(isMuted()); render(); return; }
  if (ev.key === "Escape") {
    if (state.overlay) { state.overlay = null; state.pickMode = null; render(); }
    else if (state.selected >= 0) { state.selected = -1; render(); }
    return;
  }
  if (state.screen !== "combat" || state.overlay) return;
  if (ev.key === " " || ev.key === "Enter") {
    ev.preventDefault();
    doEndTurn();
    return;
  }
  const num = Number(ev.key);
  if (num >= 1 && num <= 9) {
    const idx = num - 1;
    if (state.combat && idx < state.combat.hand.length) tryPlayCard(idx);
  }
});

window.__thornState = () => state;
render();
