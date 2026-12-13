// combat.js — the turn-based combat engine: energy, block, 8 status effects,
// intents, powers, relic hooks and potion effects. Rendering lives in render.js;
// the engine records animation events that render.js plays back.

import { CARD_BY_ID, cardFx } from './data-cards.js';
import { POTION_BY_ID } from './data-relics.js';
import { relicFx } from './state.js';

export function blankStatuses() {
  return { poison: 0, burn: 0, weak: 0, vuln: 0, frail: 0, str: 0, dex: 0, thorns: 0, regen: 0 };
}

export function startCombat(run, foeDefs, rng) {
  const combat = {
    rng,
    turn: 1,
    over: false,
    won: false,
    events: [],
    log: [],
    foes: foeDefs.map((def) => ({
      def,
      hp: rng.int(def.hp[0], def.hp[1]),
      maxHp: 0,
      block: 0,
      statuses: blankStatuses(),
      moveIdx: 0,
      dead: false,
    })),
    player: {
      block: 0,
      energy: 3,
      statuses: blankStatuses(),
      powers: {},
      attackedThisTurn: false,
      firstCardPlayed: false,
      cardsThisTurn: 0,
    },
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    exhaust: [],
  };
  for (const f of combat.foes) f.maxHp = f.hp;
  const p = combat.player;
  p.statuses.str += relicFx(run, 'startStr') || 0;
  p.statuses.dex += relicFx(run, 'startDex') || 0;
  p.statuses.thorns += relicFx(run, 'startThorns') || 0;
  p.statuses.regen += relicFx(run, 'startRegen') || 0;
  gainBlock(combat, run, relicFx(run, 'startBlock') || 0);
  const startBurn = relicFx(run, 'startBurn') || 0;
  const startPoison = relicFx(run, 'startPoison') || 0;
  for (const f of combat.foes) {
    f.statuses.burn += startBurn;
    f.statuses.poison += startPoison;
  }
  p.energy = 3 + (relicFx(run, 'energyPerTurn') || 0) + (relicFx(run, 'firstTurnEnergy') || 0);
  drawCards(combat, run, 5 + (relicFx(run, 'firstTurnDraw') || 0));
  log(combat, `Turn 1 — ${combat.foes.map((f) => f.def.name).join(', ')} ${combat.foes.length > 1 ? 'block' : 'blocks'} the way.`);
  return combat;
}

function log(combat, text) {
  combat.log.unshift(text);
  if (combat.log.length > 30) combat.log.pop();
}

function ev(combat, e) {
  combat.events.push(e);
}

export function currentMove(foe) {
  return foe.def.moves[foe.moveIdx % foe.def.moves.length];
}

export function drawCards(combat, run, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = combat.rng.shuffle(combat.discard);
      combat.discard = [];
      log(combat, 'Discard pile shuffled into the draw pile.');
    }
    combat.hand.push(combat.drawPile.pop());
    ev(combat, { type: 'draw' });
  }
}

function gainBlock(combat, run, amount) {
  if (!amount) return;
  const p = combat.player;
  let total = amount + p.statuses.dex;
  if (p.statuses.frail > 0) total = Math.floor(total * 0.75);
  p.block += total;
  ev(combat, { type: 'block', amount: total });
  if (p.powers.juggernaut) {
    const alive = combat.foes.filter((f) => !f.dead);
    if (alive.length) damageFoe(combat, run, combat.rng.pick(alive), p.powers.juggernaut, 'Juggernaut');
  }
}

export function damageFoe(combat, run, foe, base, source) {
  if (foe.dead) return 0;
  const p = combat.player;
  let dmg = base + p.statuses.str + (relicFx(run, 'attackBonus') || 0);
  if (source === 'Juggernaut') dmg = base;
  if (p.nextAttackDouble && source !== 'Juggernaut' && base > 0) {
    dmg *= 2;
    p.nextAttackDouble = false;
    log(combat, 'Second Toll doubles the strike!');
  }
  if (p.statuses.weak > 0 && source !== 'Juggernaut') dmg = Math.floor(dmg * 0.75);
  if (foe.statuses.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  run.stats.damageDealt += dealt;
  ev(combat, { type: 'dmgFoe', foe, amount: dealt, blocked });
  if (foe.hp <= 0) {
    foe.dead = true;
    foe.hp = 0;
    run.stats.kills += 1;
    ev(combat, { type: 'kill', foe });
    log(combat, `${foe.def.name} is silenced.`);
  }
  return dealt;
}

function damagePlayer(combat, run, base, attacker) {
  const p = combat.player;
  let dmg = base;
  if (attacker) {
    dmg += attacker.statuses.str;
    if (attacker.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
  }
  if (p.statuses.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(p.block, dmg);
  p.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  ev(combat, { type: 'dmgPlayer', amount: dealt, blocked });
  if (attacker && p.statuses.thorns > 0 && dealt + blocked > 0) {
    attacker.hp -= p.statuses.thorns;
    ev(combat, { type: 'dmgFoe', foe: attacker, amount: p.statuses.thorns, blocked: 0, thorns: true });
    if (attacker.hp <= 0 && !attacker.dead) {
      attacker.dead = true;
      attacker.hp = 0;
      run.stats.kills += 1;
      ev(combat, { type: 'kill', foe: attacker });
    }
  }
  if (run.hp <= 0) {
    if (p.powers.revive) {
      p.powers.revive = false;
      run.hp = 25;
      ev(combat, { type: 'revive' });
      log(combat, 'The Second Bell tolls — you rise with 25 HP!');
    } else {
      run.hp = 0;
      combat.over = true;
      combat.won = false;
    }
  }
  return dealt;
}

function applyToFoe(foe, fx) {
  if (fx.poison) foe.statuses.poison += fx.poison;
  if (fx.burn) foe.statuses.burn += fx.burn;
  if (fx.weak) foe.statuses.weak += fx.weak;
  if (fx.vuln) foe.statuses.vuln += fx.vuln;
  if (fx.frail) foe.statuses.frail += fx.frail;
}

function targetsOf(combat, fx, targetIdx) {
  const alive = combat.foes.filter((f) => !f.dead);
  if (fx.aoe) return alive;
  const t = combat.foes[targetIdx];
  return t && !t.dead ? [t] : alive.slice(0, 1);
}

export function cardCost(combat, run, card) {
  // the printed cost shown on the card face
  return CARD_BY_ID[card.id].cost;
}

export function payCost(combat, run, card) {
  // what playing actually charges: the Bell Rope relic makes the first card free
  if (!combat.player.firstCardPlayed && relicFx(run, 'firstCardFree')) return 0;
  return CARD_BY_ID[card.id].cost;
}

export function canPlay(combat, run, card) {
  return !combat.over && combat.player.energy >= payCost(combat, run, card);
}

export function playCard(combat, run, handIdx, targetIdx) {
  const card = combat.hand[handIdx];
  if (!card || !canPlay(combat, run, card)) return false;
  const def = CARD_BY_ID[card.id];
  const fx = cardFx({ ...def, upgraded: card.upgraded });
  const p = combat.player;
  p.energy -= payCost(combat, run, card);
  p.firstCardPlayed = true;
  p.cardsThisTurn += 1;
  run.stats.cardsPlayed += 1;
  combat.hand.splice(handIdx, 1);
  ev(combat, { type: 'play', card });
  log(combat, `Played ${def.name}${card.upgraded ? '+' : ''}.`);

  const doEffects = () => {
    const targets = targetsOf(combat, fx, targetIdx);
    if (fx.dmgEqBlock) {
      for (const t of targets) damageFoe(combat, run, t, p.block, def.name);
    } else if (fx.dmgPerHand) {
      for (const t of targets) damageFoe(combat, run, t, fx.dmgPerHand * (combat.hand.length + 1), def.name);
    } else if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        if (fx.randomHits) {
          const alive = combat.foes.filter((f) => !f.dead);
          if (!alive.length) break;
          const t = combat.rng.pick(alive);
          const dealt = damageFoe(combat, run, t, fx.dmg, def.name);
          if (fx.poisonEqDmg) t.statuses.poison += dealt;
        } else {
          for (const t of targets) {
            let base = fx.dmg;
            if (fx.dmgPerCardPlayed) base += fx.dmgPerCardPlayed * Math.max(0, p.cardsThisTurn - 1);
            if (fx.execute && t.hp <= t.maxHp / 2) base *= 2;
            const dealt = damageFoe(combat, run, t, base, def.name);
            if (fx.poisonEqDmg) t.statuses.poison += dealt;
            if (fx.lifesteal) healPlayer(combat, run, Math.floor(dealt / 2));
          }
        }
      }
    }
    if (fx.dmgIfPoisoned) {
      for (const t of combat.foes.filter((f) => !f.dead && f.statuses.poison > 0)) {
        t.hp -= fx.dmgIfPoisoned;
        ev(combat, { type: 'dmgFoe', foe: t, amount: fx.dmgIfPoisoned, blocked: 0 });
        if (t.hp <= 0) { t.dead = true; t.hp = 0; run.stats.kills += 1; ev(combat, { type: 'kill', foe: t }); }
      }
    }
    for (const t of targets) applyToFoe(t, fx);
    if (fx.block) gainBlock(combat, run, fx.block);
    if (fx.doubleBlock) { p.block *= 2; ev(combat, { type: 'block', amount: p.block }); }
    if (fx.blockEqDiscard) gainBlock(combat, run, Math.min(15, combat.discard.length));
    if (fx.draw) drawCards(combat, run, fx.draw);
    if (fx.energy) p.energy += fx.energy;
    if (fx.comboEnergy && p.attackedThisTurn) p.energy += 1;
    if (fx.heal) healPlayer(combat, run, fx.heal);
    if (fx.str) p.statuses.str += fx.str;
    if (fx.dex) p.statuses.dex += fx.dex;
    if (fx.thorns) p.statuses.thorns += fx.thorns;
    if (fx.regen) p.statuses.regen += fx.regen;
    if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; ev(combat, { type: 'gold', amount: fx.gold }); }
    if (fx.selfDmg) damagePlayer(combat, run, fx.selfDmg, null);
    if (fx.powerDraw) p.powers.draw = (p.powers.draw || 0) + fx.powerDraw;
    if (fx.powerBurn) p.powers.burn = (p.powers.burn || 0) + fx.powerBurn;
    if (fx.powerPoison) p.powers.poison = (p.powers.poison || 0) + fx.powerPoison;
    if (fx.powerStr) p.powers.str = (p.powers.str || 0) + fx.powerStr;
    if (fx.powerBlock) p.powers.block = (p.powers.block || 0) + fx.powerBlock;
    if (fx.powerJuggernaut) p.powers.juggernaut = (p.powers.juggernaut || 0) + fx.powerJuggernaut;
    if (fx.powerBarricade) p.powers.barricade = true;
    if (fx.powerRevive) p.powers.revive = true;
    if (fx.powerEcho) p.powers.echo = true;
    if (fx.nextAttackDouble) p.nextAttackDouble = true;
  };

  const isFirstAttack = def.type === 'attack' && !p.attackedThisTurn;
  doEffects();
  if (def.type === 'attack') {
    if (isFirstAttack && p.powers.echo) {
      log(combat, 'Echoing Toll repeats the attack!');
      doEffects();
    }
    p.attackedThisTurn = true;
  }

  if (def.type === 'power' || fx.exhaustSelf) combat.exhaust.push(card);
  else if (fx.retain) combat.hand.push(card);
  else combat.discard.push(card);

  checkWin(combat, run);
  return true;
}

export function healPlayer(combat, run, amount) {
  if (!amount) return;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  ev(combat, { type: 'heal', amount });
}

export function usePotion(combat, run, potionIdx, targetIdx) {
  const id = run.potions[potionIdx];
  if (!id || combat.over) return false;
  const potion = POTION_BY_ID[id];
  run.potions.splice(potionIdx, 1);
  const fx = potion.fx;
  log(combat, `Drank ${potion.name}.`);
  ev(combat, { type: 'potion', potion });
  if (fx.heal) healPlayer(combat, run, fx.heal);
  if (fx.block) gainBlock(combat, run, fx.block);
  if (fx.str) combat.player.statuses.str += fx.str;
  if (fx.energy) combat.player.energy += fx.energy;
  if (fx.draw) drawCards(combat, run, fx.draw);
  if (fx.dmg) for (const t of targetsOf(combat, fx, targetIdx)) damageFoe(combat, run, t, fx.dmg, potion.name);
  checkWin(combat, run);
  return true;
}

function tickStatuses(combat, run, who) {
  // who: a foe object, or 'player'
  if (who === 'player') {
    const p = combat.player;
    if (p.statuses.poison > 0) { damagePlayer(combat, run, p.statuses.poison, null); p.statuses.poison -= 1; }
    if (p.statuses.burn > 0) { damagePlayer(combat, run, p.statuses.burn, null); p.statuses.burn -= 1; }
    if (p.statuses.regen > 0) healPlayer(combat, run, p.statuses.regen);
  } else {
    const foe = who;
    if (foe.statuses.poison > 0) {
      foe.hp -= foe.statuses.poison;
      ev(combat, { type: 'dmgFoe', foe, amount: foe.statuses.poison, blocked: 0, poison: true });
      foe.statuses.poison -= 1;
    }
    if (foe.statuses.burn > 0) {
      foe.hp -= foe.statuses.burn;
      ev(combat, { type: 'dmgFoe', foe, amount: foe.statuses.burn, blocked: 0, burn: true });
      foe.statuses.burn -= 1;
    }
    if (foe.hp <= 0 && !foe.dead) {
      foe.dead = true;
      foe.hp = 0;
      run.stats.kills += 1;
      ev(combat, { type: 'kill', foe });
      log(combat, `${foe.def.name} succumbs.`);
    }
  }
}

function decayDebuffs(statuses) {
  for (const k of ['weak', 'vuln', 'frail']) if (statuses[k] > 0) statuses[k] -= 1;
}

export function endTurn(combat, run) {
  if (combat.over) return;
  const p = combat.player;
  // end-of-turn powers
  if (p.powers.burn) for (const f of combat.foes.filter((x) => !x.dead)) damageFoe(combat, run, f, p.powers.burn, 'Ember Heart');
  if (p.powers.poison) for (const f of combat.foes.filter((x) => !x.dead)) f.statuses.poison += p.powers.poison;
  const endBlock = relicFx(run, 'endTurnBlock') || 0;
  if (endBlock) gainBlock(combat, run, endBlock);
  checkWin(combat, run);
  if (combat.over) return;

  // discard hand (retained cards stay)
  const retained = [];
  for (const card of combat.hand) {
    const def = CARD_BY_ID[card.id];
    const fx = cardFx({ ...def, upgraded: card.upgraded });
    if (fx.retain) retained.push(card);
    else combat.discard.push(card);
  }
  combat.hand = retained;
  decayDebuffs(p.statuses);

  // foes act
  for (const foe of combat.foes) {
    if (foe.dead || combat.over) continue;
    foe.block = 0;
    tickStatuses(combat, run, foe);
    if (foe.dead) continue;
    const move = currentMove(foe);
    foe.moveIdx += 1;
    ev(combat, { type: 'foeAct', foe, move });
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        damagePlayer(combat, run, move.dmg, foe);
        if (combat.over) break;
      }
      log(combat, `${foe.def.name} attacks for ${move.dmg}${hits > 1 ? ` ×${hits}` : ''}.`);
    } else if (move.kind === 'defend') {
      foe.block += move.block;
      log(combat, `${foe.def.name} gains ${move.block} Block.`);
    } else if (move.kind === 'buff') {
      foe.statuses.str += move.str;
      log(combat, `${foe.def.name} gains ${move.str} Strength.`);
    } else if (move.kind === 'heal') {
      foe.hp = Math.min(foe.maxHp, foe.hp + move.heal);
      log(combat, `${foe.def.name} heals ${move.heal} HP.`);
    } else {
      if (move.weak) p.statuses.weak += move.weak;
      if (move.vuln) p.statuses.vuln += move.vuln;
      if (move.poison) p.statuses.poison += move.poison;
      log(combat, `${foe.def.name} curses you.`);
    }
    decayDebuffs(foe.statuses);
  }
  checkWin(combat, run);
  if (combat.over) return;

  // new player turn
  combat.turn += 1;
  if (!p.powers.barricade) p.block = 0;
  tickStatuses(combat, run, 'player');
  if (combat.over) return;
  if (p.powers.str) p.statuses.str += p.powers.str;
  if (p.powers.block) gainBlock(combat, run, p.powers.block);
  p.energy = 3 + (relicFx(run, 'energyPerTurn') || 0);
  p.attackedThisTurn = false;
  p.cardsThisTurn = 0;
  let draw = 5 + (p.powers.draw || 0);
  if (relicFx(run, 'drawEvery3') && combat.turn % 3 === 0) draw += 1;
  drawCards(combat, run, draw);
  log(combat, `Turn ${combat.turn}.`);
  checkWin(combat, run);
}

function checkWin(combat, run) {
  if (!combat.over && combat.foes.every((f) => f.dead)) {
    combat.over = true;
    combat.won = true;
    ev(combat, { type: 'win' });
  }
}

export function combatRewards(run, rng, kind) {
  const goldBase = kind === 'boss' ? rng.int(60, 90) : kind === 'elite' ? rng.int(35, 55) : rng.int(12, 28);
  const mult = relicFx(run, 'goldMult') || 1;
  const gold = Math.round(goldBase * mult);
  return { gold, potionChance: kind === 'fight' ? 0.35 : 0.6 };
}
