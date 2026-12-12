// Run engine: map generation, rewards, shop, rest, events. DOM-free and Node-importable.
import { CARDS, STARTING_DECK, cardValue, resolveCard } from "./data-cards.js";
import { bossForAct, enemiesForAct } from "./data-enemies.js";
import { EVENTS, RELICS, relicValue } from "./data-relics.js";
import { hashSeed, makeRng, rngInt, rngNext, rngPick, shuffle } from "./engine-combat.js";

export const ACT_NAMES = ["Act I — Thorn Vault", "Act II — Pale Ledger", "Act III — The Unpaid Throne"];
export const MAP_ROWS = 12;

export function nodeTypeForRow(row, rng) {
  if (row === 0) return "fight";
  if (row === MAP_ROWS - 1) return "boss";
  if (row === MAP_ROWS - 2) return rngNext(rng) < 0.75 ? "rest" : "shop";
  const roll = rngNext(rng);
  if (roll < 0.36) return "fight";
  if (roll < 0.44) return row >= 3 ? "elite" : "fight";
  if (roll < 0.57) return "event";
  if (roll < 0.75) return "rest";
  if (roll < 0.86) return "shop";
  return "treasure";
}

export function generateMap(act, rng) {
  const rows = [];
  let id = 0;
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === MAP_ROWS - 1 ? 1 : 2 + rngInt(rng, 3);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      const x = count === 1 ? 0.5 : (col + 0.5) / count + (rngNext(rng) - 0.5) * 0.04;
      nodes.push({ id: id++, row, col, x, type: nodeTypeForRow(row, rng), next: [], visited: false });
    }
    rows.push(nodes);
  }
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const here = rows[row];
    const below = rows[row + 1];
    for (const node of here) {
      const sorted = [...below].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (below.length > 1 && rngNext(rng) < 0.45) {
        const second = sorted[1];
        if (!node.next.includes(second.id)) node.next.push(second.id);
      }
    }
    for (const target of below) {
      const hasIncoming = here.some((n) => n.next.includes(target.id));
      if (!hasIncoming) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { act, rows, bossId: rows[MAP_ROWS - 1][0].id };
}

export function mapNode(map, nodeId) {
  for (const row of map.rows) {
    const found = row.find((n) => n.id === nodeId);
    if (found) return found;
  }
  return null;
}

export function availableNodes(run) {
  if (run.currentNodeId === null || run.currentNodeId === undefined) return run.map.rows[0];
  const current = mapNode(run.map, run.currentNodeId);
  if (!current) return [];
  return current.next.map((id) => mapNode(run.map, id)).filter(Boolean);
}

export function createRun(seedText) {
  const seed = seedText === undefined || seedText === null || seedText === "" ? String(Math.floor(Math.random() * 1e9)) : String(seedText);
  const rng = makeRng(hashSeed(seed));
  const run = {
    seed, rngS: rng.s, act: 1, hp: 85, maxHp: 85, gold: 99,
    deck: STARTING_DECK.map((id) => ({ id, up: false })),
    relics: [], removalCost: 75, currentNodeId: null, floor: 0,
    map: null, screen: "map", combatKind: null, pendingEnemies: [],
    rewardCards: [], shopCards: [], shopRelic: null, eventId: null, eventDone: false,
    stats: { cardsPlayed: 0, damageDealt: 0, slain: 0, goldEarned: 0, floors: 0 },
    over: false, won: false,
  };
  run.map = generateMap(1, rng);
  run.rngS = rng.s;
  return run;
}

export function runRng(run) {
  return { s: run.rngS >>> 0 || 1 };
}

export function syncRng(run, rng) {
  run.rngS = rng.s;
}

export function encounterFor(run, kind, rng) {
  if (kind === "boss") return [bossForAct(run.act).id];
  if (kind === "elite") {
    const pool = enemiesForAct(run.act, "elite");
    const list = pool.length ? pool : enemiesForAct(Math.min(3, run.act + 1), "elite");
    return [rngPick(rng, list).id];
  }
  const pool = enemiesForAct(run.act, "normal");
  let count = 1 + rngInt(rng, 2);
  if (run.act === 3 && rngNext(rng) < 0.25) count = 3;
  if (run.floor <= 2) count = Math.min(count, 2);
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(rngPick(rng, pool).id);
  if (run.act === 1 && run.floor === 0) return ["thorn-pup", "vault-rat"];
  return ids;
}

export function goldReward(run, kind, rng) {
  let base = 14 + rngInt(rng, 12) + run.act * 3;
  if (kind === "elite") base += 18;
  if (kind === "boss") base += 45;
  const bonus = relicValue(run.relics, "goldBonus");
  return Math.round(base * (1 + bonus));
}

export function gainGold(run, amount) {
  run.gold += amount;
  if (amount > 0) run.stats.goldEarned += amount;
}

export function rewardPool() {
  return CARDS.filter((c) => !STARTING_DECK.includes(c.id));
}

export function pickRewardCards(run, rng, count) {
  const pool = rewardPool();
  const weighted = [];
  for (const card of pool) {
    const w = card.rarity === "common" ? 5 : card.rarity === "uncommon" ? 4 : card.rarity === "rare" ? 2 : card.rarity === "epic" ? 1 : 0.5;
    weighted.push({ card, w });
  }
  const picks = [];
  const used = new Set();
  while (picks.length < count && used.size < pool.length) {
    let total = 0;
    for (const e of weighted) if (!used.has(e.card.id)) total += e.w;
    let roll = rngNext(rng) * total;
    for (const e of weighted) {
      if (used.has(e.card.id)) continue;
      roll -= e.w;
      if (roll <= 0) { picks.push(e.card.id); used.add(e.card.id); break; }
    }
  }
  return picks;
}

export function randomRelic(run, rng) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!pool.length) return null;
  return rngPick(rng, pool).id;
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === "ledger-stone") { run.maxHp += 8; run.hp += 8; }
  if (relicId === "vault-map") gainGold(run, 50);
}

export function cardPrice(card, run) {
  const base = card.rarity === "common" ? 45 : card.rarity === "uncommon" ? 65 : card.rarity === "rare" ? 95 : card.rarity === "epic" ? 140 : 190;
  const discount = relicValue(run.relics, "shopDiscount");
  return Math.round(base * (1 - discount));
}

export function removalPrice(run) {
  const discount = relicValue(run.relics, "removalDiscount");
  return Math.round(run.removalCost * (1 - discount));
}

export function makeShop(run, rng) {
  const cards = pickRewardCards(run, rng, 5);
  run.shopCards = cards.map((id) => ({ id, price: cardPrice(resolveCard(id, false), run), sold: false }));
  const relicId = randomRelic(run, rng);
  run.shopRelic = relicId ? { id: relicId, price: Math.round(150 * (1 - relicValue(run.relics, "shopDiscount"))), sold: false } : null;
}

export function restHealAmount(run) {
  return Math.floor(run.maxHp * 0.3);
}

export function applyEventChoice(run, rng, choice) {
  const result = { message: "", needsRemove: false, needsUpgrade: false, cardGained: null, relicGained: null };
  switch (choice.effect) {
    case "payHeal":
      if (run.gold < choice.cost) { result.message = "Not enough gold."; return result; }
      run.gold -= choice.cost;
      run.hp = Math.min(run.maxHp, run.hp + choice.heal);
      result.message = `Paid ${choice.cost} gold. Healed ${choice.heal} HP.`;
      break;
    case "bloodRelic": {
      run.hp -= choice.hpLoss;
      const relicId = randomRelic(run, rng);
      if (relicId) { gainRelic(run, relicId); result.relicGained = relicId; }
      result.message = `Lost ${choice.hpLoss} HP. Gained a relic.`;
      if (run.hp <= 0) { run.hp = 0; run.over = true; run.won = false; }
      break;
    }
    case "buyCard": {
      if (run.gold < choice.cost) { result.message = "Not enough gold."; return result; }
      run.gold -= choice.cost;
      const picks = pickRewardCards(run, rng, 1);
      run.deck.push({ id: picks[0], up: false });
      result.cardGained = picks[0];
      result.message = "Bought a card for your deck.";
      break;
    }
    case "sellCard":
      result.needsRemove = true;
      gainGold(run, choice.gold);
      result.message = `Choose a card to sell for ${choice.gold} gold.`;
      break;
    case "heal":
      run.hp = Math.min(run.maxHp, run.hp + choice.heal);
      result.message = `Healed ${choice.heal} HP.`;
      break;
    case "maxHp":
      run.maxHp += choice.value;
      run.hp += choice.value;
      result.message = `Gained ${choice.value} max HP.`;
      break;
    case "goldHp":
      gainGold(run, choice.gold);
      run.hp -= choice.hpLoss;
      result.message = `Gained ${choice.gold} gold. Lost ${choice.hpLoss} HP.`;
      if (run.hp <= 0) { run.hp = 0; run.over = true; run.won = false; }
      break;
    case "upgrade":
      result.needsUpgrade = true;
      result.message = "Choose a card to upgrade.";
      break;
    case "randomCard": {
      const picks = pickRewardCards(run, rng, 1);
      run.deck.push({ id: picks[0], up: false });
      result.cardGained = picks[0];
      result.message = "A new card joins your deck.";
      break;
    }
    case "removeCard":
      result.needsRemove = true;
      result.message = "Choose a card to remove.";
      break;
    case "loseGold": {
      const lost = Math.min(run.gold, choice.gold);
      run.gold -= lost;
      result.message = `Lost ${lost} gold.`;
      break;
    }
    default:
      result.message = "You walk away.";
  }
  return result;
}

export function enterNode(run, node, rng) {
  run.currentNodeId = node.id;
  node.visited = true;
  run.floor = node.row + 1 + (run.act - 1) * MAP_ROWS;
  run.stats.floors = Math.max(run.stats.floors, run.floor);
  if (node.type === "fight" || node.type === "elite" || node.type === "boss") {
    run.combatKind = node.type;
    run.pendingEnemies = encounterFor(run, node.type, rng);
    run.screen = "combat";
  } else if (node.type === "shop") {
    makeShop(run, rng);
    run.screen = "shop";
  } else if (node.type === "rest") {
    run.screen = "rest";
  } else if (node.type === "treasure") {
    run.screen = "treasure";
  } else if (node.type === "event") {
    run.eventId = rngPick(rng, EVENTS).id;
    run.eventDone = false;
    run.screen = "event";
  }
  syncRng(run, rng);
}

export function afterCombatWin(run, rng) {
  const kind = run.combatKind;
  gainGold(run, goldReward(run, kind, rng));
  if (kind === "elite") {
    const relicId = randomRelic(run, rng);
    if (relicId) gainRelic(run, relicId);
    run.lastRelic = relicId;
  } else {
    run.lastRelic = null;
  }
  if (kind === "boss") {
    const heal = relicValue(run.relics, "healOnBoss");
    if (heal > 0) run.hp = Math.min(run.maxHp, run.hp + heal);
    if (run.act >= 3) {
      run.over = true;
      run.won = true;
      run.screen = "victory";
      syncRng(run, rng);
      return;
    }
    run.act += 1;
    run.currentNodeId = null;
    run.map = generateMap(run.act, rng);
    run.rewardCards = pickRewardCards(run, rng, 3);
    run.screen = "reward";
    run.afterReward = "map";
    syncRng(run, rng);
    return;
  }
  run.rewardCards = pickRewardCards(run, rng, 3);
  run.screen = "reward";
  run.afterReward = "map";
  syncRng(run, rng);
}

export function bestRewardIndex(run) {
  let best = -1;
  let bestValue = -Infinity;
  run.rewardCards.forEach((id, i) => {
    const v = cardValue(resolveCard(id, false));
    if (v > bestValue) { bestValue = v; best = i; }
  });
  return best;
}

export function deckSummary(run) {
  return { size: run.deck.length, upgraded: run.deck.filter((c) => c.up).length };
}

export { shuffle };
