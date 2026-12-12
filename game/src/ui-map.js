// Branching node map rendering as SVG with clickable available nodes.
import { ACT_NAMES, MAP_ROWS, availableNodes } from "./engine-run.js";
import { esc } from "./ui-render.js";

export const NODE_LABELS = {
  fight: "Fight", elite: "Elite", shop: "Shop", rest: "Rest",
  event: "Event", treasure: "Treasure", boss: "Boss",
};

export function nodeIconSvg(type, x, y) {
  const s = 11;
  if (type === "fight") return `<path d="M${x - s} ${y + s} L${x + s} ${y - s} M${x + s} ${y + s} L${x - s} ${y - s}" stroke="#fca5a5" stroke-width="3.5" stroke-linecap="round"/>`;
  if (type === "elite") return `<path d="M${x} ${y - 13} L${x + 4} ${y - 4} L${x + 13} ${y - 4} L${x + 6} ${y + 3} L${x + 8} ${y + 12} L${x} ${y + 6} L${x - 8} ${y + 12} L${x - 6} ${y + 3} L${x - 13} ${y - 4} L${x - 4} ${y - 4} Z" fill="#fbbf24"/>`;
  if (type === "shop") return `<circle cx="${x}" cy="${y}" r="10" fill="#d97706"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">G</text>`;
  if (type === "rest") return `<path d="M${x} ${y - 12} C${x + 8} ${y - 2} ${x + 9} ${y + 4} ${x + 5} ${y + 10} C${x + 2} ${y + 13} ${x - 2} ${y + 13} ${x - 5} ${y + 10} C${x - 9} ${y + 4} ${x - 8} ${y - 2} ${x} ${y - 12} Z" fill="#fb923c"/>`;
  if (type === "event") return `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#c4b5fd">?</text>`;
  if (type === "treasure") return `<rect x="${x - 11}" y="${y - 7}" width="22" height="15" rx="3" fill="#d97706"/><rect x="${x - 2}" y="${y - 3}" width="4" height="6" fill="#0f172a"/>`;
  if (type === "boss") return `<path d="M${x - 13} ${y + 8} L${x - 9} ${y - 8} L${x - 3} ${y} L${x} ${y - 12} L${x + 3} ${y} L${x + 9} ${y - 8} L${x + 13} ${y + 8} Z" fill="#dc2626"/>`;
  return `<circle cx="${x}" cy="${y}" r="8" fill="#94a3b8"/>`;
}

export function mapSvg(run) {
  const width = 1280;
  const height = 548;
  const padX = 96;
  const padY = 34;
  const rowGap = (height - padY * 2) / (MAP_ROWS - 1);
  const pos = new Map();
  for (const row of run.map.rows) {
    for (const node of row) {
      const x = padX + node.x * (width - padX * 2);
      const y = height - padY - node.row * rowGap;
      pos.set(node.id, { x, y });
    }
  }
  const available = new Set(availableNodes(run).map((n) => n.id));
  let edges = "";
  for (const row of run.map.rows) {
    for (const node of row) {
      const a = pos.get(node.id);
      for (const nextId of node.next) {
        const b = pos.get(nextId);
        const active = node.id === run.currentNodeId || (run.currentNodeId === null && node.row === 0);
        edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge${active ? " edge-active" : ""}"/>`;
      }
    }
  }
  let nodes = "";
  for (const row of run.map.rows) {
    for (const node of row) {
      const p = pos.get(node.id);
      const isAvailable = available.has(node.id);
      const isCurrent = node.id === run.currentNodeId;
      const cls = isAvailable ? "node-available" : node.visited ? "node-visited" : "node-locked";
      const r = node.type === "boss" ? 25 : 19;
      const clickable = isAvailable ? `data-node-id="${node.id}" tabindex="0" role="button" aria-label="${NODE_LABELS[node.type]} node"` : "";
      nodes += `<g class="map-node ${cls}${isCurrent ? " node-current" : ""}" ${clickable}>
        <circle cx="${p.x}" cy="${p.y}" r="${r}" class="node-circle node-${node.type}"/>
        ${nodeIconSvg(node.type, p.x, p.y)}
        <text x="${p.x}" y="${p.y + r + 15}" text-anchor="middle" class="node-label">${NODE_LABELS[node.type]}</text>
      </g>`;
    }
  }
  return `<div class="map-wrap">
    <div class="map-title">${esc(ACT_NAMES[run.act - 1])} — choose your next room</div>
    <svg viewBox="0 0 ${width} ${height}" class="map-svg" role="group" aria-label="Run map, act ${run.act}">
      ${edges}${nodes}
    </svg>
    <div class="map-legend">
      <span><b class="lg-fight">X</b> Fight</span><span><b class="lg-elite">Star</b> Elite (relic)</span>
      <span><b class="lg-shop">G</b> Shop</span><span><b class="lg-rest">Flame</b> Rest</span>
      <span><b class="lg-event">?</b> Event</span><span><b class="lg-treasure">Chest</b> Treasure</span>
      <span><b class="lg-boss">Crown</b> Boss</span>
    </div>
  </div>`;
}
