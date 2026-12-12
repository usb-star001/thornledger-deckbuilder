// Relic and event data tables for THORNLEDGER.
export const RELICS = [
  { id: "thorn-charm", name: "Thorn Charm", desc: "Start each combat with 6 Block.", hook: "startBlock", value: 6 },
  { id: "ledger-stone", name: "Ledger Stone", desc: "Gain 8 max HP.", hook: "maxHp", value: 8 },
  { id: "coin-purse", name: "Coin Purse", desc: "Gain 25% more gold.", hook: "goldBonus", value: 0.25 },
  { id: "venom-flask", name: "Venom Flask", desc: "Start each combat: apply 3 Poison to ALL enemies.", hook: "startPoisonAll", value: 3 },
  { id: "war-banner", name: "War Banner", desc: "Start each combat with 1 Strength.", hook: "startStrength", value: 1 },
  { id: "swift-quill", name: "Swift Quill", desc: "Draw 2 extra cards on turn 1.", hook: "firstTurnDraw", value: 2 },
  { id: "ember-core", name: "Ember Core", desc: "Gain 1 extra Energy on turn 1.", hook: "firstTurnEnergy", value: 1 },
  { id: "blood-ledger", name: "Blood Ledger", desc: "Heal 2 HP whenever you slay an enemy.", hook: "healOnKill", value: 2 },
  { id: "root-heart", name: "Root Heart", desc: "Heal 4 HP after each combat.", hook: "healAfterCombat", value: 4 },
  { id: "merchant-seal", name: "Merchant Seal", desc: "Shop prices are 20% lower.", hook: "shopDiscount", value: 0.2 },
  { id: "iron-thorn", name: "Iron Thorn", desc: "Gain 2 Block at the start of your turn.", hook: "blockPerTurn", value: 2 },
  { id: "pale-sigil", name: "Pale Sigil", desc: "Gain 1 extra Energy every 3rd turn.", hook: "energyEvery3", value: 1 },
  { id: "thorn-crown", name: "Thorn Crown", desc: "Your Attacks deal 1 extra damage per hit.", hook: "damageBonus", value: 1 },
  { id: "second-skin", name: "Second Skin", desc: "Start each combat with 2 Regen.", hook: "startRegen", value: 2 },
  { id: "vault-map", name: "Vault Map", desc: "Gain 50 gold when you take this relic.", hook: "goldOnGain", value: 50 },
  { id: "debt-ring", name: "Debt Ring", desc: "Card removal costs 50% less.", hook: "removalDiscount", value: 0.5 },
  { id: "bramble-boots", name: "Bramble Boots", desc: "Heal 15 HP after defeating a boss.", hook: "healOnBoss", value: 15 },
  { id: "pale-ledger", name: "Pale Ledger", desc: "Draw 1 extra card each turn.", hook: "drawPerTurn", value: 1 },
];

export function relicById(id) {
  return RELICS.find((r) => r.id === id);
}

export function relicValue(relics, hook) {
  let total = 0;
  for (const id of relics || []) {
    const r = relicById(id);
    if (r && r.hook === hook) total += r.value;
  }
  return total;
}

export const EVENTS = [
  { id: "thorn-shrine", name: "Thorn Shrine", text: "A shrine of woven thorns hums in the dark. A bowl waits for coin or blood.", choices: [
    { label: "Offer 40 gold: heal 20 HP", effect: "payHeal", cost: 40, heal: 20 },
    { label: "Offer blood: lose 8 HP, gain a relic", effect: "bloodRelic", hpLoss: 8 },
    { label: "Walk away", effect: "leave" },
  ] },
  { id: "pale-merchant", name: "Pale Merchant", text: "A translucent merchant offers wares from a ledger that writes itself.", choices: [
    { label: "Buy a card for 30 gold", effect: "buyCard", cost: 30 },
    { label: "Sell a card: remove a card, gain 40 gold", effect: "sellCard", gold: 40 },
    { label: "Walk away", effect: "leave" },
  ] },
  { id: "root-well", name: "Root Well", text: "Clear water rises between old roots. It smells of rain and iron.", choices: [
    { label: "Drink deep: heal 15 HP", effect: "heal", heal: 15 },
    { label: "Bathe: gain 5 max HP", effect: "maxHp", value: 5 },
    { label: "Walk away", effect: "leave" },
  ] },
  { id: "debtors-camp", name: "Debtors' Camp", text: "Hollow-eyed debtors share a fire. They offer coin, or a whetstone for your deck.", choices: [
    { label: "Take coin: gain 60 gold, lose 6 HP", effect: "goldHp", gold: 60, hpLoss: 6 },
    { label: "Use the whetstone: upgrade a card", effect: "upgrade" },
    { label: "Walk away", effect: "leave" },
  ] },
  { id: "vault-mirror", name: "Vault Mirror", text: "A tall mirror shows your deck doubled, then thinned, in turn.", choices: [
    { label: "Face the double: add a random card", effect: "randomCard" },
    { label: "Face the thinning: remove a card", effect: "removeCard" },
    { label: "Walk away", effect: "leave" },
  ] },
  { id: "thorn-beast", name: "Thorn Beast", text: "A beast of briar and bone guards a glittering cache. It watches your hands.", choices: [
    { label: "Feed it: lose 10 HP, gain a relic", effect: "bloodRelic", hpLoss: 10 },
    { label: "Sneak past: lose 25 gold", effect: "loseGold", gold: 25 },
    { label: "Walk away", effect: "leave" },
  ] },
];

export function eventById(id) {
  return EVENTS.find((e) => e.id === id);
}
