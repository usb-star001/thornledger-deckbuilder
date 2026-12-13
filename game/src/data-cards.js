// data-cards.js — all 72 cards of Gloamledger, defined as data.
// fx keys: dmg, hits, block, draw, energy, poison, burn, weak, vuln, str, dex,
// heal, thorns, regen, frail, aoe, selfDmg, gold, exhaustSelf, retain, doubleBlock.
// up: field overrides when the card is upgraded at a rest site or by an event.

function C(id, name, type, rarity, cost, text, fx, up) {
  return { id, name, type, rarity, cost, text, fx: fx || {}, up: up || {} };
}

export const CARDS = [
  // --- starter deck ---
  C('strike', 'Bell Strike', 'attack', 'starter', 1, 'Deal 6 damage.', { dmg: 6 }, { dmg: 9 }),
  C('defend', 'Tide Guard', 'skill', 'starter', 1, 'Gain 5 Block.', { block: 5 }, { block: 8 }),
  C('bash', 'Clapper Bash', 'attack', 'starter', 2, 'Deal 8 damage. Apply 2 Vulnerable.', { dmg: 8, vuln: 2 }, { dmg: 11, vuln: 3 }),
  C('ring', 'Ring the Hour', 'skill', 'starter', 0, 'Gain 1 Energy. Exhaust.', { energy: 1, exhaustSelf: true }, { energy: 2 }),

  // --- common attacks ---
  C('jab', 'Gloam Jab', 'attack', 'common', 0, 'Deal 3 damage.', { dmg: 3 }, { dmg: 5 }),
  C('slash', 'Riptide Slash', 'attack', 'common', 1, 'Deal 7 damage.', { dmg: 7 }, { dmg: 10 }),
  C('twin', 'Twin Toll', 'attack', 'common', 1, 'Deal 4 damage twice.', { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }),
  C('cleave', 'Harbour Cleave', 'attack', 'common', 1, 'Deal 5 damage to ALL foes.', { dmg: 5, aoe: true }, { dmg: 8, aoe: true }),
  C('pierce', 'Needle Psalm', 'attack', 'common', 1, 'Deal 5 damage. Apply 3 Poison.', { dmg: 5, poison: 3 }, { dmg: 7, poison: 5 }),
  C('ember', 'Ember Canticle', 'attack', 'common', 1, 'Deal 5 damage. Apply 3 Burn.', { dmg: 5, burn: 3 }, { dmg: 8, burn: 5 }),
  C('trip', 'Undertow Trip', 'attack', 'common', 1, 'Deal 4 damage. Apply 1 Weak.', { dmg: 4, weak: 1 }, { dmg: 6, weak: 2 }),
  C('hook', 'Gaff Hook', 'attack', 'common', 1, 'Deal 6 damage. Draw 1 card.', { dmg: 6, draw: 1 }, { dmg: 9, draw: 1 }),
  C('surge', 'Surge Hammer', 'attack', 'common', 2, 'Deal 13 damage.', { dmg: 13 }, { dmg: 18 }),
  C('drain', 'Leech Litany', 'attack', 'common', 1, 'Deal 5 damage. Heal 3 HP.', { dmg: 5, heal: 3 }, { dmg: 7, heal: 5 }),
  C('reckless', 'Reckless Peal', 'attack', 'common', 0, 'Deal 7 damage. Take 2 damage.', { dmg: 7, selfDmg: 2 }, { dmg: 11, selfDmg: 2 }),
  C('sweep', 'Bell-Rope Sweep', 'attack', 'common', 2, 'Deal 6 damage to ALL foes. Apply 1 Weak to all.', { dmg: 6, aoe: true, weak: 1 }, { dmg: 9, aoe: true, weak: 2 }),

  // --- common skills ---
  C('wall', 'Salt Wall', 'skill', 'common', 1, 'Gain 7 Block.', { block: 7 }, { block: 10 }),
  C('brace', 'Brace for Tide', 'skill', 'common', 1, 'Gain 5 Block. Draw 1 card.', { block: 5, draw: 1 }, { block: 8, draw: 1 }),
  C('study', 'Study the Ledger', 'skill', 'common', 1, 'Draw 2 cards.', { draw: 2 }, { draw: 3 }),
  C('shrug', 'Shrug Off', 'skill', 'common', 1, 'Gain 8 Block. Exhaust.', { block: 8, exhaustSelf: true }, { block: 13 }),
  C('venom', 'Venom Vial', 'skill', 'common', 1, 'Apply 5 Poison.', { poison: 5 }, { poison: 8 }),
  C('oil', 'Lamp Oil', 'skill', 'common', 1, 'Apply 4 Burn to ALL foes.', { burn: 4, aoe: true }, { burn: 6, aoe: true }),
  C('hex', 'Gloam Hex', 'skill', 'common', 1, 'Apply 2 Weak and 2 Vulnerable.', { weak: 2, vuln: 2 }, { weak: 3, vuln: 3 }),
  C('bandage', 'Salt Bandage', 'skill', 'common', 1, 'Heal 5 HP. Exhaust.', { heal: 5, exhaustSelf: true }, { heal: 8 }),
  C('focus', 'Tollkeeper Focus', 'skill', 'common', 0, 'Draw 1 card. Gain 3 Block.', { draw: 1, block: 3 }, { draw: 2, block: 4 }),
  C('taunt', 'Provoke the Deep', 'skill', 'common', 1, 'Gain 4 Block and 3 Thorns this combat.', { block: 4, thorns: 3 }, { block: 6, thorns: 5 }),

  // --- uncommon attacks ---
  C('flurry', 'Chime Flurry', 'attack', 'uncommon', 1, 'Deal 3 damage 3 times.', { dmg: 3, hits: 3 }, { dmg: 4, hits: 3 }),
  C('execution', 'Drowning Verdict', 'attack', 'uncommon', 2, 'Deal 10 damage. Double if the foe is below half HP.', { dmg: 10, execute: true }, { dmg: 14, execute: true }),
  C('venomblade', 'Venom Psalm Blade', 'attack', 'uncommon', 1, 'Deal 6 damage. Apply Poison equal to damage dealt.', { dmg: 6, poisonEqDmg: true }, { dmg: 9, poisonEqDmg: true }),
  C('wildfire', 'Wildfire Hymn', 'attack', 'uncommon', 2, 'Deal 7 damage to ALL foes. Apply 4 Burn to all.', { dmg: 7, aoe: true, burn: 4 }, { dmg: 10, aoe: true, burn: 6 }),
  C('sunder', 'Sunder the Bell', 'attack', 'uncommon', 2, 'Deal 12 damage. Apply 3 Vulnerable.', { dmg: 12, vuln: 3 }, { dmg: 16, vuln: 4 }),
  C('riposte', 'Tide Riposte', 'attack', 'uncommon', 1, 'Deal damage equal to your Block.', { dmgEqBlock: true }, { dmgEqBlock: true, block: 4 }),
  C('combo', 'Ledger Combo', 'attack', 'uncommon', 1, 'Deal 5 damage. Gain 1 Energy if you played an Attack this turn.', { dmg: 5, comboEnergy: true }, { dmg: 8, comboEnergy: true }),
  C('plague', 'Plague Bell', 'attack', 'uncommon', 2, 'Deal 8 damage to ALL foes. Apply 4 Poison to all.', { dmg: 8, aoe: true, poison: 4 }, { dmg: 11, aoe: true, poison: 6 }),
  C('hammerfall', 'Hammerfall', 'attack', 'uncommon', 3, 'Deal 24 damage.', { dmg: 24 }, { dmg: 32 }),
  C('siphon', 'Siphon Verse', 'attack', 'uncommon', 1, 'Deal 4 damage. Draw 2 cards.', { dmg: 4, draw: 2 }, { dmg: 7, draw: 2 }),
  C('bloodtoll', 'Blood Toll', 'attack', 'uncommon', 1, 'Deal 14 damage. Take 4 damage.', { dmg: 14, selfDmg: 4 }, { dmg: 20, selfDmg: 4 }),

  // --- uncommon skills & powers ---
  C('ironwall', 'Ironbound Ledger', 'skill', 'uncommon', 2, 'Gain 14 Block.', { block: 14 }, { block: 19 }),
  C('secondwind', 'Second Wind', 'skill', 'uncommon', 1, 'Gain Block equal to cards in your discard pile (max 15).', { blockEqDiscard: true }, { blockEqDiscard: true, draw: 1 }),
  C('meditate', 'Drowned Meditation', 'skill', 'uncommon', 1, 'Gain 2 Energy. Exhaust.', { energy: 2, exhaustSelf: true }, { energy: 3 }),
  C('ward', 'Abbey Ward', 'skill', 'uncommon', 1, 'Gain 6 Block. Retain.', { block: 6, retain: true }, { block: 10, retain: true }),
  C('purify', 'Purifying Tide', 'skill', 'uncommon', 1, 'Heal 6 HP. Draw 1 card.', { heal: 6, draw: 1 }, { heal: 9, draw: 1 }),
  C('strength', 'Peal of Might', 'power', 'uncommon', 1, 'Gain 2 Strength.', { str: 2 }, { str: 3 }),
  C('dexterity', 'Lightfoot Chant', 'power', 'uncommon', 1, 'Gain 2 Dexterity.', { dex: 2 }, { dex: 3 }),
  C('thorns', 'Barnacle Skin', 'power', 'uncommon', 1, 'Gain 4 Thorns.', { thorns: 4 }, { thorns: 6 }),
  C('regen', 'Tidal Renewal', 'power', 'uncommon', 1, 'Gain 3 Regeneration.', { regen: 3 }, { regen: 4 }),
  C('momentum', 'Rising Momentum', 'power', 'uncommon', 1, 'At the start of your turn, draw 1 extra card.', { powerDraw: 1 }, { powerDraw: 1, block: 6 }),
  C('emberheart', 'Ember Heart', 'power', 'uncommon', 1, 'At the end of your turn, deal 4 damage to ALL foes.', { powerBurn: 4 }, { powerBurn: 6 }),
  C('toxicity', 'Toxic Aura', 'power', 'uncommon', 1, 'At the end of your turn, apply 2 Poison to ALL foes.', { powerPoison: 2 }, { powerPoison: 3 }),
  C('goldtouch', 'Gilded Toll', 'skill', 'uncommon', 1, 'Gain 20 Gold. Draw 1 card.', { gold: 20, draw: 1 }, { gold: 32, draw: 1 }),
  C('frailhex', 'Frailty Curse', 'skill', 'uncommon', 1, 'Apply 2 Frail and 2 Weak.', { frail: 2, weak: 2 }, { frail: 3, weak: 3 }),

  // --- rare attacks ---
  C('cataclysm', 'Cataclysm Peal', 'attack', 'rare', 3, 'Deal 14 damage to ALL foes. Apply 3 Vulnerable to all.', { dmg: 14, aoe: true, vuln: 3 }, { dmg: 19, aoe: true, vuln: 4 }),
  C('reaper', 'Reaper of Bells', 'attack', 'rare', 2, 'Deal 16 damage. Heal HP equal to half the damage dealt.', { dmg: 16, lifesteal: true }, { dmg: 22, lifesteal: true }),
  C('tempest', 'Tempest Ledger', 'attack', 'rare', 2, 'Deal 4 damage 4 times to random foes.', { dmg: 4, hits: 4, randomHits: true }, { dmg: 5, hits: 5, randomHits: true }),
  C('judgment', 'Final Judgment', 'attack', 'rare', 3, 'Deal 30 damage. Exhaust.', { dmg: 30, exhaustSelf: true }, { dmg: 40 }),
  C('cascade', 'Cascade of Chimes', 'attack', 'rare', 2, 'Deal 3 damage once per card in your hand.', { dmgPerHand: 3 }, { dmgPerHand: 4 }),
  C('venomnova', 'Venom Nova', 'attack', 'rare', 2, 'Apply 8 Poison to ALL foes. Poisoned foes take 8 damage.', { poison: 8, aoe: true, dmgIfPoisoned: 8 }, { poison: 11, aoe: true, dmgIfPoisoned: 11 }),

  // --- rare skills & powers ---
  C('aegis', 'Aegis of the Abbey', 'skill', 'rare', 2, 'Double your Block. Draw 1 card.', { doubleBlock: true, draw: 1 }, { doubleBlock: true, draw: 2 }),
  C('timewarp', 'Borrowed Hour', 'skill', 'rare', 1, 'Gain 2 Energy and draw 2 cards. Exhaust.', { energy: 2, draw: 2, exhaustSelf: true }, { energy: 3, draw: 3 }),
  C('resurrection', 'Second Bell', 'power', 'rare', 2, 'The first time you would die, heal 25 HP instead.', { powerRevive: true }, { powerRevive: true, heal: 10 }),
  C('demonform', 'Gloam Ascendant', 'power', 'rare', 3, 'At the start of your turn, gain 2 Strength.', { powerStr: 2 }, { powerStr: 3 }),
  C('barricade', 'Barricade of Salt', 'power', 'rare', 2, 'Your Block no longer expires at the end of your turn.', { powerBarricade: true }, { powerBarricade: true, block: 8 }),
  C('juggernaut', 'Juggernaut Hymn', 'power', 'rare', 2, 'Whenever you gain Block, deal 5 damage to a random foe.', { powerJuggernaut: 5 }, { powerJuggernaut: 7 }),
  C('granddesign', 'Grand Design', 'skill', 'rare', 2, 'Draw 4 cards. Gain 1 Energy.', { draw: 4, energy: 1 }, { draw: 5, energy: 2 }),
  C('apotheosis', 'Apotheosis', 'skill', 'rare', 2, 'Gain 3 Strength, 3 Dexterity and heal 10 HP. Exhaust.', { str: 3, dex: 3, heal: 10, exhaustSelf: true }, { str: 4, dex: 4, heal: 14 }),
  C('wraith', 'Wraith Form', 'power', 'rare', 3, 'Gain 10 Block now and 8 Block at the start of each turn.', { block: 10, powerBlock: 8 }, { block: 14, powerBlock: 11 }),
  C('echo', 'Echoing Toll', 'power', 'rare', 2, 'Your first Attack each turn is played twice.', { powerEcho: true }, { powerEcho: true, draw: 1 }),
  C('fortune', 'Fortune Ledger', 'skill', 'rare', 1, 'Gain 45 Gold. Exhaust.', { gold: 45, exhaustSelf: true }, { gold: 70 }),
  C('miracle', 'Miracle of the Tide', 'skill', 'rare', 0, 'Heal 12 HP. Exhaust.', { heal: 12, exhaustSelf: true }, { heal: 18 }),

  // --- late additions: bellfury combo pieces ---
  C('oilskin', 'Oilskin Mantle', 'skill', 'common', 1, 'Gain 4 Block. Gain 1 Dexterity.', { block: 4, dex: 1 }, { block: 7, dex: 1 }),
  C('bellfury', 'Bellfury', 'attack', 'uncommon', 2, 'Deal 6 damage. Deal 3 more for each card you played this turn.', { dmg: 6, dmgPerCardPlayed: 3 }, { dmg: 8, dmgPerCardPlayed: 4 }),
  C('secondtoll', 'Second Toll', 'skill', 'rare', 1, 'Draw 2 cards. Your next Attack this turn deals double damage.', { draw: 2, nextAttackDouble: true }, { draw: 3, nextAttackDouble: true }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function cardFx(card) {
  return card.upgraded ? { ...card.fx, ...card.up } : card.fx;
}

export function cardText(card) {
  if (!card.upgraded) return card.text;
  const fx = cardFx(card);
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg} damage${fx.hits ? ` ${fx.hits} times` : ''}${fx.aoe ? ' to ALL foes' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison.`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Burn.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.str) parts.push(`Gain ${fx.str} Strength.`);
  if (fx.dex) parts.push(`Gain ${fx.dex} Dexterity.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.regen) parts.push(`Gain ${fx.regen} Regeneration.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} Gold.`);
  if (fx.exhaustSelf) parts.push('Exhaust.');
  return parts.length ? parts.join(' ') : card.text;
}

export function starterDeck() {
  const ids = ['strike', 'strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'defend', 'bash', 'ring'];
  return ids.map((id) => ({ uid: Math.random().toString(36).slice(2), id, upgraded: false }));
}

export function rewardPool(rng, act) {
  const roll = rng.next();
  let rarity = 'common';
  if (roll > 0.90) rarity = 'rare';
  else if (roll > 0.55) rarity = 'uncommon';
  const pool = CARDS.filter((c) => c.rarity === rarity);
  return rng.pick(pool);
}
