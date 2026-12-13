// state.js — run state, branching map generation, and localStorage saves.

import { starterDeck } from './data-cards.js';

export const ACT_NAMES = ['The Sunken Nave', 'The Flooded Cloisters', 'The Bellfoundry Deep'];
export const MAP_ROWS = 8;
export const MAP_LANES = 3;

export function newRun(rng) {
  const run = {
    hp: 80,
    maxHp: 80,
    gold: 99,
    act: 1,
    floor: 0,
    deck: starterDeck(),
    relics: [],
    potions: ['p_heal'],
    map: generateMap(rng, 1),
    nodeId: null,
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0, startedAt: Date.now() },
    seenTutorial: false,
  };
  return run;
}

export function generateMap(rng, act) {
  const nodes = [];
  const byRow = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const rowNodes = [];
    const lanes = row === MAP_ROWS - 1 ? [1] : [0, 1, 2].filter(() => row === 0 || rng.chance(0.82));
    if (!lanes.length) lanes.push(1);
    for (const lane of lanes) {
      const node = {
        id: `a${act}r${row}l${lane}`,
        row,
        lane,
        type: nodeType(rng, row),
        edges: [],
        visited: false,
      };
      nodes.push(node);
      rowNodes.push(node);
    }
    byRow.push(rowNodes);
  }
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    for (const node of byRow[row]) {
      const targets = byRow[row + 1].filter((n) => Math.abs(n.lane - node.lane) <= 1);
      const chosen = targets.length ? targets : byRow[row + 1];
      for (const t of chosen) {
        if (chosen.length === 1 || rng.chance(0.75)) node.edges.push(t.id);
      }
      if (!node.edges.length) node.edges.push(rng.pick(chosen).id);
    }
    // make sure every next-row node is reachable from somewhere
    for (const n of byRow[row + 1]) {
      if (!byRow[row].some((p) => p.edges.includes(n.id))) {
        const nearest = byRow[row].slice().sort((a, b) => Math.abs(a.lane - n.lane) - Math.abs(b.lane - n.lane))[0];
        nearest.edges.push(n.id);
      }
    }
  }
  return { nodes, byRow: byRow.map((r) => r.map((n) => n.id)) };
}

function nodeType(rng, row) {
  if (row === 0) return 'fight';
  if (row === MAP_ROWS - 1) return 'boss';
  if (row === MAP_ROWS - 2) return rng.chance(0.6) ? 'rest' : 'fight';
  const roll = rng.next();
  if (roll < 0.42) return 'fight';
  if (roll < 0.55) return 'event';
  if (roll < 0.66) return 'elite';
  if (roll < 0.76) return 'shop';
  if (roll < 0.88) return 'rest';
  return 'treasure';
}

export function nodeById(run, id) {
  return run.map.nodes.find((n) => n.id === id);
}

export function reachableNodes(run) {
  if (!run.nodeId) return run.map.nodes.filter((n) => n.row === 0);
  const cur = nodeById(run, run.nodeId);
  if (!cur) return [];
  return cur.edges.map((id) => nodeById(run, id)).filter(Boolean);
}

export function saveRun(run) {
  try {
    localStorage.setItem('gloamledger-run', JSON.stringify(run));
  } catch (e) { /* storage unavailable: play without saving */ }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem('gloamledger-run');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function clearRun() {
  try { localStorage.removeItem('gloamledger-run'); } catch (e) { /* ignore */ }
}

export function loadMeta() {
  try {
    return JSON.parse(localStorage.getItem('gloamledger-meta') || '{"runs":0,"wins":0,"bestFloor":0,"kills":0}');
  } catch (e) {
    return { runs: 0, wins: 0, bestFloor: 0, kills: 0 };
  }
}

export function saveMeta(meta) {
  try { localStorage.setItem('gloamledger-meta', JSON.stringify(meta)); } catch (e) { /* ignore */ }
}

export function relicFx(run, key) {
  let total = 0;
  let flag = false;
  for (const r of run.relics) {
    const fx = r.fx || {};
    if (typeof fx[key] === 'number') total += fx[key];
    if (fx[key] === true) flag = true;
    if (key === 'goldMult' && fx.goldMult) total = Math.max(total, fx.goldMult);
  }
  return flag ? true : total;
}

export function hasRelic(run, id) {
  return run.relics.some((r) => r.id === id);
}
