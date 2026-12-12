// Enemy data tables: normal foes, elites, and act bosses with move patterns.
// Move kinds: attack, defend, buff, debuff, special. Moves cycle in listed order.
export const ENEMIES = [
  { id: "thorn-pup", name: "Thorn Pup", tier: "normal", act: 1, hp: 30, glyph: "pup", moves: [
    { kind: "attack", label: "Bite", dmg: 6, hits: 1 },
    { kind: "attack", label: "Bite", dmg: 6, hits: 1 },
    { kind: "defend", label: "Curl Up", block: 6 },
  ] },
  { id: "vault-rat", name: "Vault Rat", tier: "normal", act: 1, hp: 26, glyph: "rat", moves: [
    { kind: "attack", label: "Gnaw", dmg: 4, hits: 2 },
    { kind: "attack", label: "Gnaw", dmg: 4, hits: 2 },
    { kind: "special", label: "Steal Coin", dmg: 3, hits: 1, stealGold: 5 },
  ] },
  { id: "pale-acolyte", name: "Pale Acolyte", tier: "normal", act: 1, hp: 34, glyph: "acolyte", moves: [
    { kind: "debuff", label: "Pale Hex", weak: 1 },
    { kind: "attack", label: "Censer Swing", dmg: 8, hits: 1 },
    { kind: "buff", label: "Chant", strength: 1 },
  ] },
  { id: "bramble-imp", name: "Bramble Imp", tier: "normal", act: 1, hp: 28, glyph: "imp", moves: [
    { kind: "attack", label: "Thorn Toss", dmg: 5, hits: 1, poison: 1 },
    { kind: "attack", label: "Thorn Toss", dmg: 5, hits: 1, poison: 1 },
    { kind: "defend", label: "Briar Hide", block: 5 },
  ] },
  { id: "ledger-wraith", name: "Ledger Wraith", tier: "normal", act: 1, hp: 38, glyph: "wraith", moves: [
    { kind: "attack", label: "Ink Lash", dmg: 9, hits: 1 },
    { kind: "debuff", label: "Fading Script", frail: 1 },
    { kind: "attack", label: "Ink Lash", dmg: 9, hits: 1 },
  ] },
  { id: "thorn-knight", name: "Thorn Knight", tier: "normal", act: 2, hp: 52, glyph: "knight", moves: [
    { kind: "attack", label: "Thorn Blade", dmg: 11, hits: 1 },
    { kind: "defend", label: "Shield Wall", block: 10 },
    { kind: "attack", label: "Thorn Blade", dmg: 11, hits: 1 },
    { kind: "buff", label: "Oath", strength: 2 },
  ] },
  { id: "debt-hound", name: "Debt Hound", tier: "normal", act: 2, hp: 44, glyph: "hound", moves: [
    { kind: "attack", label: "Maul", dmg: 6, hits: 2 },
    { kind: "attack", label: "Maul", dmg: 6, hits: 2 },
    { kind: "attack", label: "Lunge", dmg: 13, hits: 1 },
  ] },
  { id: "pale-archer", name: "Pale Archer", tier: "normal", act: 2, hp: 40, glyph: "archer", moves: [
    { kind: "attack", label: "Pale Arrow", dmg: 9, hits: 1, vulnerable: 1 },
    { kind: "attack", label: "Pale Arrow", dmg: 9, hits: 1 },
    { kind: "defend", label: "Step Back", block: 7 },
  ] },
  { id: "root-golem", name: "Root Golem", tier: "normal", act: 2, hp: 62, glyph: "golem", moves: [
    { kind: "attack", label: "Slam", dmg: 13, hits: 1 },
    { kind: "defend", label: "Bark Skin", block: 12 },
    { kind: "attack", label: "Slam", dmg: 13, hits: 1 },
  ] },
  { id: "tithe-chest", name: "Tithe Chest", tier: "normal", act: 2, hp: 46, glyph: "chest", moves: [
    { kind: "attack", label: "Coin Spray", dmg: 5, hits: 3 },
    { kind: "special", label: "Bite Shut", dmg: 10, hits: 1, stealGold: 8 },
    { kind: "defend", label: "Lid Down", block: 8 },
  ] },
  { id: "vault-warden", name: "Vault Warden", tier: "normal", act: 3, hp: 68, glyph: "warden", moves: [
    { kind: "attack", label: "Warden Strike", dmg: 14, hits: 1 },
    { kind: "defend", label: "Iron Door", block: 14 },
    { kind: "debuff", label: "Lockdown", weak: 1, frail: 1 },
    { kind: "attack", label: "Warden Strike", dmg: 14, hits: 1 },
  ] },
  { id: "pale-oracle", name: "Pale Oracle", tier: "normal", act: 3, hp: 56, glyph: "oracle", moves: [
    { kind: "debuff", label: "Foresight", vulnerable: 2 },
    { kind: "attack", label: "Star Bolt", dmg: 12, hits: 1 },
    { kind: "buff", label: "Prophecy", strength: 2 },
    { kind: "attack", label: "Star Bolt", dmg: 12, hits: 1 },
  ] },
  { id: "thorn-reaver", name: "Thorn Reaver", tier: "normal", act: 3, hp: 64, glyph: "reaver", moves: [
    { kind: "attack", label: "Reap", dmg: 8, hits: 2, poison: 1 },
    { kind: "attack", label: "Reap", dmg: 8, hits: 2 },
    { kind: "special", label: "Harvest", dmg: 16, hits: 1, healSelf: 6 },
  ] },
  { id: "ledger-horror", name: "Ledger Horror", tier: "normal", act: 3, hp: 74, glyph: "horror", moves: [
    { kind: "attack", label: "Page Rend", dmg: 15, hits: 1 },
    { kind: "debuff", label: "Ink Drown", frail: 2 },
    { kind: "attack", label: "Page Rend", dmg: 15, hits: 1 },
    { kind: "defend", label: "Bound Cover", block: 12 },
  ] },
  { id: "bramble-colossus", name: "Bramble Colossus", tier: "elite", act: 1, hp: 92, glyph: "colossus", moves: [
    { kind: "attack", label: "Crush", dmg: 15, hits: 1 },
    { kind: "defend", label: "Thorn Armor", block: 14 },
    { kind: "attack", label: "Sweep", dmg: 9, hits: 2 },
    { kind: "buff", label: "Root Surge", strength: 2 },
  ] },
  { id: "pale-inquisitor", name: "Pale Inquisitor", tier: "elite", act: 2, hp: 104, glyph: "inquisitor", moves: [
    { kind: "debuff", label: "Judgment", vulnerable: 2 },
    { kind: "attack", label: "Verdict", dmg: 17, hits: 1 },
    { kind: "attack", label: "Verdict", dmg: 17, hits: 1 },
    { kind: "defend", label: "Pale Ward", block: 12 },
  ] },
  { id: "thorn-hydra", name: "Thorn Hydra", tier: "elite", act: 2, hp: 98, glyph: "hydra", moves: [
    { kind: "attack", label: "Triple Bite", dmg: 5, hits: 3 },
    { kind: "attack", label: "Triple Bite", dmg: 5, hits: 3 },
    { kind: "special", label: "Regrow", healSelf: 10, block: 6 },
    { kind: "attack", label: "Venom Bite", dmg: 7, hits: 2, poison: 2 },
  ] },
  { id: "vault-revenant", name: "Vault Revenant", tier: "elite", act: 3, hp: 118, glyph: "revenant", moves: [
    { kind: "attack", label: "Grave Tithe", dmg: 18, hits: 1 },
    { kind: "debuff", label: "Cold Debt", weak: 2 },
    { kind: "attack", label: "Grave Tithe", dmg: 18, hits: 1 },
    { kind: "buff", label: "Undying", strength: 2, regen: 3 },
  ] },
  { id: "thorn-shepherd", name: "Thorn Shepherd", tier: "boss", act: 1, hp: 130, glyph: "shepherd", moves: [
    { kind: "attack", label: "Crook Strike", dmg: 13, hits: 1 },
    { kind: "attack", label: "Thorn Flurry", dmg: 6, hits: 2 },
    { kind: "defend", label: "Briar Cloak", block: 12 },
  ], phase2: [
    { kind: "attack", label: "Enraged Crook", dmg: 17, hits: 1 },
    { kind: "attack", label: "Thorn Storm", dmg: 7, hits: 3 },
    { kind: "buff", label: "Shepherd Rage", strength: 2 },
  ] },
  { id: "pale-auditor", name: "Pale Auditor", tier: "boss", act: 2, hp: 168, glyph: "auditor", moves: [
    { kind: "debuff", label: "Audit Mark", vulnerable: 2 },
    { kind: "attack", label: "Stamp of Ruin", dmg: 18, hits: 1 },
    { kind: "defend", label: "Ledger Shield", block: 16 },
    { kind: "attack", label: "Coin Barrage", dmg: 6, hits: 3 },
  ], phase2: [
    { kind: "attack", label: "Final Stamp", dmg: 23, hits: 1 },
    { kind: "debuff", label: "Total Audit", weak: 1, vulnerable: 2 },
    { kind: "attack", label: "Coin Barrage", dmg: 7, hits: 3 },
  ] },
  { id: "pale-king", name: "Pale King, Unpaid", tier: "boss", act: 3, hp: 210, glyph: "king", moves: [
    { kind: "attack", label: "Crownfall", dmg: 20, hits: 1 },
    { kind: "attack", label: "Tithe of Thorns", dmg: 8, hits: 2, poison: 1 },
    { kind: "defend", label: "Vault Throne", block: 18 },
    { kind: "debuff", label: "Royal Decree", frail: 1, weak: 1 },
  ], phase2: [
    { kind: "attack", label: "Crownfall", dmg: 25, hits: 1 },
    { kind: "special", label: "Collect All", dmg: 12, hits: 2, stealGold: 15 },
    { kind: "buff", label: "Last Tithe", strength: 3, regen: 4 },
    { kind: "attack", label: "Tithe of Thorns", dmg: 9, hits: 3 },
  ] },
];

export function enemyById(id) {
  return ENEMIES.find((e) => e.id === id);
}

export function enemiesForAct(act, tier) {
  return ENEMIES.filter((e) => e.tier === tier && e.act === act);
}

export function bossForAct(act) {
  return ENEMIES.find((e) => e.tier === "boss" && e.act === act);
}
