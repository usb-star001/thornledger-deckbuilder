// art.js — every picture in Gloamledger is inline SVG drawn by this file:
// foe portraits, the tollkeeper, card icons and map node icons. No image files.

function eyes(n, cx, cy, gap, r, color) {
  let out = '';
  const startX = cx - ((n - 1) * gap) / 2;
  for (let i = 0; i < n; i++) {
    out += `<circle cx="${startX + i * gap}" cy="${cy}" r="${r}" fill="${color}"/>`;
    out += `<circle cx="${startX + i * gap}" cy="${cy}" r="${r * 2.1}" fill="${color}" opacity="0.18"/>`;
  }
  return out;
}

function horns(n, cx, cy, color) {
  if (!n) return '';
  let out = `<path d="M ${cx - 52} ${cy} Q ${cx - 78} ${cy - 46} ${cx - 58} ${cy - 74} Q ${cx - 40} ${cy - 40} ${cx - 30} ${cy - 8} Z" fill="${color}"/>`;
  if (n > 1) out += `<path d="M ${cx + 52} ${cy} Q ${cx + 78} ${cy - 46} ${cx + 58} ${cy - 74} Q ${cx + 40} ${cy - 40} ${cx + 30} ${cy - 8} Z" fill="${color}"/>`;
  return out;
}

export function foeSvg(foe, size) {
  const { shape, hue, eyes: eyeCount, horns: hornCount } = foe.def.art;
  const body = `hsl(${hue} 42% 26%)`;
  const dark = `hsl(${hue} 48% 15%)`;
  const accent = `hsl(${hue} 78% 58%)`;
  const glow = `hsl(${(hue + 40) % 360} 90% 68%)`;
  const cx = 100;
  let inner = '';
  if (shape === 'blob') {
    inner = `
      <path d="M100 22 C140 22 168 58 166 102 C164 146 138 178 100 178 C62 178 36 146 34 102 C32 58 60 22 100 22 Z" fill="${body}"/>
      <path d="M52 150 Q100 128 148 150 L148 168 Q100 150 52 168 Z" fill="${dark}" opacity="0.7"/>
      ${eyes(eyeCount, cx, 88, 34, 6, glow)}
      <path d="M74 128 Q100 142 126 128" stroke="${accent}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="62" cy="52" r="7" fill="${accent}" opacity="0.55"/><circle cx="140" cy="44" r="5" fill="${accent}" opacity="0.4"/>`;
  } else if (shape === 'crystal') {
    inner = `
      <polygon points="100,14 138,66 128,172 72,172 62,66" fill="${body}"/>
      <polygon points="100,14 138,66 100,96 62,66" fill="${accent}" opacity="0.5"/>
      <polygon points="100,96 128,172 72,172" fill="${dark}" opacity="0.55"/>
      <polygon points="38,86 58,60 66,120 44,150" fill="${dark}"/>
      <polygon points="162,86 142,60 134,120 156,150" fill="${dark}"/>
      ${eyes(eyeCount, cx, 84, 30, 6, glow)}
      <path d="M84 132 L100 122 L116 132 L108 148 L92 148 Z" fill="${glow}" opacity="0.8"/>`;
  } else if (shape === 'beast') {
    inner = `
      ${horns(hornCount, cx, 52, dark)}
      <ellipse cx="100" cy="118" rx="66" ry="54" fill="${body}"/>
      <circle cx="100" cy="70" r="38" fill="${body}"/>
      <path d="M58 150 L46 182 L64 182 L70 156 Z M142 150 L154 182 L136 182 L130 156 Z" fill="${dark}"/>
      <path d="M70 96 Q100 84 130 96 L126 116 Q100 106 74 116 Z" fill="${dark}" opacity="0.8"/>
      ${eyes(eyeCount, cx, 66, 26, 5, glow)}
      <path d="M84 92 L92 104 L100 92 L108 104 L116 92" stroke="${accent}" stroke-width="4" fill="none" stroke-linejoin="round"/>
      <path d="M164 118 Q190 104 186 78" stroke="${accent}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  } else if (shape === 'wraith') {
    inner = `
      <path d="M100 16 C136 16 152 52 150 96 L158 178 L138 162 L120 180 L100 164 L80 180 L62 162 L42 178 L50 96 C48 52 64 16 100 16 Z" fill="${body}"/>
      <ellipse cx="100" cy="72" rx="30" ry="34" fill="${dark}"/>
      ${eyes(eyeCount, cx, 70, 22, 5, glow)}
      <path d="M88 96 Q100 104 112 96" stroke="${accent}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M52 118 Q30 130 26 156 M148 118 Q170 130 174 156" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="132" r="9" fill="${accent}" opacity="0.85"/>`;
  } else {
    // bell
    inner = `
      ${horns(hornCount, cx, 40, dark)}
      <path d="M100 12 a10 10 0 1 1 0.01 0" fill="${dark}"/>
      <path d="M100 26 C128 26 140 54 142 92 L150 142 Q151 154 140 154 L60 154 Q49 154 50 142 L58 92 C60 54 72 26 100 26 Z" fill="${body}"/>
      <path d="M58 92 C60 54 72 26 100 26 C92 60 90 108 92 154 L60 154 Q49 154 50 142 Z" fill="${accent}" opacity="0.35"/>
      <rect x="48" y="150" width="104" height="10" rx="5" fill="${dark}"/>
      <circle cx="100" cy="172" r="11" fill="${accent}"/>
      ${eyes(eyeCount, cx, 84, 30, 6, glow)}
      <path d="M78 116 Q100 128 122 116" stroke="${glow}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M66 44 Q58 84 62 120 M134 44 Q142 84 138 120" stroke="${dark}" stroke-width="4" fill="none" opacity="0.6"/>`;
  }
  const w = size || 200;
  return `<svg class="foe-art" width="${w}" height="${w}" viewBox="0 0 200 200" role="img" aria-label="${foe.def.name}">${inner}</svg>`;
}

export function heroSvg(size) {
  const w = size || 170;
  return `<svg class="hero-art" width="${w}" height="${w}" viewBox="0 0 200 200" role="img" aria-label="The Tollkeeper">
    <path d="M100 18 C134 18 148 52 146 92 L154 180 L46 180 L54 92 C52 52 66 18 100 18 Z" fill="#2e4a5e"/>
    <ellipse cx="100" cy="74" rx="29" ry="33" fill="#16242e"/>
    <circle cx="88" cy="72" r="5" fill="#ffd98a"/><circle cx="112" cy="72" r="5" fill="#ffd98a"/>
    <circle cx="88" cy="72" r="11" fill="#ffd98a" opacity="0.16"/><circle cx="112" cy="72" r="11" fill="#ffd98a" opacity="0.16"/>
    <path d="M90 96 Q100 102 110 96" stroke="#9fc6d8" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M58 128 Q100 112 142 128 L146 180 L54 180 Z" fill="#22394a"/>
    <path d="M146 110 L176 78" stroke="#c9a45c" stroke-width="7" stroke-linecap="round"/>
    <path d="M176 78 l14 -18 l6 16 l-14 10 Z" fill="#e8c87a"/>
    <circle cx="100" cy="140" r="10" fill="#e8c87a"/><path d="M100 128 v-8 M92 132 l-6 -6 M108 132 l6 -6" stroke="#e8c87a" stroke-width="3" stroke-linecap="round"/>
    <path d="M54 150 Q34 158 30 180 M146 150 Q166 158 170 180" stroke="#2e4a5e" stroke-width="12" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function cardIcon(fx, type) {
  let kind = 'sword';
  if (fx.poison || fx.poisonEqDmg) kind = 'drop';
  else if (fx.burn) kind = 'flame';
  else if (fx.heal && !fx.dmg) kind = 'heart';
  else if (fx.block && !fx.dmg) kind = 'shield';
  else if (type === 'power') kind = 'star';
  else if (fx.draw && !fx.dmg) kind = 'book';
  else if (fx.gold && !fx.dmg) kind = 'coin';
  else if (fx.energy && !fx.dmg) kind = 'bolt';
  const paths = {
    sword: '<path d="M14 3 L24 3 L24 13 L14 23 L10 19 L20 9 L14 3 Z M8 18 L12 22 L6 28 L2 24 Z" />',
    shield: '<path d="M16 2 L28 6 L28 15 C28 23 22 28 16 30 C10 28 4 23 4 15 L4 6 Z" />',
    flame: '<path d="M16 2 C20 9 26 12 26 20 C26 26 21 30 16 30 C11 30 6 26 6 20 C6 15 9 12 11 9 C12 12 13 13 14 14 C14 9 15 5 16 2 Z" />',
    drop: '<path d="M16 2 C16 2 6 14 6 20 C6 26 10 30 16 30 C22 30 26 26 26 20 C26 14 16 2 16 2 Z" />',
    heart: '<path d="M16 28 C6 20 3 14 3 9 C3 5 6 2 10 2 C13 2 15 4 16 6 C17 4 19 2 22 2 C26 2 29 5 29 9 C29 14 26 20 16 28 Z" />',
    star: '<path d="M16 2 L19.5 11 L29 12 L22 18.5 L24 28 L16 23 L8 28 L10 18.5 L3 12 L12.5 11 Z" />',
    book: '<path d="M6 3 L24 3 C26 3 27 4 27 6 L27 27 C27 28 26 29 24 29 L6 29 Z M6 3 C4 3 3 4 3 6 L3 27 C3 28 4 29 6 29" />',
    coin: '<circle cx="16" cy="16" r="13" /><circle cx="16" cy="16" r="8" opacity="0.45" />',
    bolt: '<path d="M18 2 L6 18 L14 18 L12 30 L26 13 L17 13 Z" />',
  };
  return `<svg class="card-icon" viewBox="0 0 32 32" aria-hidden="true">${paths[kind] || paths.sword}</svg>`;
}

export const NODE_ICONS = {
  fight: '⚔',
  elite: '☠',
  shop: '⚖',
  rest: '✦',
  event: '?',
  treasure: '◆',
  boss: '♛',
};

export const NODE_NAMES = {
  fight: 'Fight',
  elite: 'Elite',
  shop: 'Shop',
  rest: 'Rest site',
  event: 'Event',
  treasure: 'Treasure',
  boss: 'Boss',
};
