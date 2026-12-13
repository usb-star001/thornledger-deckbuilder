// data-foes.js — all 27 foes of Gloamledger: 24 across 3 acts plus 3 bosses.
// moves cycle in order; intent icons in combat show the next move before it lands.
// art drives the inline SVG portrait: shape, palette hue, eyes and horns.

function F(id, name, act, hp, moves, art, elite, boss) {
  return { id, name, act, hp, moves, art, elite: !!elite, boss: !!boss };
}

const A = (dmg, hits) => ({ kind: 'attack', dmg, hits: hits || 1 });
const D = (block) => ({ kind: 'defend', block });
const B = (str) => ({ kind: 'buff', str });
const W = (weak) => ({ kind: 'debuff', weak });
const V = (vuln) => ({ kind: 'debuff', vuln });
const P = (poison) => ({ kind: 'debuff', poison });
const H = (heal) => ({ kind: 'heal', heal });

export const FOES = [
  // --- Act 1: The Sunken Nave ---
  F('mite', 'Bell Mite', 1, [22, 27], [A(4), A(5), D(6)], { shape: 'blob', hue: 42, eyes: 2, horns: 0 }),
  F('acolyte', 'Drowned Acolyte', 1, [27, 33], [A(4), W(1), A(6)], { shape: 'wraith', hue: 210, eyes: 2, horns: 0 }),
  F('crab', 'Ledger Crab', 1, [31, 37], [D(8), A(5), A(6)], { shape: 'beast', hue: 16, eyes: 2, horns: 2 }),
  F('wisp', 'Gloam Wisp', 1, [19, 23], [A(3, 2), P(2), A(4)], { shape: 'blob', hue: 265, eyes: 1, horns: 0 }),
  F('sentinel', 'Rust Sentinel', 1, [36, 42], [A(6), D(10), B(2)], { shape: 'crystal', hue: 24, eyes: 1, horns: 2 }),
  F('choir', 'Hollow Chorister', 1, [28, 34], [A(4, 2), H(8), A(7)], { shape: 'wraith', hue: 160, eyes: 3, horns: 0 }),
  F('brute', 'Tide Brute', 1, [45, 53], [A(8), A(5, 2), D(8)], { shape: 'beast', hue: 190, eyes: 2, horns: 2 }, true),
  F('bellspawn', 'Bell Spawn', 1, [41, 47], [A(6), V(1), A(9)], { shape: 'bell', hue: 48, eyes: 2, horns: 1 }, true),

  // --- Act 2: The Flooded Cloisters ---
  F('inkling', 'Ink Squid', 2, [44, 53], [A(6, 2), W(2), A(9)], { shape: 'blob', hue: 280, eyes: 2, horns: 0 }),
  F('penitent', 'Salt Penitent', 2, [54, 63], [A(8), D(12), A(7, 2)], { shape: 'wraith', hue: 200, eyes: 2, horns: 0 }),
  F('gargoyle', 'Cloister Gargoyle', 2, [60, 68], [D(14), A(10), B(2)], { shape: 'crystal', hue: 90, eyes: 2, horns: 2 }),
  F('eel', 'Ledger Eel', 2, [48, 56], [A(4, 3), P(3), A(7)], { shape: 'beast', hue: 150, eyes: 2, horns: 0 }),
  F('abbot', 'The Sunken Abbot', 2, [65, 73], [V(2), A(9), H(12), A(11)], { shape: 'wraith', hue: 230, eyes: 2, horns: 1 }),
  F('husk', 'Brine Husk', 2, [58, 66], [A(7, 2), D(10), A(11)], { shape: 'blob', hue: 120, eyes: 3, horns: 0 }),
  F('knight', 'Drowned Knight', 2, [75, 83], [A(11), D(16), B(3), A(14)], { shape: 'crystal', hue: 215, eyes: 1, horns: 2 }, true),
  F('widow', 'Bell Widow', 2, [70, 78], [P(4), A(8, 2), V(2), A(12)], { shape: 'beast', hue: 320, eyes: 4, horns: 2 }, true),

  // --- Act 3: The Bellfoundry Deep ---
  F('slag', 'Slag Imp', 3, [57, 67], [A(8, 2), A(12), W(2)], { shape: 'blob', hue: 20, eyes: 2, horns: 2 }),
  F('founder', 'Bell Founder', 3, [73, 83], [A(13), D(18), B(3)], { shape: 'crystal', hue: 36, eyes: 2, horns: 1 }),
  F('seraph', 'Ash Seraph', 3, [68, 77], [A(6, 3), V(2), A(14)], { shape: 'wraith', hue: 350, eyes: 3, horns: 2 }),
  F('leviathan', 'Ledger Leviathan', 3, [87, 98], [A(15), D(14), A(10, 2)], { shape: 'beast', hue: 175, eyes: 2, horns: 2 }),
  F('oracle', 'The Drowned Oracle', 3, [76, 86], [P(5), A(12), H(16), A(17)], { shape: 'wraith', hue: 260, eyes: 3, horns: 0 }),
  F('golem', 'Foundry Golem', 3, [95, 106], [D(22), A(17), B(4)], { shape: 'crystal', hue: 28, eyes: 1, horns: 0 }),
  F('herald', 'Herald of the Deep', 3, [94, 103], [A(11, 2), V(3), B(3), A(19)], { shape: 'bell', hue: 290, eyes: 2, horns: 2 }, true),
  F('matriarch', 'Gloam Matriarch', 3, [98, 109], [W(3), A(13, 2), P(4), A(20)], { shape: 'beast', hue: 310, eyes: 4, horns: 2 }, true),

  // --- Bosses ---
  F('boss1', 'Vesper, the First Bell', 1, [117, 125], [A(7), D(12), A(5, 2), B(2), A(11)], { shape: 'bell', hue: 44, eyes: 2, horns: 2 }, false, true),
  F('boss2', 'Abbess of the Flood', 2, [140, 150], [A(9), V(2), A(6, 2), H(10), A(12), B(2)], { shape: 'wraith', hue: 205, eyes: 3, horns: 2 }, false, true),
  F('boss3', 'The Gloamledger Itself', 3, [208, 220], [A(12), P(4), A(9, 2), D(20), B(3), A(18), V(3)], { shape: 'bell', hue: 265, eyes: 4, horns: 2 }, false, true),
];

export const FOE_BY_ID = Object.fromEntries(FOES.map((f) => [f.id, f]));

export function foesForAct(act, rng, elite) {
  const pool = FOES.filter((f) => f.act === act && !f.boss && f.elite === !!elite);
  return rng.pick(pool);
}

export function bossForAct(act) {
  return FOES.find((f) => f.boss && f.act === act);
}

export function intentLabel(move) {
  if (move.kind === 'attack') return move.hits > 1 ? `${move.dmg}×${move.hits}` : `${move.dmg}`;
  if (move.kind === 'defend') return '🛡';
  if (move.kind === 'buff') return '⬆';
  if (move.kind === 'heal') return '✚';
  return '☠';
}

export function intentText(move) {
  if (move.kind === 'attack') return move.hits > 1 ? `Attacks for ${move.dmg} damage ${move.hits} times` : `Attacks for ${move.dmg} damage`;
  if (move.kind === 'defend') return `Gains ${move.block} Block`;
  if (move.kind === 'buff') return `Gains ${move.str} Strength`;
  if (move.kind === 'heal') return `Heals ${move.heal} HP`;
  const parts = [];
  if (move.weak) parts.push(`${move.weak} Weak`);
  if (move.vuln) parts.push(`${move.vuln} Vulnerable`);
  if (move.poison) parts.push(`${move.poison} Poison`);
  return `Applies ${parts.join(', ')}`;
}
