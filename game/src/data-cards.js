// Card data tables for THORNLEDGER. One engine reads these rows; no per-card functions.
// Fields: dmg per hit, hits, block, draw, energy, heal, gold, statuses applied, exhaust, power.
export const STATUS_NAMES = ["poison", "weak", "vulnerable", "strength", "frail", "regen"];

export const CARDS = [
  { id: "ledger-cut", name: "Ledger Cut", type: "Attack", rarity: "common", cost: 1, target: "enemy", dmg: 6, hits: 1, text: "Deal 6 damage.", up: { dmg: 9, text: "Deal 9 damage." } },
  { id: "tithe-jab", name: "Tithe Jab", type: "Attack", rarity: "common", cost: 1, target: "enemy", dmg: 4, hits: 1, poison: 2, text: "Deal 4 damage. Apply 2 Poison.", up: { dmg: 6, poison: 3, text: "Deal 6 damage. Apply 3 Poison." } },
  { id: "briar-slash", name: "Briar Slash", type: "Attack", rarity: "common", cost: 1, target: "enemy", dmg: 7, hits: 1, text: "Deal 7 damage.", up: { dmg: 10, text: "Deal 10 damage." } },
  { id: "coin-fling", name: "Coin Fling", type: "Attack", rarity: "common", cost: 0, target: "enemy", dmg: 3, hits: 1, text: "Deal 3 damage.", up: { dmg: 5, text: "Deal 5 damage." } },
  { id: "vine-whip", name: "Vine Whip", type: "Attack", rarity: "common", cost: 1, target: "enemy", dmg: 5, hits: 1, draw: 1, text: "Deal 5 damage. Draw 1 card.", up: { dmg: 7, draw: 1, text: "Deal 7 damage. Draw 1 card." } },
  { id: "double-entry", name: "Double Entry", type: "Attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 4, hits: 2, text: "Deal 4 damage twice.", up: { dmg: 5, hits: 2, text: "Deal 5 damage twice." } },
  { id: "heavy-stamp", name: "Heavy Stamp", type: "Attack", rarity: "uncommon", cost: 2, target: "enemy", dmg: 14, hits: 1, text: "Deal 14 damage.", up: { dmg: 18, text: "Deal 18 damage." } },
  { id: "thorn-lash", name: "Thorn Lash", type: "Attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 5, hits: 1, vulnerable: 2, text: "Deal 5 damage. Apply 2 Vulnerable.", up: { dmg: 7, vulnerable: 2, text: "Deal 7 damage. Apply 2 Vulnerable." } },
  { id: "root-pierce", name: "Root Pierce", type: "Attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 8, hits: 1, weak: 1, text: "Deal 8 damage. Apply 1 Weak.", up: { dmg: 11, weak: 1, text: "Deal 11 damage. Apply 1 Weak." } },
  { id: "twin-thorns", name: "Twin Thorns", type: "Attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 3, hits: 3, text: "Deal 3 damage 3 times.", up: { dmg: 4, hits: 3, text: "Deal 4 damage 3 times." } },
  { id: "sap-strike", name: "Sap Strike", type: "Attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 6, hits: 1, weak: 2, text: "Deal 6 damage. Apply 2 Weak.", up: { dmg: 8, weak: 2, text: "Deal 8 damage. Apply 2 Weak." } },
  { id: "iron-tithe", name: "Iron Tithe", type: "Attack", rarity: "uncommon", cost: 2, target: "enemy", dmg: 11, hits: 1, block: 6, text: "Deal 11 damage. Gain 6 Block.", up: { dmg: 14, block: 8, text: "Deal 14 damage. Gain 8 Block." } },
  { id: "bramble-burst", name: "Bramble Burst", type: "Attack", rarity: "rare", cost: 2, target: "all", dmg: 9, hits: 1, text: "Deal 9 damage to ALL enemies.", up: { dmg: 12, text: "Deal 12 damage to ALL enemies." } },
  { id: "pale-rend", name: "Pale Rend", type: "Attack", rarity: "rare", cost: 2, target: "enemy", dmg: 16, hits: 1, poison: 3, text: "Deal 16 damage. Apply 3 Poison.", up: { dmg: 20, poison: 4, text: "Deal 20 damage. Apply 4 Poison." } },
  { id: "debt-collector", name: "Debt Collector", type: "Attack", rarity: "rare", cost: 2, target: "enemy", dmg: 12, hits: 1, heal: 3, text: "Deal 12 damage. Heal 3 HP.", up: { dmg: 16, heal: 4, text: "Deal 16 damage. Heal 4 HP." } },
  { id: "thorn-volley", name: "Thorn Volley", type: "Attack", rarity: "rare", cost: 1, target: "enemy", dmg: 2, hits: 4, text: "Deal 2 damage 4 times.", up: { dmg: 3, hits: 4, text: "Deal 3 damage 4 times." } },
  { id: "needle-rain", name: "Needle Rain", type: "Attack", rarity: "rare", cost: 1, target: "all", dmg: 3, hits: 2, text: "Deal 3 damage to ALL enemies twice.", up: { dmg: 4, hits: 2, text: "Deal 4 damage to ALL enemies twice." } },
  { id: "execution-seal", name: "Execution Seal", type: "Attack", rarity: "epic", cost: 3, target: "enemy", dmg: 24, hits: 1, text: "Deal 24 damage.", up: { dmg: 30, text: "Deal 30 damage." } },
  { id: "vault-breaker", name: "Vault Breaker", type: "Attack", rarity: "epic", cost: 2, target: "enemy", dmg: 10, hits: 2, text: "Deal 10 damage twice.", up: { dmg: 12, hits: 2, text: "Deal 12 damage twice." } },
  { id: "final-audit", name: "Final Audit", type: "Attack", rarity: "legendary", cost: 3, target: "enemy", dmg: 30, hits: 1, vulnerable: 5, text: "Deal 30 damage. Apply 5 Vulnerable.", up: { dmg: 38, vulnerable: 5, text: "Deal 38 damage. Apply 5 Vulnerable." } },
  { id: "thorn-guard", name: "Thorn Guard", type: "Skill", rarity: "common", cost: 1, target: "self", block: 5, text: "Gain 5 Block.", up: { block: 8, text: "Gain 8 Block." } },
  { id: "brace-ledger", name: "Brace Ledger", type: "Skill", rarity: "common", cost: 1, target: "self", block: 7, text: "Gain 7 Block.", up: { block: 10, text: "Gain 10 Block." } },
  { id: "weakening-mist", name: "Weakening Mist", type: "Skill", rarity: "common", cost: 1, target: "enemy", weak: 2, text: "Apply 2 Weak.", up: { weak: 3, text: "Apply 3 Weak." } },
  { id: "quick-ledger", name: "Quick Ledger", type: "Skill", rarity: "common", cost: 0, target: "self", draw: 2, exhaust: true, text: "Draw 2 cards. Exhaust.", up: { draw: 3, exhaust: true, text: "Draw 3 cards. Exhaust." } },
  { id: "sidestep", name: "Sidestep", type: "Skill", rarity: "uncommon", cost: 1, target: "self", block: 5, draw: 1, text: "Gain 5 Block. Draw 1 card.", up: { block: 7, draw: 1, text: "Gain 7 Block. Draw 1 card." } },
  { id: "root-wall", name: "Root Wall", type: "Skill", rarity: "uncommon", cost: 2, target: "self", block: 14, text: "Gain 14 Block.", up: { block: 18, text: "Gain 18 Block." } },
  { id: "second-wind", name: "Second Wind", type: "Skill", rarity: "uncommon", cost: 1, target: "self", heal: 5, exhaust: true, text: "Heal 5 HP. Exhaust.", up: { heal: 8, exhaust: true, text: "Heal 8 HP. Exhaust." } },
  { id: "poison-vial", name: "Poison Vial", type: "Skill", rarity: "uncommon", cost: 1, target: "enemy", poison: 5, text: "Apply 5 Poison.", up: { poison: 7, text: "Apply 7 Poison." } },
  { id: "mark-of-debt", name: "Mark of Debt", type: "Skill", rarity: "uncommon", cost: 1, target: "enemy", vulnerable: 2, draw: 1, text: "Apply 2 Vulnerable. Draw 1 card.", up: { vulnerable: 3, draw: 1, text: "Apply 3 Vulnerable. Draw 1 card." } },
  { id: "focus-tithe", name: "Focus Tithe", type: "Skill", rarity: "uncommon", cost: 0, target: "self", energy: 1, draw: 1, exhaust: true, text: "Gain 1 Energy. Draw 1 card. Exhaust.", up: { energy: 1, draw: 2, exhaust: true, text: "Gain 1 Energy. Draw 2 cards. Exhaust." } },
  { id: "sharpen-thorns", name: "Sharpen Thorns", type: "Skill", rarity: "uncommon", cost: 1, target: "self", strength: 2, text: "Gain 2 Strength.", up: { strength: 3, text: "Gain 3 Strength." } },
  { id: "briar-snare", name: "Briar Snare", type: "Skill", rarity: "uncommon", cost: 1, target: "enemy", weak: 1, block: 4, text: "Apply 1 Weak. Gain 4 Block.", up: { weak: 2, block: 5, text: "Apply 2 Weak. Gain 5 Block." } },
  { id: "pale-aegis", name: "Pale Aegis", type: "Skill", rarity: "rare", cost: 2, target: "self", block: 12, regen: 2, text: "Gain 12 Block. Gain 2 Regen.", up: { block: 16, regen: 2, text: "Gain 16 Block. Gain 2 Regen." } },
  { id: "spore-cloud", name: "Spore Cloud", type: "Skill", rarity: "rare", cost: 1, target: "all", poison: 3, text: "Apply 3 Poison to ALL enemies.", up: { poison: 4, text: "Apply 4 Poison to ALL enemies." } },
  { id: "iron-roots", name: "Iron Roots", type: "Skill", rarity: "rare", cost: 1, target: "self", block: 8, regen: 1, text: "Gain 8 Block. Gain 1 Regen.", up: { block: 11, regen: 1, text: "Gain 11 Block. Gain 1 Regen." } },
  { id: "ledger-insight", name: "Ledger Insight", type: "Skill", rarity: "rare", cost: 1, target: "self", draw: 3, text: "Draw 3 cards.", up: { draw: 4, text: "Draw 4 cards." } },
  { id: "vault-key", name: "Vault Key", type: "Skill", rarity: "epic", cost: 1, target: "self", energy: 2, draw: 1, exhaust: true, text: "Gain 2 Energy. Draw 1 card. Exhaust.", up: { energy: 2, draw: 2, exhaust: true, text: "Gain 2 Energy. Draw 2 cards. Exhaust." } },
  { id: "thorn-surge", name: "Thorn Surge", type: "Skill", rarity: "epic", cost: 1, target: "self", strength: 3, exhaust: true, text: "Gain 3 Strength. Exhaust.", up: { strength: 4, exhaust: true, text: "Gain 4 Strength. Exhaust." } },
  { id: "pale-blessing", name: "Pale Blessing", type: "Skill", rarity: "epic", cost: 2, target: "self", heal: 8, block: 8, exhaust: true, text: "Heal 8 HP. Gain 8 Block. Exhaust.", up: { heal: 11, block: 11, exhaust: true, text: "Heal 11 HP. Gain 11 Block. Exhaust." } },
  { id: "thorn-nova", name: "Thorn Nova", type: "Skill", rarity: "legendary", cost: 2, target: "all", poison: 6, vulnerable: 2, text: "Apply 6 Poison and 2 Vulnerable to ALL enemies.", up: { poison: 8, vulnerable: 2, text: "Apply 8 Poison and 2 Vulnerable to ALL enemies." } },
  { id: "thornmail", name: "Thornmail", type: "Power", rarity: "uncommon", cost: 2, target: "self", power: "blockTurn", powerValue: 3, text: "Power: gain 3 Block at the start of your turn.", up: { powerValue: 4, text: "Power: gain 4 Block at the start of your turn." } },
  { id: "deep-roots", name: "Deep Roots", type: "Power", rarity: "uncommon", cost: 2, target: "self", power: "regenTurn", powerValue: 2, text: "Power: gain 2 Regen at the start of your turn.", up: { powerValue: 3, text: "Power: gain 3 Regen at the start of your turn." } },
  { id: "iron-stance", name: "Iron Stance", type: "Power", rarity: "uncommon", cost: 1, target: "self", power: "blockOnAttack", powerValue: 2, text: "Power: gain 2 Block whenever you play an Attack.", up: { powerValue: 3, text: "Power: gain 3 Block whenever you play an Attack." } },
  { id: "venom-coat", name: "Venom Coat", type: "Power", rarity: "rare", cost: 2, target: "self", power: "poisonOnAttack", powerValue: 1, text: "Power: your Attacks apply 1 Poison per hit.", up: { cost: 1, powerValue: 1, text: "Power: your Attacks apply 1 Poison per hit." } },
  { id: "war-drum", name: "War Drum", type: "Power", rarity: "rare", cost: 2, target: "self", power: "strengthTurn", powerValue: 1, text: "Power: gain 1 Strength at the start of your turn.", up: { powerValue: 2, text: "Power: gain 2 Strength at the start of your turn." } },
  { id: "swift-ledger", name: "Swift Ledger", type: "Power", rarity: "rare", cost: 2, target: "self", power: "drawTurn", powerValue: 1, text: "Power: draw 1 extra card each turn.", up: { cost: 1, powerValue: 1, text: "Power: draw 1 extra card each turn." } },
  { id: "pale-crown", name: "Pale Crown", type: "Power", rarity: "epic", cost: 3, target: "self", power: "energyTurn", powerValue: 1, text: "Power: gain 1 extra Energy each turn.", up: { cost: 2, powerValue: 1, text: "Power: gain 1 extra Energy each turn." } },
  { id: "thorn-throne", name: "Thorn Throne", type: "Power", rarity: "legendary", cost: 3, target: "self", power: "throne", powerValue: 2, text: "Power: gain 2 Strength and 2 Block at the start of your turn.", up: { cost: 2, powerValue: 2, text: "Power: gain 2 Strength and 2 Block at the start of your turn." } },
];

export const STARTING_DECK = ["ledger-cut", "ledger-cut", "ledger-cut", "ledger-cut", "ledger-cut", "thorn-guard", "thorn-guard", "thorn-guard", "thorn-guard", "tithe-jab"];

export function cardById(id) {
  return CARDS.find((c) => c.id === id);
}

export function resolveCard(cardId, upgraded) {
  const base = cardById(cardId);
  if (!base) return null;
  if (!upgraded) return { ...base };
  return { ...base, ...base.up, upgraded: true, name: base.name + "+" };
}

export function cardValue(card) {
  let v = 0;
  if (card.dmg) v += card.dmg * (card.hits || 1) * (card.target === "all" ? 1.8 : 1);
  if (card.block) v += card.block * 0.9;
  if (card.draw) v += card.draw * 3;
  if (card.energy) v += card.energy * 4;
  if (card.heal) v += card.heal * 1.2;
  if (card.poison) v += card.poison * 2.2 * (card.target === "all" ? 1.8 : 1);
  if (card.weak) v += card.weak * 2;
  if (card.vulnerable) v += card.vulnerable * 2.5;
  if (card.strength) v += card.strength * 4;
  if (card.regen) v += card.regen * 2;
  if (card.power) v += 10 + (card.powerValue || 0) * 3;
  return v - (card.cost || 0) * 1.5;
}
