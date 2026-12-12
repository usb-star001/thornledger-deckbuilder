// Combat engine: turns, energy, block, statuses, intents. DOM-free and Node-importable.
import { resolveCard } from "./data-cards.js";
import { enemyById } from "./data-enemies.js";
import { relicValue } from "./data-relics.js";

export function hashSeed(text) {
  let h = 2166136261;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed) {
  return { s: (typeof seed === "number" ? seed : hashSeed(seed)) >>> 0 || 1 };
}

export function rngNext(rng) {
  rng.s = (rng.s + 0x6d2b79f5) >>> 0;
  let t = rng.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function rngInt(rng, n) {
  return Math.floor(rngNext(rng) * n);
}

export function rngPick(rng, list) {
  return list[rngInt(rng, list.length)];
}

export function shuffle(rng, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rngInt(rng, i + 1);
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

export function emptyStatuses() {
  return { poison: 0, weak: 0, vulnerable: 0, strength: 0, frail: 0, regen: 0 };
}

export function scaleEnemyHp(base, act) {
  return Math.round(base * 0.76 * (1 + 0.1 * (act - 1)));
}

export function scaleMove(move, act) {
  const scaled = { ...move };
  if (scaled.dmg) scaled.dmg = Math.max(1, Math.round(scaled.dmg * 0.68 * (1 + 0.08 * (act - 1))));
  if (scaled.block) scaled.block = Math.round(scaled.block * 0.85);
  return scaled;
}

export function makeEnemyState(enemyId, act, rng) {
  const def = enemyById(enemyId);
  const hp = scaleEnemyHp(def.hp, act);
  return {
    id: def.id, name: def.name, tier: def.tier, glyph: def.glyph,
    hp, maxHp: hp, block: 0, statuses: emptyStatuses(),
    moves: def.moves.map((m) => scaleMove(m, act)),
    phase2: def.phase2 ? def.phase2.map((m) => scaleMove(m, act)) : null,
    moveIdx: rngInt(rng, def.moves.length), intent: null, phased: false, alive: true,
  };
}

export function currentMoves(enemy) {
  if (enemy.phased && enemy.phase2) return enemy.phase2;
  return enemy.moves;
}

export function chooseIntent(enemy) {
  const moves = currentMoves(enemy);
  enemy.intent = moves[enemy.moveIdx % moves.length];
  return enemy.intent;
}

export function intentText(move) {
  if (!move) return "Waiting";
  if (move.kind === "attack") {
    const hits = move.hits || 1;
    return hits > 1 ? `Attack ${move.dmg} x${hits}` : `Attack ${move.dmg}`;
  }
  if (move.kind === "defend") return `Defend ${move.block || 0}`;
  if (move.kind === "buff") return "Buff";
  if (move.kind === "debuff") return "Debuff";
  return move.label || "Special";
}

export function incomingDamage(combat) {
  let total = 0;
  for (const e of combat.enemies) {
    if (!e.alive || !e.intent || e.intent.kind !== "attack") continue;
    total += modifiedDamage(e.intent.dmg, e, combat.player) * (e.intent.hits || 1);
  }
  return total;
}

export function modifiedDamage(base, attacker, defender) {
  let dmg = base + (attacker.statuses.strength || 0);
  if (attacker.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defender.statuses.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function dealDamage(target, amount, events, label) {
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const hpLoss = amount - blocked;
  target.hp -= hpLoss;
  events.push({ type: "damage", label, amount, blocked, hpLoss });
  return hpLoss;
}

export function gainBlock(unit, amount, events, label) {
  let gain = amount;
  if (unit.statuses.frail > 0) gain = Math.floor(gain * 0.75);
  unit.block += gain;
  events.push({ type: "block", label, amount: gain });
  return gain;
}

export function applyStatus(unit, key, amount, events, label) {
  unit.statuses[key] = (unit.statuses[key] || 0) + amount;
  events.push({ type: "status", label, key, amount });
}

export function tickStartStatuses(unit, events, label) {
  if (unit.statuses.poison > 0) {
    const dmg = unit.statuses.poison;
    unit.hp -= dmg;
    unit.statuses.poison -= 1;
    events.push({ type: "poison", label, amount: dmg });
  }
  if (unit.statuses.regen > 0 && unit.hp > 0) {
    const heal = unit.statuses.regen;
    unit.hp = Math.min(unit.maxHp, unit.hp + heal);
    unit.statuses.regen -= 1;
    events.push({ type: "heal", label, amount: heal });
  }
}

export function tickEndStatuses(unit) {
  for (const key of ["weak", "vulnerable", "frail"]) {
    if (unit.statuses[key] > 0) unit.statuses[key] -= 1;
  }
}

export function checkEnemyDeaths(combat, run, events) {
  for (const e of combat.enemies) {
    if (e.alive && e.hp <= 0) {
      e.alive = false;
      e.hp = 0;
      combat.stats.slain += 1;
      run.stats.slain += 1;
      events.push({ type: "enemyDeath", label: e.name });
      const heal = relicValue(run.relics, "healOnKill");
      if (heal > 0) {
        combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + heal);
        events.push({ type: "heal", label: "You", amount: heal });
      }
    }
  }
}

export function checkBossPhase(enemy, events) {
  const def = enemyById(enemy.id);
  if (def.tier === "boss" && def.phase2 && !enemy.phased && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phased = true;
    enemy.moveIdx = 0;
    chooseIntent(enemy);
    events.push({ type: "phase", label: enemy.name });
  }
}

export function createCombat(run, enemyIds, rng) {
  const combat = {
    player: { hp: run.hp, maxHp: run.maxHp, block: 0, statuses: emptyStatuses() },
    enemies: enemyIds.map((id) => makeEnemyState(id, run.act, rng)),
    drawPile: shuffle(rng, run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 0, turn: 0, powers: [], over: false, won: false,
    stats: { cardsPlayed: 0, damageDealt: 0, slain: 0 },
    log: [],
  };
  const startBlock = relicValue(run.relics, "startBlock");
  if (startBlock > 0) combat.player.block += startBlock;
  combat.player.statuses.strength += relicValue(run.relics, "startStrength");
  combat.player.statuses.regen += relicValue(run.relics, "startRegen");
  const startPoison = relicValue(run.relics, "startPoisonAll");
  if (startPoison > 0) for (const e of combat.enemies) e.statuses.poison += startPoison;
  for (const e of combat.enemies) chooseIntent(e);
  return combat;
}

export function drawCards(combat, rng, count, events) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) break;
      combat.drawPile = shuffle(rng, combat.discard);
      combat.discard = [];
      events.push({ type: "reshuffle", label: "Deck" });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function startPlayerTurn(combat, run, rng, events) {
  combat.turn += 1;
  combat.player.block = 0;
  tickStartStatuses(combat.player, events, "You");
  checkEnemyDeaths(combat, run, events);
  if (combat.player.hp <= 0) { combat.over = true; combat.won = false; return; }
  if (combat.enemies.every((e) => !e.alive)) { combat.over = true; combat.won = true; return; }
  let energy = 3;
  let draw = 5;
  for (const p of combat.powers) {
    if (p.kind === "blockTurn") gainBlock(combat.player, p.value, events, "You");
    if (p.kind === "throne") { gainBlock(combat.player, p.value, events, "You"); combat.player.statuses.strength += p.value; }
    if (p.kind === "regenTurn") combat.player.statuses.regen += p.value;
    if (p.kind === "strengthTurn") combat.player.statuses.strength += p.value;
    if (p.kind === "drawTurn") draw += p.value;
    if (p.kind === "energyTurn") energy += p.value;
  }
  const blockPerTurn = relicValue(run.relics, "blockPerTurn");
  if (blockPerTurn > 0) gainBlock(combat.player, blockPerTurn, events, "You");
  draw += relicValue(run.relics, "drawPerTurn");
  if (combat.turn === 1) {
    draw += relicValue(run.relics, "firstTurnDraw");
    energy += relicValue(run.relics, "firstTurnEnergy");
  }
  if (combat.turn % 3 === 0) energy += relicValue(run.relics, "energyEvery3");
  combat.energy = energy;
  drawCards(combat, rng, draw, events);
  events.push({ type: "turnStart", label: `Turn ${combat.turn}` });
}

export function canPlayCard(combat, handIdx) {
  const held = combat.hand[handIdx];
  if (!held || combat.over) return false;
  const card = resolveCard(held.id, held.up);
  return card && combat.energy >= card.cost;
}

export function playCard(combat, run, rng, handIdx, targetIdx) {
  const events = [];
  if (!canPlayCard(combat, handIdx)) return events;
  const held = combat.hand[handIdx];
  const card = resolveCard(held.id, held.up);
  const needsTarget = card.target === "enemy";
  if (needsTarget) {
    const t = combat.enemies[targetIdx];
    if (!t || !t.alive) return events;
  }
  combat.energy -= card.cost;
  combat.hand.splice(handIdx, 1);
  combat.stats.cardsPlayed += 1;
  run.stats.cardsPlayed += 1;
  events.push({ type: "cardPlay", label: card.name, cardType: card.type });
  const targets = card.target === "all" ? combat.enemies.filter((e) => e.alive)
    : needsTarget ? [combat.enemies[targetIdx]] : [];
  const dmgBonus = relicValue(run.relics, "damageBonus");
  if (card.dmg) {
    for (const target of targets) {
      for (let h = 0; h < (card.hits || 1); h++) {
        if (!target.alive) break;
        const dmg = modifiedDamage(card.dmg + dmgBonus, combat.player, target);
        const loss = dealDamage(target, dmg, events, target.name);
        combat.stats.damageDealt += loss;
        run.stats.damageDealt += loss;
        for (const p of combat.powers) {
          if (p.kind === "poisonOnAttack") applyStatus(target, "poison", p.value, events, target.name);
        }
        if (target.hp <= 0) checkEnemyDeaths(combat, run, events);
        else checkBossPhase(target, events);
      }
    }
  }
  if (card.type === "Attack") {
    for (const p of combat.powers) {
      if (p.kind === "blockOnAttack") gainBlock(combat.player, p.value, events, "You");
    }
  }
  for (const key of ["poison", "weak", "vulnerable"]) {
    if (card[key]) for (const target of targets) if (target.alive) applyStatus(target, key, card[key], events, target.name);
  }
  if (card.block) gainBlock(combat.player, card.block, events, "You");
  if (card.strength) applyStatus(combat.player, "strength", card.strength, events, "You");
  if (card.regen) applyStatus(combat.player, "regen", card.regen, events, "You");
  if (card.heal) {
    combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + card.heal);
    events.push({ type: "heal", label: "You", amount: card.heal });
  }
  if (card.energy) combat.energy += card.energy;
  if (card.draw) drawCards(combat, rng, card.draw, events);
  if (card.power) {
    combat.powers.push({ kind: card.power, value: card.powerValue || 1 });
    events.push({ type: "power", label: card.name });
  }
  if (card.exhaust || card.type === "Power") combat.exhaust.push(held);
  else combat.discard.push(held);
  checkEnemyDeaths(combat, run, events);
  if (combat.enemies.every((e) => !e.alive)) { combat.over = true; combat.won = true; events.push({ type: "victory", label: "Combat won" }); }
  combat.log.push(...events);
  return events;
}

export function executeEnemyMove(combat, run, enemy, events) {
  const move = enemy.intent;
  if (!move || !enemy.alive) return;
  events.push({ type: "enemyMove", label: enemy.name, move: move.label });
  if (move.kind === "attack" || move.dmg) {
    for (let h = 0; h < (move.hits || 1); h++) {
      if (combat.player.hp <= 0) break;
      const dmg = modifiedDamage(move.dmg || 0, enemy, combat.player);
      dealDamage(combat.player, dmg, events, "You");
    }
  }
  if (move.block) gainBlock(enemy, move.block, events, enemy.name);
  if (move.healSelf) {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.healSelf);
    events.push({ type: "heal", label: enemy.name, amount: move.healSelf });
  }
  if (move.strength) applyStatus(enemy, "strength", move.strength, events, enemy.name);
  if (move.regen) applyStatus(enemy, "regen", move.regen, events, enemy.name);
  for (const key of ["poison", "weak", "vulnerable", "frail"]) {
    if (move[key]) applyStatus(combat.player, key, move[key], events, "You");
  }
  if (move.stealGold) {
    const stolen = Math.min(run.gold, move.stealGold);
    run.gold -= stolen;
    events.push({ type: "steal", label: enemy.name, amount: stolen });
  }
}

export function endPlayerTurn(combat, run, rng) {
  const events = [];
  if (combat.over) return events;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  tickEndStatuses(combat.player);
  for (const enemy of combat.enemies) {
    if (!enemy.alive) continue;
    enemy.block = 0;
    tickStartStatuses(enemy, events, enemy.name);
    if (enemy.hp <= 0) { checkEnemyDeaths(combat, run, events); continue; }
    executeEnemyMove(combat, run, enemy, events);
    tickEndStatuses(enemy);
    enemy.moveIdx += 1;
    chooseIntent(enemy);
    if (combat.player.hp <= 0) break;
  }
  checkEnemyDeaths(combat, run, events);
  if (combat.player.hp <= 0) {
    combat.player.hp = 0;
    combat.over = true; combat.won = false;
    events.push({ type: "defeat", label: "You fell" });
  } else if (combat.enemies.every((e) => !e.alive)) {
    combat.over = true; combat.won = true;
    events.push({ type: "victory", label: "Combat won" });
  } else {
    startPlayerTurn(combat, run, rng, events);
  }
  combat.log.push(...events);
  return events;
}

export function finishCombat(run, combat) {
  run.hp = Math.max(0, combat.player.hp);
  run.maxHp = combat.player.maxHp;
  if (combat.won) {
    const heal = relicValue(run.relics, "healAfterCombat");
    if (heal > 0) run.hp = Math.min(run.maxHp, run.hp + heal);
  }
}
