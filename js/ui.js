// Mol (web) — UI layer: input, menus, text pages, exploration view, character sheet.
// Everything is promise-based so game logic can read like the original's straight-line assembly:
//   await UI.say('...'); const pick = await UI.ask('...', items);
(function (root) {
  'use strict';

  const $ = (sel, el = document) => el.querySelector(sel);
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // ---- input --------------------------------------------------------------
  // One consumer at a time awaits the next event: {t:'key',k}, {t:'tap'}, {t:'pick',i}, {t:'hover',i}.
  const Input = {
    waiting: null,
    next() { return new Promise((res) => { this.waiting = res; }); },
    emit(ev) { const w = this.waiting; if (w) { this.waiting = null; w(ev); } },
  };
  const KEYS = {
    ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down',
    ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right',
    Enter: 'ok', ' ': 'ok', Escape: 'back', Backspace: 'back',
  };
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && e.target.tagName === 'INPUT') return;
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) return;
    const k = KEYS[e.key] || 'other';
    if (k !== 'other' || e.key.length === 1) e.preventDefault();
    Input.emit({ t: 'key', k });
  });
  document.addEventListener('click', (e) => {
    const pad = e.target.closest && e.target.closest('[data-key]');
    if (pad) { Input.emit({ t: 'key', k: pad.dataset.key }); return; }
    if (e.target.closest && e.target.closest('#stage')) Input.emit({ t: 'tap' });
  });

  // ---- stage --------------------------------------------------------------
  const UI = { Input, el, $ };
  UI.stage = () => $('#stage');
  UI.setTitle = (left, right = '') => { $('#bar-title').textContent = left; $('#bar-right').textContent = right; };
  UI.mode = (name) => { $('#app').dataset.mode = name; };
  UI.reset = (mode = 'page') => {
    const s = UI.stage(); s.replaceChildren(); UI.mode(mode); return s;
  };

  // wait for "press any key" (any key, tap or click)
  UI.anyKey = async () => { for (;;) { const ev = await Input.next(); if (ev.t === 'key' || ev.t === 'tap') return ev; } };

  // ---- menus --------------------------------------------------------------
  // items: [{value, label, disabled, hint}]. Resolves with the picked value, or null when cancelled.
  UI.menu = async (items, opt = {}) => {
    const host = opt.host || UI.stage();
    const ul = el('ul', 'menu' + (opt.cls ? ' ' + opt.cls : ''));
    const lis = items.map((it, i) => {
      const li = el('li', it.disabled ? 'disabled' : '');
      li.append(el('span', 'lbl', it.label));
      if (it.hint) li.append(el('span', 'hint', it.hint));
      li.addEventListener('click', (e) => { e.stopPropagation(); Input.emit({ t: 'pick', i }); });
      li.addEventListener('mouseenter', () => Input.emit({ t: 'hover', i }));
      ul.append(li); return li;
    });
    host.append(ul);
    const enabled = (i) => !items[i].disabled;
    let cur = Math.min(opt.start || 0, items.length - 1);
    if (!enabled(cur)) cur = items.findIndex((_, i) => enabled(i));
    const paint = () => {
      lis.forEach((li, i) => li.classList.toggle('sel', i === cur));
      if (opt.onHighlight) opt.onHighlight(items[cur], cur);
    };
    const step = (d) => {
      for (let n = 0; n < items.length; n++) { cur = (cur + d + items.length) % items.length; if (enabled(cur)) break; }
    };
    paint();
    let result;
    for (;;) {
      const ev = await Input.next();
      if (ev.t === 'hover') { if (enabled(ev.i) && ev.i !== cur) { cur = ev.i; paint(); } continue; }
      if (ev.t === 'pick') { if (enabled(ev.i)) { result = items[ev.i].value; break; } continue; }
      if (ev.t !== 'key') continue;
      if (ev.k === 'up') { step(-1); paint(); }
      else if (ev.k === 'down') { step(1); paint(); }
      else if (ev.k === 'ok') { result = items[cur].value; break; }
      else if (ev.k === 'back' && opt.cancel) { result = null; break; }
      else if (opt.onKey && opt.onKey(ev.k, items[cur], cur)) { /* handled by caller */ }
    }
    ul.remove();
    return result;
  };

  // ---- full-screen text pages ---------------------------------------------
  UI.page = async (paras, opt = {}) => {
    const s = UI.reset('page');
    const box = el('div', 'page' + (opt.cls ? ' ' + opt.cls : ''));
    (Array.isArray(paras) ? paras : [paras]).forEach((p) => box.append(el('p', '', p)));
    if (opt.art) box.append(Object.assign(el('pre', 'art'), { textContent: opt.art.join('\n') }));
    if (opt.after) { const extra = Array.isArray(opt.after) ? opt.after : [opt.after]; extra.forEach((p) => box.append(el('p', 'after', p))); }
    s.append(box);
    if (opt.wait !== false) { box.append(el('div', 'more', '▸ press any key')); await UI.anyKey(); }
    return box;
  };

  // ---- exploration view ---------------------------------------------------
  const X = UI.x = { canvas: null, side: null, msg: null, menu: null, prompt: null, loc: null };

  UI.exploreBegin = (title) => {
    const s = UI.reset('explore');
    const view = el('div', 'view');
    X.canvas = el('canvas'); X.canvas.width = Gfx.CW * Gfx.COLS; X.canvas.height = Gfx.CH * Gfx.ROWS;
    view.append(X.canvas);
    const side = el('aside', 'side');
    X.loc = el('div', 'loc', title);
    X.msg = el('div', 'msg');
    X.menu = el('div', 'msgmenu');
    X.prompt = el('button', 'prompt');
    X.prompt.type = 'button';
    X.prompt.dataset.key = 'ok';
    side.append(X.loc, X.msg, X.menu, X.prompt);
    s.append(view, side);
    UI.setTitle(UI.brand || 'Dungeon Delver', title);
  };
  UI.drawMap = (name, rows, avatar, near) => Gfx.drawMap(X.canvas, name, rows, avatar, near);
  UI.setPrompt = (text) => { X.prompt.textContent = text ? '[Enter] ' + text : ''; X.prompt.classList.toggle('on', !!text); };

  const para = (text) => text.split('\n').map((t) => el('p', '', t));
  UI.msgShow = (text) => { X.msg.replaceChildren(...para(text)); };
  UI.msgClear = () => { if (X.msg) { X.msg.replaceChildren(); X.menu.replaceChildren(); } };
  // show text, wait for a key, clear (the original's BLOCK_PRINT + stub_menu + clear)
  UI.say = async (text) => {
    UI.msgShow(text);
    X.menu.replaceChildren(el('div', 'more', '▸'));
    await UI.anyKey();
    UI.msgClear();
  };
  // show text with a choice menu; resolves with the chosen value
  UI.ask = async (text, items) => {
    UI.msgShow(text);
    X.menu.replaceChildren();
    const v = await UI.menu(items, { host: X.menu });
    UI.msgClear();
    return v;
  };
  // ability check shown in the message panel; resolves true on success
  UI.skillCheck = async (ch, ability, dc) => {
    const r = R.abilityCheck(ch, ability);
    const ok = r.total >= dc;
    UI.msgShow(`${R.ABILITY_NAMES[ability]} check (DC ${dc})\n` +
      `${ch.name} rolls ${r.roll} ${R.fmtMod(r.mod)} = ${r.total}\n${ok ? 'Success!' : 'Failed.'}`);
    X.msg.lastChild.classList.add(ok ? 'good' : 'bad');
    X.menu.replaceChildren(el('div', 'more', '▸'));
    await UI.anyKey();
    UI.msgClear();
    return ok;
  };

  // ---- character sheet ----------------------------------------------------
  UI.statBlock = (ch, hp) => {
    const box = el('div', 'sheet');
    box.append(el('h2', '', ch.name));
    box.append(el('div', 'sub', `Level ${ch.level} ${R.raceName(ch.race) === 'Monster' ? '' : R.raceName(ch.race) + ' '}${R.className(ch)}`.replace('  ', ' ')));
    const grid = el('div', 'abil');
    R.ABILITIES.forEach((a) => {
      const c = el('div', 'ab');
      c.append(el('b', '', R.ABILITY_SHORT[a]), el('span', '', String(ch.abil[a])), el('i', '', R.fmtMod(R.mod(ch.abil[a]))));
      grid.append(c);
    });
    box.append(grid);
    const max = R.maxHp(ch);
    const line = el('div', 'vitals');
    line.append(el('span', '', `AC ${R.armorClass(ch)}`), el('span', '', `HP ${hp == null ? max : hp}/${max}`));
    box.append(line);
    if (R.gearOf(ch)) box.append(el('div', 'gear', R.gearOf(ch)));
    return box;
  };
  UI.sheet = async (ch) => {
    const s = UI.reset('page');
    const wrap = el('div', 'page');
    wrap.append(UI.statBlock(ch), el('div', 'more', '▸ back'));
    s.append(wrap);
    for (;;) { const ev = await Input.next(); if (ev.t === 'tap' || ev.t === 'key') break; }
  };

  root.UI = UI;
})(window);
