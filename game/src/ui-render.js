// Rendering helpers: cards, enemies, intents, status chips, HUD pieces.
import { resolveCard } from "./data-cards.js";
import { intentText } from "./engine-combat.js";

export function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function rarityClass(rarity) {
  return "rarity-" + rarity;
}

export function cardArtSvg(card) {
  const kind = card.type === "Attack" ? "blade" : card.type === "Power" ? "crown" : card.poison ? "vial" : card.block ? "shield" : "scroll";
  const shapes = {
    blade: '<path d="M32 6 L40 38 L32 58 L24 38 Z" fill="#e8c15a"/><rect x="18" y="38" width="28" height="5" rx="2" fill="#94a3b8"/>',
    shield: '<path d="M32 6 L52 14 V32 C52 46 44 54 32 60 C20 54 12 46 12 32 V14 Z" fill="#3b82c4"/><path d="M32 14 V52" stroke="#dbeafe" stroke-width="3"/>',
    vial: '<path d="M26 10 H38 V22 L46 40 C48 50 42 58 32 58 C22 58 16 50 18 40 L26 22 Z" fill="#4ade80"/><circle cx="28" cy="44" r="4" fill="#14532d"/><circle cx="37" cy="38" r="3" fill="#14532d"/>',
    crown: '<path d="M12 44 L16 20 L28 32 L32 14 L36 32 L48 20 L52 44 Z" fill="#d97706"/><rect x="12" y="44" width="40" height="6" fill="#92400e"/>',
    scroll: '<rect x="16" y="12" width="32" height="40" rx="4" fill="#e7e5e4"/><path d="M22 22 H42 M22 30 H42 M22 38 H36" stroke="#78716c" stroke-width="3"/>',
  };
  return `<svg viewBox="0 0 64 64" class="card-art-svg" aria-hidden="true">${shapes[kind] || shapes.scroll}</svg>`;
}

export function cardHtml(held, opts) {
  const o = opts || {};
  const card = resolveCard(held.id, held.up);
  const playable = o.playable ? " playable" : "";
  const selected = o.selected ? " selected" : "";
  const dim = o.dim ? " dim" : "";
  const data = `data-card-idx="${o.index === undefined ? "" : o.index}" data-card-id="${card.id}" data-cost="${card.cost}" data-dmg="${card.dmg || 0}" data-hits="${card.hits || 1}" data-block="${card.block || 0}" data-target="${card.target}" data-type="${card.type}" data-poison="${card.poison || 0}"`;
  const tag = o.button === false ? "div" : "button";
  return `<${tag} class="game-card ${rarityClass(card.rarity)}${playable}${selected}${dim}" ${data} ${o.extra || ""}>
    <span class="card-cost" aria-label="Cost ${card.cost}">${card.cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-art">${cardArtSvg(card)}</span>
    <span class="card-meta">${esc(card.type)} · ${esc(card.rarity)}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${o.keyHint ? `<span class="card-key">${o.keyHint}</span>` : ""}
  </${tag}>`;
}

export function enemyArtSvg(glyph) {
  const palettes = {
    pup: ["#84cc16", "#365314"], rat: ["#a8a29e", "#44403c"], acolyte: ["#e7e5e4", "#78716c"],
    imp: ["#65a30d", "#1a2e05"], wraith: ["#a5b4fc", "#312e81"], knight: ["#94a3b8", "#1e293b"],
    hound: ["#b45309", "#451a03"], archer: ["#e7e5e4", "#57534e"], golem: ["#65a30d", "#14532d"],
    chest: ["#d97706", "#451a03"], warden: ["#64748b", "#0f172a"], oracle: ["#c4b5fd", "#4c1d95"],
    reaver: ["#dc2626", "#450a0a"], horror: ["#818cf8", "#1e1b4b"], colossus: ["#16a34a", "#052e16"],
    inquisitor: ["#f8fafc", "#334155"], hydra: ["#22c55e", "#052e16"], revenant: ["#7dd3fc", "#082f49"],
    shepherd: ["#a3e635", "#1a2e05"], auditor: ["#fbbf24", "#451a03"], king: ["#f8fafc", "#713f12"],
  };
  const pair = palettes[glyph] || ["#94a3b8", "#1e293b"];
  const main = pair[0];
  const dark = pair[1];
  let extra = "";
  if (glyph === "king" || glyph === "auditor" || glyph === "shepherd") {
    extra = '<path d="M38 22 L44 8 L52 18 L60 6 L68 18 L76 8 L82 22 Z" fill="#d97706"/>';
  } else if (glyph === "hydra") {
    extra = '<circle cx="34" cy="26" r="10" fill="' + main + '"/><circle cx="86" cy="26" r="10" fill="' + main + '"/>';
  } else if (glyph === "chest") {
    extra = '<rect x="28" y="44" width="64" height="8" fill="#fbbf24"/>';
  } else if (glyph === "knight" || glyph === "warden") {
    extra = '<path d="M60 10 L68 30 H52 Z" fill="#e2e8f0"/>';
  }
  return `<svg viewBox="0 0 120 100" class="enemy-svg" aria-hidden="true">
    <ellipse cx="60" cy="88" rx="34" ry="7" fill="rgba(0,0,0,0.35)"/>
    <path d="M60 14 C84 14 96 34 94 58 C92 78 78 88 60 88 C42 88 28 78 26 58 C24 34 36 14 60 14 Z" fill="${main}"/>
    <path d="M34 30 L22 12 L44 22 M86 30 L98 12 L76 22" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${extra}
    <circle cx="47" cy="48" r="6" fill="#0f172a"/><circle cx="73" cy="48" r="6" fill="#0f172a"/>
    <circle cx="49" cy="46" r="2" fill="#ffffff"/><circle cx="75" cy="46" r="2" fill="#ffffff"/>
    <path d="M46 68 Q60 76 74 68" stroke="#0f172a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M50 70 L54 78 L58 70 M64 70 L68 78 L72 70" fill="#ffffff"/>
  </svg>`;
}

export function intentIconSvg(kind) {
  if (kind === "attack") return '<svg viewBox="0 0 24 24" class="intent-icon"><path d="M4 20 L16 8 M14 4 L20 4 L20 10 L10 20 L4 20 Z" fill="#fca5a5"/></svg>';
  if (kind === "defend") return '<svg viewBox="0 0 24 24" class="intent-icon"><path d="M12 2 L20 5 V12 C20 17 16 20 12 22 C8 20 4 17 4 12 V5 Z" fill="#93c5fd"/></svg>';
  if (kind === "buff") return '<svg viewBox="0 0 24 24" class="intent-icon"><path d="M12 3 L15 10 L22 10 L16 15 L18 22 L12 17 L6 22 L8 15 L2 10 L9 10 Z" fill="#fbbf24"/></svg>';
  if (kind === "debuff") return '<svg viewBox="0 0 24 24" class="intent-icon"><circle cx="12" cy="12" r="9" fill="#c4b5fd"/><path d="M8 8 L16 16 M16 8 L8 16" stroke="#312e81" stroke-width="2"/></svg>';
  return '<svg viewBox="0 0 24 24" class="intent-icon"><circle cx="12" cy="12" r="8" fill="#fbbf24"/></svg>';
}

export function statusChips(statuses) {
  const defs = [
    ["poison", "Poison", "st-poison"], ["weak", "Weak", "st-weak"], ["vulnerable", "Vuln", "st-vuln"],
    ["strength", "Str", "st-str"], ["frail", "Frail", "st-frail"], ["regen", "Regen", "st-regen"],
  ];
  const chips = defs.filter(([k]) => statuses[k] > 0)
    .map(([k, label, cls]) => `<span class="status-chip ${cls}">${label} ${statuses[k]}</span>`);
  return chips.length ? `<div class="status-row">${chips.join("")}</div>` : "";
}

export function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const blockChip = block > 0 ? `<span class="block-chip">Block ${block}</span>` : "";
  return `<div class="hp-wrap"><div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div><span class="hp-text">${hp} / ${maxHp}</span></div>${blockChip}</div>`;
}

export function enemyHtml(enemy, index, targetable) {
  if (!enemy.alive) return `<div class="enemy-card dead"><div class="enemy-name">${esc(enemy.name)}</div><div class="dead-label">Slain</div></div>`;
  const move = enemy.intent;
  const intent = move ? `<div class="intent-chip intent-${move.kind}">${intentIconSvg(move.kind)}<span>${esc(intentText(move))}</span></div>` : "";
  const tier = enemy.tier === "boss" ? '<span class="tier-badge boss">BOSS</span>' : enemy.tier === "elite" ? '<span class="tier-badge elite">ELITE</span>' : "";
  const phase = enemy.phased ? '<span class="tier-badge phase">Phase 2</span>' : "";
  return `<button class="enemy-card${targetable ? " targetable" : ""}" data-enemy-idx="${index}" data-enemy-hp="${enemy.hp}" aria-label="${esc(enemy.name)}, ${enemy.hp} HP, intent ${esc(intentText(move))}">
    <div class="enemy-head">${tier}${phase}<span class="enemy-name">${esc(enemy.name)}</span></div>
    ${intent}
    <div class="enemy-art">${enemyArtSvg(enemy.glyph)}</div>
    ${hpBar(enemy.hp, enemy.maxHp, enemy.block)}
    ${statusChips(enemy.statuses)}
  </button>`;
}

export function playerHtml(combat) {
  const p = combat.player;
  return `<div class="player-card">
    <div class="player-title">Thorn Knight</div>
    <svg viewBox="0 0 120 100" class="enemy-svg" aria-hidden="true">
      <ellipse cx="60" cy="88" rx="34" ry="7" fill="rgba(0,0,0,0.35)"/>
      <path d="M60 12 L78 26 V58 C78 76 70 86 60 90 C50 86 42 76 42 58 V26 Z" fill="#15803d"/>
      <path d="M60 12 L78 26 V58 C78 76 70 86 60 90 Z" fill="#166534"/>
      <path d="M60 20 V82 M46 38 H74" stroke="#d97706" stroke-width="4"/>
      <path d="M84 30 L96 66" stroke="#e8c15a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="60" cy="34" r="7" fill="#0f172a"/>
    </svg>
    ${hpBar(p.hp, p.maxHp, p.block)}
    ${statusChips(p.statuses)}
  </div>`;
}

export function relicChips(relics, relicByIdFn) {
  if (!relics.length) return '<span class="muted">No relics yet</span>';
  return relics.map((id) => {
    const r = relicByIdFn(id);
    return `<span class="relic-chip" title="${esc(r.desc)}">${esc(r.name)}</span>`;
  }).join("");
}

export function countsLine() {
  return "48 cards · 14 enemies · 4 elites · 3 bosses · 18 relics · 6 events · 3 acts";
}
