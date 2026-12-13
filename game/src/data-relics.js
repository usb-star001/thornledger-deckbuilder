// data-relics.js — 18 relics, 6 potions and 10 events, defined as data.
// Relic fx keys are interpreted by combat.js and state.js hooks.

function R(id, name, rarity, text, fx) {
  return { id, name, rarity, text, fx };
}

export const RELICS = [
  R('clapper', 'Iron Clapper', 'common', 'Start each combat with 1 Strength.', { startStr: 1 }),
  R('lantern', 'Gloam Lantern', 'common', 'Draw 1 extra card on turn 1.', { firstTurnDraw: 1 }),
  R('anchor', 'Abbey Anchor', 'common', 'Start each combat with 8 Block.', { startBlock: 8 }),
  R('purse', 'Tithe Purse', 'common', 'Gain 15% more Gold from foes.', { goldMult: 1.15 }),
  R('vial', 'Salt Vial', 'common', 'Heal 3 HP after each combat.', { healAfterCombat: 3 }),
  R('boots', 'Tide Boots', 'common', 'Start each combat with 1 Dexterity.', { startDex: 1 }),
  R('bellrope', 'Bell Rope', 'uncommon', 'Your first card each combat costs 0.', { firstCardFree: true }),
  R('chalice', 'Drowned Chalice', 'uncommon', 'Gain 1 extra Energy on turn 1.', { firstTurnEnergy: 1 }),
  R('barnacles', 'Living Barnacles', 'uncommon', 'Start each combat with 3 Thorns.', { startThorns: 3 }),
  R('ledger', 'Spare Ledger', 'uncommon', 'Draw 1 extra card every 3rd turn.', { drawEvery3: true }),
  R('emberbox', 'Ember Box', 'uncommon', 'Start each combat: apply 3 Burn to ALL foes.', { startBurn: 3 }),
  R('venomgland', 'Venom Gland', 'uncommon', 'Start each combat: apply 3 Poison to ALL foes.', { startPoison: 3 }),
  R('heart', 'Second Heart', 'rare', 'Max HP +12. Heal 12 now.', { maxHp: 12 }),
  R('crown', 'Crown of Bells', 'rare', 'Gain 1 extra Energy every turn.', { energyPerTurn: 1 }),
  R('hourglass', 'Drowned Hourglass', 'rare', 'At the end of your turn, gain 4 Block.', { endTurnBlock: 4 }),
  R('key', 'Foundry Key', 'rare', 'Elite foes drop an extra relic choice.', { eliteBonus: true }),
  R('mirror', 'Tide Mirror', 'rare', 'Start each combat with 2 Regeneration.', { startRegen: 2 }),
  R('bellheart', 'Heart of the Great Bell', 'rare', 'Your Attacks deal 2 extra damage.', { attackBonus: 2 }),
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'p_heal', name: 'Tide Draught', text: 'Heal 15 HP.', fx: { heal: 15 } },
  { id: 'p_block', name: 'Salt Elixir', text: 'Gain 12 Block.', fx: { block: 12 } },
  { id: 'p_str', name: 'Peal Tonic', text: 'Gain 2 Strength.', fx: { str: 2 } },
  { id: 'p_energy', name: 'Bellwater', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  { id: 'p_draw', name: 'Ledger Ink', text: 'Draw 3 cards.', fx: { draw: 3 } },
  { id: 'p_fire', name: 'Ember Flask', text: 'Deal 12 damage to ALL foes.', fx: { dmg: 12, aoe: true } },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export const EVENTS = [
  {
    id: 'shrine', name: 'The Drowned Shrine',
    text: 'A shrine bell hangs half-submerged, still ringing faintly under the water. Something glitters in the offering bowl.',
    choices: [
      { label: 'Pray at the shrine (heal 12 HP)', fx: { heal: 12 } },
      { label: 'Take the offering (gain 40 Gold, lose 6 HP)', fx: { gold: 40, selfDmg: 6 } },
      { label: 'Ring the shrine bell (upgrade a random card)', fx: { upgradeRandom: true } },
    ],
  },
  {
    id: 'merchant', name: 'The Ledger Merchant',
    text: 'A hooded figure rows a boat piled with ledgers. "Every debt can be traded," it says. "Even yours."',
    choices: [
      { label: 'Trade a card for a rarer one (lose a random card, gain a rare)', fx: { tradeRare: true } },
      { label: 'Buy a relic for 60 Gold', fx: { buyRelic: 60 } },
      { label: 'Row on', fx: {} },
    ],
  },
  {
    id: 'pool', name: 'The Still Pool',
    text: 'The water here is perfectly still and perfectly clear. Your reflection is holding a card you do not own.',
    choices: [
      { label: 'Reach in (gain a random uncommon card, lose 5 HP)', fx: { gainCard: 'uncommon', selfDmg: 5 } },
      { label: 'Drink (heal 8 HP)', fx: { heal: 8 } },
      { label: 'Leave the pool alone', fx: {} },
    ],
  },
  {
    id: 'forge', name: 'The Sunken Forge',
    text: 'A forge burns impossibly beneath the flood, its bellows sighing with the tide.',
    choices: [
      { label: 'Temper a card (upgrade a random card)', fx: { upgradeRandom: true } },
      { label: 'Melt down a card (remove a random card, gain 25 Gold)', fx: { removeRandom: true, gold: 25 } },
    ],
  },
  {
    id: 'choir', name: 'The Choir Below',
    text: 'Singing rises through the floor grates — your name, harmonised, slightly wrong.',
    choices: [
      { label: 'Sing along (gain 2 max HP, heal 2)', fx: { maxHp: 2, heal: 2 } },
      { label: 'Cover your ears and hurry (gain 30 Gold)', fx: { gold: 30 } },
      { label: 'Listen closely (gain a random rare card, lose 8 HP)', fx: { gainCard: 'rare', selfDmg: 8 } },
    ],
  },
  {
    id: 'vault', name: 'The Tithe Vault',
    text: 'Rows of strongboxes, each labelled with a year. One is labelled with next year.',
    choices: [
      { label: 'Open next year\'s box (gain 75 Gold, lose 10 HP)', fx: { gold: 75, selfDmg: 10 } },
      { label: 'Open a modest box (gain 30 Gold)', fx: { gold: 30 } },
      { label: 'Walk away', fx: {} },
    ],
  },
  {
    id: 'hermit', name: 'The Bell Hermit',
    text: 'An old keeper lives inside a fallen bell. "Trade you a secret for a secret," she says.',
    choices: [
      { label: 'Trade secrets (gain a random relic, lose a random card)', fx: { gainRelic: true, removeRandom: true } },
      { label: 'Ask for healing (heal 15 HP)', fx: { heal: 15 } },
    ],
  },
  {
    id: 'statue', name: 'The Weeping Statue',
    text: 'The statue weeps salt water into a basin. The basin is full of coins from drowned parishes.',
    choices: [
      { label: 'Take the coins (gain 50 Gold)', fx: { gold: 50 } },
      { label: 'Wash your wounds (heal 18 HP)', fx: { heal: 18 } },
      { label: 'Pray for strength (gain a random power card)', fx: { gainCard: 'power' } },
    ],
  },
  {
    id: 'library', name: 'The Flooded Library',
    text: 'Books float in slow circles. One is open to a page describing this exact room.',
    choices: [
      { label: 'Read the page (gain a random uncommon card)', fx: { gainCard: 'uncommon' } },
      { label: 'Copy the margins (upgrade 2 random cards, lose 6 HP)', fx: { upgradeRandom: 2, selfDmg: 6 } },
    ],
  },
  {
    id: 'ferry', name: 'The Ferryman',
    text: 'The ferryman will take you deeper for a toll. He does not say what the toll is. He is looking at your deck.',
    choices: [
      { label: 'Pay the toll (lose a random card, gain 2 potions)', fx: { removeRandom: true, potions: 2 } },
      { label: 'Pay in coin (lose 40 Gold, heal 20 HP)', fx: { gold: -40, heal: 20 } },
      { label: 'Swim (lose 7 HP, gain 20 Gold)', fx: { selfDmg: 7, gold: 20 } },
    ],
  },
];
