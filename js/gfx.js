// Mol (web) — canvas renderer for the original's 20x8 character maps.
// The source art is Unicode block/box-drawing characters; instead of trusting each system font to
// have (and align) them, the shapes are drawn geometrically so they stay crisp at any size.
(function (root) {
  'use strict';
  const CW = 32, CH = 44;               // cell size in canvas pixels
  const COLS = 20, ROWS = 8;

  // Per-screen palettes: floor, wall (block glyphs), rock (▓), line (box drawing), flora, accent.
  const THEMES = {
    nautiloid_bridge:       { floor: '#140d22', wall: '#4a2f6e', rock: '#6a4a96', line: '#b894ff', flora: '#7fe0c0', accent: '#d7a8ff' },
    crash_site:             { floor: '#16150f', wall: '#6a6354', rock: '#7b6a4f', line: '#c9b98f', flora: '#4f8a3c', accent: '#ffb35c' },
    emerald_grove_environs: { floor: '#0f1a12', wall: '#4d4a40', rock: '#6f6a58', line: '#bfb58d', flora: '#4ea04a', accent: '#d96a4a' },
    blighted_village:       { floor: '#17130f', wall: '#5a4a3c', rock: '#6f5c46', line: '#cdb58b', flora: '#6a8a3a', accent: '#e0a458' },
    goblin_camp:            { floor: '#17100d', wall: '#5b3b2a', rock: '#7a4f34', line: '#d49a63', flora: '#8a9a3a', accent: '#e8553a' },
    emerald_grove:          { floor: '#0d1a12', wall: '#3f5a3a', rock: '#587a4a', line: '#c4d6a0', flora: '#58b85a', accent: '#8be0a4' },
    underdark:              { floor: '#0c0b16', wall: '#36345a', rock: '#4a4878', line: '#9aa0e0', flora: '#6a5acd', accent: '#7ee0ff' },
  };
  // The Castle of Madness: snow outdoors, ice caves, cold stone indoors
  const SNOW = { floor: '#0d141c', wall: '#5d6f84', rock: '#7d8fa6', line: '#cfe3f5', flora: '#9fd0e8', accent: '#ffd27a' };
  const ICE = { floor: '#0a1320', wall: '#34506e', rock: '#4f7396', line: '#a8d8f0', flora: '#7ac8e8', accent: '#9ff0ff' };
  const KEEP = { floor: '#12121a', wall: '#4a4a58', rock: '#5f5f72', line: '#b9b9cf', flora: '#8aa0b8', accent: '#e8a85c' };
  const BLOOD = { floor: '#160c0e', wall: '#4a2a2e', rock: '#6a3a40', line: '#d49aa0', flora: '#8a3a3a', accent: '#ff5a4a' };
  Object.assign(THEMES, { vale: SNOW, castle_wall: SNOW, courtyard: SNOW, cave_fork: ICE, fiend_trail: ICE, ice_tunnel: ICE, ice_maze: ICE,
    guardhouse: KEEP, servant_entry: KEEP, banquet_hall: KEEP, bedroom_wing: KEEP, pit_chamber: BLOOD, servant_room: BLOOD });
  const DEFAULT_THEME = THEMES.crash_site;

  const WALL = new Set('█◢◣◥◤▌▐▛▜▙▟▗▖▝▘▀▄▂▔▚▞'.split(''));
  const FIGURES = { '옷': 'npc', '왓': 'foe', 'ㅑ': 'bystander' };

  // quadrant glyphs -> [UL, UR, LL, LR]
  const QUADS = { '▖': [0, 0, 1, 0], '▗': [0, 0, 0, 1], '▘': [1, 0, 0, 0], '▝': [0, 1, 0, 0], '▙': [1, 0, 1, 1],
                  '▚': [1, 0, 0, 1], '▛': [1, 1, 1, 0], '▜': [1, 1, 0, 1], '▞': [0, 1, 1, 0], '▟': [0, 1, 1, 1] };
  const LINES = { // box drawing: [up, right, down, left]
    '─': [0, 1, 0, 1], '│': [1, 0, 1, 0], '┌': [0, 1, 1, 0], '┐': [0, 0, 1, 1], '└': [1, 1, 0, 0], '┘': [1, 0, 0, 1],
    '┬': [0, 1, 1, 1], '┴': [1, 1, 0, 1], '├': [1, 1, 1, 0], '┤': [1, 0, 1, 1], '┼': [1, 1, 1, 1],
  };

  function figure(c, x, y, color, kind) {
    const cx = x + CW / 2;
    c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.arc(cx, y + 11, 5, 0, Math.PI * 2); c.fill();           // head
    c.beginPath(); c.moveTo(cx, y + 17); c.lineTo(cx, y + 30);                // body
    c.moveTo(cx - 9, y + 23); c.lineTo(cx + 9, y + 23);                       // arms
    c.moveTo(cx, y + 30); c.lineTo(cx - 7, y + 40);                           // legs
    c.moveTo(cx, y + 30); c.lineTo(cx + 7, y + 40); c.stroke();
    if (kind === 'foe') {                                                     // horns
      c.beginPath(); c.moveTo(cx - 5, y + 7); c.lineTo(cx - 9, y + 2);
      c.moveTo(cx + 5, y + 7); c.lineTo(cx + 9, y + 2); c.stroke();
    } else if (kind === 'bystander') {                                        // hooded
      c.beginPath(); c.moveTo(cx - 6, y + 12); c.lineTo(cx, y + 3); c.lineTo(cx + 6, y + 12); c.stroke();
    }
  }

  function glyph(c, ch, x, y, th) {
    if (ch === ' ') return;
    const hw = CW / 2, hh = CH / 2;
    if (ch === '█') { c.fillStyle = th.wall; c.fillRect(x, y, CW, CH); return; }
    if (ch === '▓' || ch === '▒' || ch === '░') {
      c.fillStyle = th.rock; c.fillRect(x, y, CW, CH);
      c.fillStyle = 'rgba(0,0,0,.28)';
      for (let j = 0; j < CH; j += 8) for (let i = ((j / 8) % 2) * 8; i < CW; i += 16) c.fillRect(x + i, y + j, 8, 8);
      return;
    }
    if (WALL.has(ch)) {
      c.fillStyle = th.wall;
      switch (ch) {
        case '▀': c.fillRect(x, y, CW, hh); break;
        case '▄': c.fillRect(x, y + hh, CW, hh); break;
        case '▌': c.fillRect(x, y, hw, CH); break;
        case '▐': c.fillRect(x + hw, y, hw, CH); break;
        case '▂': c.fillRect(x, y + CH * 0.75, CW, CH * 0.25); break;
        case '▔': c.fillRect(x, y, CW, CH * 0.125); break;
        case '◢': c.beginPath(); c.moveTo(x + CW, y); c.lineTo(x + CW, y + CH); c.lineTo(x, y + CH); c.fill(); break;
        case '◣': c.beginPath(); c.moveTo(x, y); c.lineTo(x + CW, y + CH); c.lineTo(x, y + CH); c.fill(); break;
        case '◤': c.beginPath(); c.moveTo(x, y); c.lineTo(x + CW, y); c.lineTo(x, y + CH); c.fill(); break;
        case '◥': c.beginPath(); c.moveTo(x, y); c.lineTo(x + CW, y); c.lineTo(x + CW, y + CH); c.fill(); break;
        default: {
          const q = QUADS[ch]; if (!q) return;
          if (q[0]) c.fillRect(x, y, hw, hh); if (q[1]) c.fillRect(x + hw, y, hw, hh);
          if (q[2]) c.fillRect(x, y + hh, hw, hh); if (q[3]) c.fillRect(x + hw, y + hh, hw, hh);
        }
      }
      return;
    }
    if (LINES[ch]) {
      const [u, r, d, l] = LINES[ch];
      c.strokeStyle = th.line; c.lineWidth = 3; c.lineCap = 'square';
      const mx = x + hw, my = y + hh;
      c.beginPath();
      if (u) { c.moveTo(mx, my); c.lineTo(mx, y); }
      if (d) { c.moveTo(mx, my); c.lineTo(mx, y + CH); }
      if (l) { c.moveTo(mx, my); c.lineTo(x, my); }
      if (r) { c.moveTo(mx, my); c.lineTo(x + CW, my); }
      c.stroke(); return;
    }
    if (ch === '\\' || ch === '/') {
      c.strokeStyle = th.line; c.lineWidth = 3; c.lineCap = 'butt'; c.beginPath();
      if (ch === '\\') { c.moveTo(x, y); c.lineTo(x + CW, y + CH); } else { c.moveTo(x + CW, y); c.lineTo(x, y + CH); }
      c.stroke(); return;
    }
    if (FIGURES[ch]) {
      figure(c, x, y, FIGURES[ch] === 'foe' ? '#ff6b57' : FIGURES[ch] === 'npc' ? th.accent : '#9ad0a0', FIGURES[ch]);
      return;
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    switch (ch) {
      case '~': c.fillStyle = th.flora; c.globalAlpha = 0.55; c.font = 'bold 26px ui-monospace, Menlo, monospace'; c.fillText('"', x + hw, y + hh - 4); c.globalAlpha = 1; return;
      case '£': c.fillStyle = th.flora; c.font = '30px ui-monospace, Menlo, monospace'; c.fillText('♠', x + hw, y + hh); return;
      case '¶': c.fillStyle = th.flora; c.font = '34px ui-monospace, Menlo, monospace'; c.fillText('♣', x + hw, y + hh); return;
      case '#': c.fillStyle = th.rock; c.globalAlpha = .8; c.fillRect(x + 3, y + 6, CW - 6, CH - 12); c.globalAlpha = 1;
        c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; c.strokeRect(x + 3, y + 6, CW - 6, CH - 12); return;
      case '⌂': // little house
        c.fillStyle = th.accent; c.beginPath(); c.moveTo(x + 3, y + 22); c.lineTo(x + hw, y + 6); c.lineTo(x + CW - 3, y + 22); c.fill();
        c.fillStyle = th.line; c.fillRect(x + 7, y + 22, CW - 14, 16);
        c.fillStyle = th.floor; c.fillRect(x + hw - 3, y + 28, 6, 10); return;
      case '€': // glowing mushroom
        c.fillStyle = th.accent; c.beginPath(); c.arc(x + hw, y + 20, 10, Math.PI, 0); c.fill();
        c.fillStyle = th.line; c.fillRect(x + hw - 3, y + 20, 6, 14); return;
      case 'H': // ladder
        c.strokeStyle = th.line; c.lineWidth = 3; c.beginPath();
        c.moveTo(x + 8, y + 3); c.lineTo(x + 8, y + CH - 3); c.moveTo(x + CW - 8, y + 3); c.lineTo(x + CW - 8, y + CH - 3);
        for (let j = 9; j < CH - 3; j += 9) { c.moveTo(x + 8, y + j); c.lineTo(x + CW - 8, y + j); }
        c.stroke(); return;
      case '∩': // transponder / button
        c.fillStyle = th.accent; c.beginPath(); c.arc(x + hw, y + hh + 2, 11, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x + hw, y + hh + 2, 14, 0, Math.PI * 2); c.stroke(); return;
      default:
        c.fillStyle = th.line; c.font = '28px ui-monospace, Menlo, monospace'; c.fillText(ch, x + hw, y + hh);
    }
  }

  function drawPlayer(c, x, y) {
    figure(c, x, y, '#ffffff', 'player');
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.strokeRect(x + 2, y + 2, CW - 4, CH - 4);
  }

  // rows: array of 8 strings (1 char/cell). avatar: [col,row] 1-based; near: [col,row] | null
  function drawMap(canvas, screenName, rows, avatar, near) {
    const th = THEMES[screenName] || DEFAULT_THEME;
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = th.floor; c.fillRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < ROWS; r++) {
      const chars = [...rows[r]];
      for (let col = 0; col < COLS; col++) glyph(c, chars[col] || ' ', col * CW, r * CH, th);
    }
    if (near) { // marker over the thing you can interact with
      c.strokeStyle = th.accent; c.lineWidth = 2; c.setLineDash([4, 3]);
      c.strokeRect((near[0] - 1) * CW + 1, (near[1] - 1) * CH + 1, CW - 2, CH - 2); c.setLineDash([]);
    }
    if (avatar) drawPlayer(c, (avatar[0] - 1) * CW, (avatar[1] - 1) * CH);
  }

  root.Gfx = { CW, CH, COLS, ROWS, drawMap, THEMES, DEFAULT_THEME, glyph, drawPlayer };
})(window);
