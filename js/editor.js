// Mol (web) — DDE Level Editor. A browser port of tools/editor from the Dungeon Delver Engine.
// Edits the original dde_project.json format directly (see js/project.js), with a live preview that uses the game's renderer.
(function () {
  'use strict';
  const P = Project;
  const $ = (s, el = document) => el.querySelector(s);
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'text') e.textContent = v;
      else if (v === true) e.setAttribute(k, '');
      else e.setAttribute(k, v);
    }
    kids.flat().forEach((c) => c != null && e.append(c.nodeType ? c : document.createTextNode(c)));
    return e;
  }
  const cps = (s) => [...s];

  // ---------------------------------------------------------------- state --
  let proj, logic, cur = 0, sel = -1, tool = 'select', brush = '█', theme = 'auto';
  let undo = [], redo = [], dirty = false, fileName = 'dde_project.json';
  let advId = 'bg3';                   // which adventure is open
  const opt = { walk: false, things: true, grid: true };
  let lgTarget = null;                 // what the Logic tab is editing
  let hoverCell = null, stroke = null;   // stroke: {type:'paint'|'drag'}

  const screens = () => proj.screens;
  const scr = () => proj.screens[cur];
  const isMap = () => scr() && !scr().is_custom;

  // ------------------------------------------------------------- history ---
  const snap = () => JSON.stringify({ p: proj, l: logic });
  function pushUndo() { undo.push(snap()); if (undo.length > 150) undo.shift(); redo = []; }
  // Run a mutation as one undoable step. `rebuildForm:false` keeps input focus (field edits).
  function edit(fn, o = {}) {
    pushUndo(); fn(); dirty = true; renderAll(o);
  }
  const issuesAll = () => [
    ...P.validate(proj).map((i) => ({ level: i.level, where: i.screen, screen: i.screen, msg: i.msg })),
    ...P.validateLogic(proj, logic).map((i) => ({ level: i.level, where: i.where, screen: (i.where.split(' \u203a ')[0]), msg: i.msg, logic: true })),
  ];
  function restore(from, to) {
    if (!from.length) return;
    to.push(snap()); ({ p: proj, l: logic } = JSON.parse(from.pop()));
    cur = Math.min(cur, screens().length - 1); sel = -1; dirty = true; renderAll();
  }
  const doUndo = () => restore(undo, redo), doRedo = () => restore(redo, undo);

  // -------------------------------------------------------------- status ---
  let statusTimer;
  function say(msg, kind = '') {
    const s = $('#status'); s.textContent = msg; s.className = kind;
    clearTimeout(statusTimer); statusTimer = setTimeout(() => { s.textContent = ''; s.className = ''; }, 6000);
  }

  // ------------------------------------------------------------- loading ---
  function load(p, name, msg, l) {
    proj = p; logic = l || P.originalLogic(); lgTarget = null; cur = Math.max(0, proj.screens.findIndex((s) => !s.is_custom)); sel = -1; undo = []; redo = []; dirty = false;
    if (name) fileName = name;
    const adv = Adventures.get(advId);
    $('#proj-name').textContent = `${adv.name} · ${fileName}`;
    $('#b-orig').textContent = adv.user ? 'Revert to saved' : 'Load original';
    $('#b-discard').textContent = adv.user ? 'Delete adventure' : 'Discard saved';
    $('#b-tut').hidden = advId === 'tutorial';
    fillAdvSelect();
    try { localStorage.setItem('dd.editorLast', advId); } catch (x) { /* storage blocked */ }
    renderAll(); if (msg) say(msg, 'ok');
  }
  async function openFile(file) {
    try {
      const text = await file.text();
      let bundle = null; try { const j = JSON.parse(text); if (j && j.format === 'dungeon-delver-adventure') bundle = j; } catch (x) { /* not json: parse below reports it */ }
      if (bundle) {                        // a whole exported adventure becomes one of your own
        if (!Array.isArray((bundle.project || {}).screens)) throw new Error('adventure file has no maps');
        if (dirty && !confirm('Unsaved changes will be lost. Import anyway?')) return;
        const nm = (bundle.name || file.name.replace(/\..*$/, '') || 'Imported adventure').trim();
        let id = P.slug(nm); const taken = new Set(Adventures.map((a) => a.id)); let n = 2; const base = id;
        while (taken.has(id)) id = `${base}_${n++}`;
        const lg = P.parseLogic(JSON.stringify({ ...P.emptyLogic(), ...(bundle.logic || {}), format: 'mol-logic' }));
        const pj = { ...P.original(), ...bundle.project, name: id };
        P.saveCustom(pj, lg, id); P.saveUserAdventure({ id, name: nm, blurb: bundle.blurb || 'Imported adventure' });
        dirty = false; openAdventure(id, `Imported “${nm}”`); return;
      }
      if (P.isLogicText(text)) {           // a mol-logic file replaces just the story logic
        pushUndo(); logic = P.parseLogic(text); dirty = true; lgTarget = null; renderAll(); say(`Opened story logic ${file.name}`, 'ok');
      } else load(P.parse(text), file.name, `Opened ${file.name}`, logic);
    } catch (e) { say('Could not open: ' + e.message, 'err'); }
  }

  // ------------------------------------------------------------ rendering --
  const cv = $('#cv');
  cv.width = Gfx.CW * Gfx.COLS; cv.height = Gfx.CH * Gfx.ROWS;
  const themeKey = () => (theme !== 'auto' ? theme : Gfx.THEMES[scr() && scr().name] ? scr().name : 'crash_site');

  function renderCanvas() {
    const c = cv.getContext('2d'), W = Gfx.CW, H = Gfx.CH;
    if (!isMap()) {
      c.fillStyle = '#10131b'; c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = '#8b93a7'; c.font = '22px ui-monospace, Menlo, monospace'; c.textAlign = 'center';
      c.fillText(scr() ? `"${scr().name}" is a custom screen: code only, no map to edit` : 'no screen', cv.width / 2, cv.height / 2);
      return;
    }
    const s = scr();
    Gfx.drawMap(cv, themeKey(), s.background.map((r) => cps(r).slice(0, 20).join('').padEnd(20, ' ')), null, null);
    if (opt.walk) {
      c.fillStyle = 'rgba(80,220,140,.16)';
      s.background.forEach((r, y) => cps(r).forEach((ch, x) => { if (ch === ' ') c.fillRect(x * W, y * H, W, H); }));
    }
    if (opt.grid) {
      c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1; c.beginPath();
      for (let x = 1; x < 20; x++) { c.moveTo(x * W + .5, 0); c.lineTo(x * W + .5, 8 * H); }
      for (let y = 1; y < 8; y++) { c.moveTo(0, y * H + .5); c.lineTo(20 * W, y * H + .5); }
      c.stroke();
    }
    if (opt.things) {
      s.interactables.forEach((t, i) => {
        const x = (t.location.col - 1) * W, y = (t.location.row - 1) * H, trig = t.flags === 'iflags_door', on = i === sel;
        const col = trig ? '#ffb35c' : '#5cd6ff';
        c.strokeStyle = on ? '#fff' : col; c.lineWidth = on ? 3 : 2; c.setLineDash(trig ? [] : [5, 3]);
        c.strokeRect(x + 2, y + 2, W - 4, H - 4); c.setLineDash([]);
        c.fillStyle = on ? '#fff' : col; c.fillRect(x + 2, y + 2, 16, 15);
        c.fillStyle = '#000'; c.font = 'bold 12px ui-monospace, Menlo, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(String(i + 1), x + 10, y + 10);
      });
    }
    const sl = s.start_location;      // start marker
    c.strokeStyle = '#6fe3a0'; c.lineWidth = 3; c.strokeRect((sl.col - 1) * W + 4, (sl.row - 1) * H + 4, W - 8, H - 8);
    c.fillStyle = '#6fe3a0'; c.font = 'bold 14px ui-monospace, Menlo, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('S', (sl.col - 0.5) * W, (sl.row - 0.5) * H);
    if (hoverCell) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.strokeRect((hoverCell[0] - 1) * W + 1, (hoverCell[1] - 1) * H + 1, W - 2, H - 2); }
  }

  function renderTools() {
    const defs = [['select', 'Select (V)'], ['paint', 'Paint (P)'], ['fill', 'Fill (F)'], ['start', 'Start (S)'], ['place', 'Interactables (T)']];
    const t = $('#tools'); t.replaceChildren(...defs.map(([k, l]) => h('button', { class: tool === k ? 'on' : '', onclick: () => { tool = k; renderTools(); } }, l)));
  }

  let lastThemeKey = null;
  function renderPalette() {
    const key = themeKey(), box = $('#palette'); lastThemeKey = key;
    box.replaceChildren(...P.TILES.map((ch) => {
      const c = h('canvas', { width: Gfx.CW, height: Gfx.CH });
      const x = c.getContext('2d'); x.fillStyle = Gfx.THEMES[key].floor; x.fillRect(0, 0, Gfx.CW, Gfx.CH);
      if (ch === ' ') { x.fillStyle = 'rgba(255,255,255,.35)'; x.font = '14px ui-monospace, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('blank', Gfx.CW / 2, Gfx.CH / 2); }
      else Gfx.glyph(x, ch, 0, 0, Gfx.THEMES[key]);
      return h('button', { class: ch === brush ? 'sel' : '', title: `${ch === ' ' ? 'blank' : ch}  U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`, onclick: () => setBrush(ch) }, c);
    }));
    $('#brush').value = brush === ' ' ? '' : brush;
    $('#brush-note').textContent = brush === ' ' ? '(blank / walkable)' : '';
  }
  function setBrush(ch) { brush = ch; $$palSel(); $('#brush').value = ch === ' ' ? '' : ch; $('#brush-note').textContent = ch === ' ' ? '(blank / walkable)' : ''; }
  function $$palSel() { [...$('#palette').children].forEach((b, i) => b.classList.toggle('sel', P.TILES[i] === brush)); }

  function renderScreenList() {
    const issues = issuesAll();
    const ul = $('#screen-list');
    ul.replaceChildren(...screens().map((s, i) => {
      const own = issues.filter((x) => x.screen === s.name);
      const err = own.some((x) => x.level === 'error'), warn = own.length > 0;
      return h('li', { class: i === cur ? 'sel' : '', onclick: () => { cur = i; sel = -1; renderAll(); } },
        h('span', {}, s.name), h('span', { class: 'tag' }, s.is_custom ? 'custom' : '', err ? h('span', { class: 'bad' }, ' ●') : warn ? h('span', { class: 'warn' }, ' ●') : ''));
    }));
  }

  // --------------------------------------------------------- props panel ---
  const intField = (label, get, set, min, max) => {
    const i = h('input', { type: 'number', min, max, value: get() });
    i.addEventListener('change', () => { const v = Math.max(min, Math.min(max, parseInt(i.value, 10) || min)); edit(() => set(v), { form: false }); i.value = get(); });
    return h('div', { class: 'field' }, h('label', {}, label), i);
  };
  const textField = (label, get, set, o = {}) => {
    const i = h('input', { type: 'text', value: get(), maxlength: o.max, list: o.list, spellcheck: 'false' });
    i.addEventListener('change', () => { const v = o.clean ? o.clean(i.value) : i.value; if (v === get()) { i.value = v; return; } edit(() => set(v), { form: o.form !== false ? false : true }); i.value = get(); });
    return h('div', { class: 'field' }, h('label', {}, label), i, o.hint ? h('div', { class: 'hint' }, o.hint) : null);
  };
  const selectField = (label, opts, get, set, rebuild = false) => {
    const s = h('select', {}, opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return h('option', { value: v, selected: v === get() }, l); }));
    s.addEventListener('change', () => edit(() => set(s.value), { form: rebuild }));
    return h('div', { class: 'field' }, h('label', {}, label), s);
  };
  const checkField = (label, get, set, rebuild = false) => {
    const c = h('input', { type: 'checkbox', checked: get() });
    c.addEventListener('change', () => edit(() => set(c.checked), { form: rebuild }));
    return h('div', { class: 'field' }, h('label', {}, label), h('div', {}, c));
  };
  const pairField = (label, a, b) => {
    const mk = (spec) => { const i = h('input', { type: 'number', min: spec.min, max: spec.max, value: spec.get() });
      i.addEventListener('change', () => { const v = Math.max(spec.min, Math.min(spec.max, parseInt(i.value, 10) || spec.min)); edit(() => spec.set(v), { form: false }); i.value = spec.get(); }); return i; };
    return h('div', { class: 'field' }, h('label', {}, label), h('div', { class: 'pair' }, mk(a), mk(b)));
  };

  // referencing screens by name in other screens' exits (ec_door ids are "screen_id_<name>")
  function renameScreen(s, name) {
    const old = s.name;
    proj.screens.forEach((o) => (o.interactables || []).forEach((t) => {
      if (t.action && t.action.type === 'exit' && t.action.exit_code === 'ec_door' && t.action.exit_id === 'screen_id_' + old) t.action.exit_id = 'screen_id_' + name;
    }));
    s.name = name;
  }

  function renderProps() {
    const box = $('#props'); box.replaceChildren();
    const s = scr(); if (!s) return;
    const sc = h('div', { class: 'card2' }, h('h3', {}, 'Screen'));
    sc.append(textField('Name', () => s.name, (v) => renameScreen(s, v),
      { clean: (v) => v.trim(), hint: 'lowercase a-z, 0-9, _ (exits to this screen are updated)', form: true }));
    if (s.is_custom) {
      sc.append(h('p', { class: 'note' }, 'Custom screen: its behaviour lives in code (cutscenes, menus). Nothing to edit here.'));
      box.append(sc); box.append(issuesCard()); return;
    }
    sc.append(textField('Title', () => s.title, (v) => { s.title = cps(v).slice(0, P.TITLE_MAX).join(''); }, { hint: `${cps(s.title).length}/${P.TITLE_MAX} characters` }));
    sc.append(checkField('init hook', () => !!s.init, (v) => { s.init = v; }));
    sc.append(pairField('Start col,row',
      { min: 1, max: 20, get: () => s.start_location.col, set: (v) => { s.start_location.col = v; } },
      { min: 1, max: 8, get: () => s.start_location.row, set: (v) => { s.start_location.row = v; } }));
    box.append(sc);

    // interactables
    const ic = h('div', { class: 'card2' }, h('h3', {}, `Interactables (${s.interactables.length}/${P.MAX_THINGS})`));
    const ul = h('ul', { id: 'things' }, s.interactables.map((t, i) =>
      h('li', { class: i === sel ? 'sel' : '', onclick: () => { sel = i; followSelection(); renderAll(); } },
        h('span', { class: 'n' }, String(i + 1)), h('span', {}, t.label), h('span', { class: 'loc' }, `${t.location.col},${t.location.row}`))));
    ic.append(ul);
    ic.append(h('div', { class: 'btnrow' },
      h('button', { disabled: s.interactables.length >= P.MAX_THINGS, onclick: addThing }, 'Add'),
      h('button', { disabled: sel < 0, onclick: dupThing }, 'Duplicate'),
      h('button', { disabled: sel < 0, onclick: delThing }, 'Delete'),
      h('button', { disabled: sel < 1, onclick: () => moveThing(-1) }, '▲'),
      h('button', { disabled: sel < 0 || sel >= s.interactables.length - 1, onclick: () => moveThing(1) }, '▼')));
    box.append(ic);

    const t = s.interactables[sel];
    if (t) box.append(thingForm(s, t));
    box.append(issuesCard());
  }

  function thingForm(s, t) {
    const f = h('div', { class: 'card2' }, h('h3', {}, `Interactable ${sel + 1}`));
    f.append(textField('Label', () => t.label, (v) => { t.label = v.toLowerCase().replace(/[^a-z0-9_]/g, '_'); }, { clean: (v) => v.trim(), hint: t.action ? '' : `no action: the game script must provide on_${t.label}`, form: true }));
    f.append(selectField('Type', P.THING_TYPES, () => t.type, (v) => { t.type = v; }));
    f.append(selectField('Flags', [['iflags_normal', 'normal (press Enter nearby)'], ['iflags_door', 'trigger (fires when stepped on)']], () => t.flags, (v) => { t.flags = v; }));
    f.append(pairField('Location col,row',
      { min: 1, max: 20, get: () => t.location.col, set: (v) => { t.location.col = v; } },
      { min: 1, max: 8, get: () => t.location.row, set: (v) => { t.location.row = v; } }));
    f.append(textField('Prompt label', () => t.prompt_label || '', (v) => { if (v) t.prompt_label = v; else delete t.prompt_label; },
      { list: 'dl-strings', hint: t.prompt_label ? `shows: "${P.promptText(t.prompt_label)}"` : 'shown while standing next to it', clean: (v) => v.trim() }));

    const a = t.action;
    const kind = !a ? 'custom' : a.type;
    f.append(selectField('Action', [['custom', 'custom (handled in game code)'], ['exit', 'exit (go somewhere)'], ['call', 'call (run a routine)']], () => kind, (v) => {
      if (v === 'custom') delete t.action;
      else if (v === 'exit') t.action = { type: 'exit', exit_code: 'ec_door', exit_id: '' };
      else t.action = { type: 'call', call_label: '' };
    }, true));
    if (a && a.type === 'exit') {
      f.append(selectField('Exit code', [['ec_door', 'ec_door (change screen)'], ['ec_encounter', 'ec_encounter (start battle)']], () => a.exit_code, (v) => { a.exit_code = v; }, true));
      f.append(textField('Exit id', () => a.exit_id, (v) => { a.exit_id = v; }, { list: a.exit_code === 'ec_door' ? 'dl-screens' : 'dl-encounters', clean: (v) => v.trim(),
        hint: a.exit_code === 'ec_door' ? 'e.g. screen_id_crash_site' : 'e.g. encounter_id_nautiloid_zhalk' }));
      f.append(checkField('hook_before', () => !!a.hook_before, (v) => { if (v) a.hook_before = true; else delete a.hook_before; }));
      f.append(checkField('Store location', () => !!a.store_location, (v) => { if (v) a.store_location = { col: t.location.col, row: t.location.row }; else delete a.store_location; }, true));
      if (a.store_location) f.append(pairField('Return col,row',
        { min: 1, max: 20, get: () => a.store_location.col, set: (v) => { a.store_location.col = v; } },
        { min: 1, max: 8, get: () => a.store_location.row, set: (v) => { a.store_location.row = v; } }));
      if (a.store_location) f.append(h('div', { class: 'field' }, h('span'), h('div', { class: 'hint' }, 'where you stand when you come back to this screen')));
    }
    if (a && a.type === 'call') f.append(textField('Call label', () => a.call_label, (v) => { a.call_label = v; }, { clean: (v) => v.trim() }));
    return f;
  }

  function issuesCard() {
    const list = issuesAll(), cs = scr() && scr().name;
    const mine = list.filter((i) => i.screen === cs), other = list.filter((i) => i.screen !== cs);
    const li = (i, withName) => h('li', { class: i.level }, i.logic ? h('span', { class: 'where' }, `${i.where}: `) : (withName ? `${i.screen}: ` : ''), i.msg);
    const card = h('div', { class: 'card2' }, h('h3', {}, `Checks (${list.filter((i) => i.level === 'error').length} errors, ${list.filter((i) => i.level === 'warn').length} warnings)`));
    const ul = h('ul', { id: 'issues' });
    if (!list.length) ul.append(h('li', { class: 'ok' }, 'No problems found'));
    mine.forEach((i) => ul.append(li(i)));
    other.forEach((i) => ul.append(li(i, true)));
    card.append(ul); card.id = 'issues-card';
    return card;
  }
  function refreshIssues() { const old = $('#issues-card'); if (old) old.replaceWith(issuesCard()); }

  function renderAll(o = {}) {
    renderScreenList(); renderCanvas();
    if (o.form !== false) renderProps(); else { refreshIssues(); renderThingList(); }
    $('#b-undo').disabled = !undo.length; $('#b-redo').disabled = !redo.length;
    $('#b-play').disabled = !isMap();
    $('#s-dup').disabled = !isMap(); $('#s-del').disabled = screens().length <= 1;
    document.title = (dirty ? '● ' : '') + 'Level Editor — Dungeon Delver';
    $$palSel();
    syncLogicLists(); if (o.logic !== false) renderLogic(); else { const t = $('#lg-body'); }
    $('#dl-screens').replaceChildren(...screens().map((x) => h('option', { value: 'screen_id_' + x.name })));
    if (themeKey() !== lastThemeKey) renderPalette();
  }
  function renderThingList() {   // update the list labels without rebuilding the form (keeps input focus)
    const s = scr(), ul = $('#things'); if (!ul || !isMap()) return;
    [...ul.children].forEach((li, i) => { const t = s.interactables[i]; if (!t) return; li.children[1].textContent = t.label; li.children[2].textContent = `${t.location.col},${t.location.row}`; });
    const hdr = ul.parentElement.querySelector('h3'); if (hdr) hdr.textContent = `Interactables (${s.interactables.length}/${P.MAX_THINGS})`;
  }

  // --------------------------------------------------- interactable ops -----
  function uniqueLabel(base) { const used = new Set(scr().interactables.map((t) => t.label)); let n = 1, l; do { l = `${base}_${n++}`; } while (used.has(l)); return l; }
  function addThing(at) {
    const s = scr(); if (s.interactables.length >= P.MAX_THINGS) return say(`Max ${P.MAX_THINGS} interactables per screen`, 'err');
    edit(() => { const t = P.blankThing(uniqueLabel('thing')); if (at && at.col) t.location = { col: at.col, row: at.row }; s.interactables.push(t); sel = s.interactables.length - 1; });
  }
  function dupThing() {
    const s = scr(); if (sel < 0 || s.interactables.length >= P.MAX_THINGS) return;
    edit(() => { const t = JSON.parse(JSON.stringify(s.interactables[sel])); t.label = uniqueLabel(t.label.replace(/_\d+$/, '')); s.interactables.splice(sel + 1, 0, t); sel++; });
  }
  function delThing() { if (sel < 0) return; edit(() => { scr().interactables.splice(sel, 1); sel = Math.min(sel, scr().interactables.length - 1); }); }
  function moveThing(d) { const a = scr().interactables; if (sel < 0 || sel + d < 0 || sel + d >= a.length) return; edit(() => { [a[sel], a[sel + d]] = [a[sel + d], a[sel]]; sel += d; }); }

  // ---------------------------------------------------------- map mouse ----
  function cellAt(ev) {
    const r = cv.getBoundingClientRect();
    const col = Math.floor((ev.clientX - r.left) / r.width * 20) + 1, row = Math.floor((ev.clientY - r.top) / r.height * 8) + 1;
    return col >= 1 && col <= 20 && row >= 1 && row <= 8 ? [col, row] : null;
  }
  const charAt = (c, r) => cps(scr().background[r - 1])[c - 1];
  function setChar(c, r, ch) {
    const a = cps(scr().background[r - 1]); if (a[c - 1] === ch) return false;
    a[c - 1] = ch; scr().background[r - 1] = a.join(''); return true;
  }
  function flood(c, r, ch) {
    const from = charAt(c, r); if (from === ch) return;
    const q = [[c, r]]; const seen = new Set();
    while (q.length) { const [x, y] = q.pop(); const k = x + ',' + y; if (seen.has(k) || x < 1 || x > 20 || y < 1 || y > 8 || charAt(x, y) !== from) continue; seen.add(k); setChar(x, y, ch); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  }
  const thingsAt = (c, r) => scr().interactables.map((t, i) => [t, i]).filter(([t]) => t.location.col === c && t.location.row === r).map(([, i]) => i);

  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (ev) => {
    if (!isMap()) return;
    const cell = cellAt(ev); if (!cell) return;
    const [c, r] = cell;
    if (ev.button === 2 || ev.altKey) { const ch = charAt(c, r); if (ch) { setBrush(ch); tool = tool === 'place' || tool === 'start' ? 'paint' : tool; renderTools(); } return; }
    cv.setPointerCapture(ev.pointerId);
    if (tool === 'paint') { pushUndo(); stroke = { type: 'paint' }; if (setChar(c, r, brush)) dirty = true; renderAll({ form: false }); }
    else if (tool === 'fill') { edit(() => flood(c, r, brush), { form: false }); }
    else if (tool === 'start') { edit(() => { scr().start_location = { col: c, row: r }; }); }
    else if (tool === 'select' || tool === 'place') {
      const here = thingsAt(c, r);
      if (here.length) {   // click again on a stack to cycle through it
        const at = here.indexOf(sel); sel = here[(at + 1) % here.length];
        pushUndo(); stroke = { type: 'drag', moved: false }; followSelection(); renderAll();
      } else if (tool === 'select') { if (sel >= 0) { sel = -1; renderAll(); } }   // empty cell: just deselect, change nothing
      else { if (scr().interactables.length >= P.MAX_THINGS) return say(`Max ${P.MAX_THINGS} interactables per screen`, 'err'); addThing({ col: c, row: r }); }
    }
  });
  cv.addEventListener('pointermove', (ev) => {
    const cell = isMap() ? cellAt(ev) : null;
    const changed = (cell || []).join() !== (hoverCell || []).join(); hoverCell = cell;
    if (cell) {
      const [c, r] = cell, ch = charAt(c, r), ts = thingsAt(c, r).map((i) => `#${i + 1} ${scr().interactables[i].label}`);
      $('#hover').textContent = `col ${c}, row ${r}  ·  tile "${ch === ' ' ? 'blank' : ch}"` + (ts.length ? `  ·  ${ts.join(', ')}` : '');
    }
    if (stroke && cell) {
      if (stroke.type === 'paint') { if (setChar(cell[0], cell[1], brush)) { dirty = true; renderCanvas(); } }
      else if (stroke.type === 'drag' && sel >= 0) {
        const t = scr().interactables[sel];
        if (t.location.col !== cell[0] || t.location.row !== cell[1]) { t.location.col = cell[0]; t.location.row = cell[1]; stroke.moved = true; dirty = true; renderCanvas(); renderThingList(); }
      }
    } else if (changed) renderCanvas();
  });
  const endStroke = () => { if (stroke) { const was = stroke; stroke = null; renderAll(was.type === 'drag' && was.moved ? {} : { form: false }); } };
  cv.addEventListener('pointerup', endStroke); cv.addEventListener('pointercancel', endStroke);
  cv.addEventListener('pointerleave', () => { hoverCell = null; if (!stroke) renderCanvas(); });

  // ---------------------------------------------------------- screen ops ---
  function newScreen() {
    const name = (prompt('New screen name (lowercase letters, numbers and underscores only):') || '').trim();
    if (!name) return;
    if (!P.LABEL_RE.test(name)) return say('Names may only contain a-z, 0-9 and _', 'err');
    if (screens().some((s) => s.name === name)) return say(`"${name}" already exists`, 'err');
    edit(() => { screens().push(P.blankScreen(name)); cur = screens().length - 1; sel = -1; });
  }
  function dupScreen() {
    if (!isMap()) return;
    let name = scr().name + '_copy', n = 2; while (screens().some((s) => s.name === name)) name = `${scr().name}_copy${n++}`;
    edit(() => { const c = JSON.parse(JSON.stringify(scr())); c.name = name; screens().splice(cur + 1, 0, c); cur++; sel = -1; });
  }
  function delScreen() {
    if (screens().length <= 1) return;
    const refs = screens().filter((s) => (s.interactables || []).some((t) => t.action && t.action.exit_id === 'screen_id_' + scr().name)).map((s) => s.name);
    if (!confirm(`Delete screen "${scr().name}"?` + (refs.length ? `\n\nStill referenced by exits in: ${refs.join(', ')}` : ''))) return;
    edit(() => { screens().splice(cur, 1); cur = Math.min(cur, screens().length - 1); sel = -1; });
  }

  // ------------------------------------------------------------ file ops ---
  function download() {
    const errs = P.validate(proj).filter((i) => i.level === 'error');
    if (errs.length && !confirm(`${errs.length} error(s) found; the DDE build tools will reject this file.\n\nSave anyway?`)) return;
    const url = URL.createObjectURL(new Blob([P.serialize(proj)], { type: 'application/json' }));
    const a = h('a', { href: url, download: fileName }); document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    dirty = false; renderAll({ form: false }); say(`Saved ${fileName}`, 'ok');
  }
  function downloadLogic() {
    const url = URL.createObjectURL(new Blob([P.serializeLogic(logic)], { type: 'application/json' }));
    const a = h('a', { href: url, download: advId === 'bg3' ? 'mol_logic.json' : `${advId}_logic.json` }); document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    say('Saved the logic file', 'ok');
  }
  function exportAdventure() {
    const errs = issuesAll().filter((i) => i.level === 'error');
    if (errs.length && !confirm(`${errs.length} error(s) found. Export anyway?`)) return;
    const adv = Adventures.get(advId);
    const bundle = { format: 'dungeon-delver-adventure', version: 1, name: adv.name, blurb: adv.blurb || '', project: JSON.parse(P.serialize(proj)), logic };
    const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' }));
    const a = h('a', { href: url, download: `${advId}.dungeondelver.json` }); document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    say(`Exported ${advId}.dungeondelver.json (maps + logic in one file)`, 'ok');
  }
  function saveBrowser(quiet) {
    const errs = issuesAll().filter((i) => i.level === 'error');
    if (errs.length) { say(`Fix ${errs.length} error(s) first, or the game can't load it`, 'err'); return false; }
    try {
      P.saveCustom(proj, logic, advId);
      const adv = Adventures.get(advId);
      if (adv.user) P.saveUserAdventure({ id: advId, name: adv.name, blurb: adv.blurb });
      else P.setUseCustom(true, advId);
      fillAdvSelect();
    } catch (e) { say('Could not save to browser storage: ' + e.message, 'err'); return false; }
    dirty = false; renderAll({ form: false }); if (!quiet) say('Saved in this browser. The game will use this version of “' + Adventures.get(advId).name + '” (the title screen can switch back to the original).', 'ok'); return true;
  }
  function play() {
    if (!isMap() || !saveBrowser(true)) return;
    window.open('index.html?play=' + encodeURIComponent(scr().name) + '&adv=' + encodeURIComponent(advId), '_blank');
    say(`Opened "${scr().name}" in the game`, 'ok');
  }

  // ----------------------------------------------------------------- logic tab ---
  let tab = 'tiles';
  function setTab(t) {
    tab = t;
    $('#tab-tiles').hidden = t !== 'tiles'; $('#tab-logic').hidden = t !== 'logic';
    $('#tab-b-tiles').classList.toggle('on', t === 'tiles'); $('#tab-b-logic').classList.toggle('on', t === 'logic');
    if (t === 'logic') renderLogic();
  }
  // selecting an interactable in the map/list points the Logic tab at its script (when it has no exit/call action)
  function followSelection() {
    const s = scr(), t = s && !s.is_custom && s.interactables[sel];
    if (t && !t.action) lgTarget = { kind: 'thing', screen: s.name, id: t.label };
  }
  const sameTarget = (a, b) => a && b && LogicEditor.keyOf(a) === LogicEditor.keyOf(b);

  function syncLogicLists() {
    const dl = (id, vals) => { const d = $('#' + id); if (d) d.replaceChildren(...vals.map((v) => h('option', { value: v }))); };
    dl('dl-flags', logic.flags);
    dl('dl-rooms', [...screens().filter((x) => !x.is_custom).map((x) => x.name), ...Object.keys(logic.scenes)]);
  }

  function renderLogic() {
    if (tab !== 'logic') return;
    const sel_ = $('#lg-target'), body = $('#lg-body');
    const groups = LogicEditor.targetOptions(scr() && scr().name);
    // keep a valid target: follow the screen if the old one belonged to another screen
    const flat = groups.flatMap(([, items]) => items.map(([t]) => t));
    if (lgTarget && lgTarget.kind !== 'flags' && !flat.some((t) => sameTarget(t, lgTarget))) lgTarget = null;
    if (!lgTarget) lgTarget = flat[0] || null;
    sel_.replaceChildren(...groups.filter(([, items]) => items.length).map(([label, items]) => h('optgroup', { label },
      items.map(([t, name]) => {
        const has = t.kind === 'encounter' ? true : (LogicEditor.targetList(t) || []).length > 0;
        return h('option', { value: LogicEditor.keyOf(t), selected: sameTarget(t, lgTarget) }, (has ? '● ' : '○ ') + name);
      }))));
    const find = (key) => flat.find((t) => LogicEditor.keyOf(t) === key);
    sel_.onchange = () => { lgTarget = find(sel_.value); renderLogic(); };
    $('#lg-del').disabled = !lgTarget || lgTarget.kind === 'flags';
    body.replaceChildren();
    if (lgTarget && lgTarget.kind === 'flags') body.append(LogicEditor.flagsPanel());
    else LogicEditor.renderTarget(body, lgTarget);
  }
  function addNamed(kind) {
    const store = { routine: logic.routines, encounter: logic.encounters, scene: logic.scenes }[kind];
    const name = LogicEditor.newName(kind, store); if (!name) return;
    edit(() => {
      if (kind === 'encounter') store[name] = { enemies: [{ kind: 'goblin' }], win: [] }; else store[name] = [];
      lgTarget = { kind, id: name };
    });
  }
  function deleteTarget() {
    const t = lgTarget; if (!t) return;
    const refs = []; // who references this?
    P.eachScript(logic, (script, where) => P.walkStmts(script, (st) => {
      if ((t.kind === 'routine' && st.do === 'call' && st.routine === t.id) || (t.kind === 'encounter' && st.do === 'fight' && st.encounter === t.id) || (t.kind === 'scene' && st.do === 'go' && st.room === t.id)) refs.push(where);
    }));
    const msg = ['routine', 'encounter', 'scene'].includes(t.kind) ? `Delete ${t.kind} "${t.id}"?` : 'Clear this script?';
    if (!confirm(msg + (refs.length ? `\n\nStill used by: ${[...new Set(refs)].join(', ')}` : ''))) return;
    edit(() => {
      const L = logic;
      if (t.kind === 'routine') delete L.routines[t.id]; else if (t.kind === 'encounter') delete L.encounters[t.id]; else if (t.kind === 'scene') delete L.scenes[t.id];
      else if (t.kind === 'enter' && L.screens[t.screen]) delete L.screens[t.screen].enter;
      else if (t.kind === 'thing' && L.screens[t.screen]) delete (L.screens[t.screen].things || {})[t.id];
      lgTarget = ['routine', 'encounter', 'scene'].includes(t.kind) ? null : t;
    });
  }

  // ----------------------------------------------------------- adventures ---
  const advFile = (id) => (id === 'bg3' ? 'dde_project.json' : `${id}_project.json`);
  function fillAdvSelect() {
    P.syncAdventures();
    $('#adv-sel').replaceChildren(...Adventures.map((a) => h('option', { value: a.id, selected: a.id === advId },
      a.name + (a.user ? ' (yours)' : '') + (P.storedCustom(a.id) ? ' ●' : ''))));
  }
  // an adventure's current content: your saved copy if there is one, otherwise the built-in
  function contentOf(id) {
    const b = P.builtin(id), sp = P.storedCustom(id);
    if (sp) { try { const sl = P.storedLogic(id); return { project: P.parse(sp), logic: sl ? P.parseLogic(sl) : b.logic }; } catch (x) { /* fall through */ } }
    return b;
  }
  function openAdventure(id, msg) {
    advId = id; const c = contentOf(id);
    load(c.project, advFile(id), msg || (P.storedCustom(id) ? `Opened your saved “${Adventures.get(id).name}”` : `Opened “${Adventures.get(id).name}”`), c.logic);
  }
  function closeDialog() { const d = $('#dlg'); if (d) d.remove(); }
  function newAdventureDialog() {
    closeDialog();
    const name = h('input', { type: 'text', value: 'My Adventure', spellcheck: 'false', maxlength: 40 });
    const opts = [{ id: '', title: 'Blank slate', note: 'One empty room and no story. Draw your own maps and write your own scripts.' },
      ...Adventures.map((a) => ({ id: a.id, title: `Copy of “${a.name}”`, note: a.id === 'bg3' ? 'The Baldur’s Gate Act 1 demo: a full worked example of maps, encounters and story logic.' : a.id === 'tutorial' ? 'The tutorial Workshop, to take apart.' : (a.blurb || '') }))];
    const radios = opts.map((o, i) => h('label', { class: 'opt' }, h('input', { type: 'radio', name: 'from', value: o.id, checked: i === 0 }), h('span', {}, h('b', {}, o.title), h('small', {}, o.note))));
    const go = h('button', { class: 'primary', onclick: () => {
      const nm = name.value.trim(); if (!nm) { name.focus(); return; }
      const from = (document.querySelector('#dlg input[name=from]:checked') || {}).value || '';
      let id = P.slug(nm); const taken = new Set(Adventures.map((a) => a.id)); let n = 2; const base = id;
      while (taken.has(id)) id = `${base}_${n++}`;
      const c = from ? contentOf(from) : { project: P.blankProject(nm), logic: P.emptyLogic() };
      c.project.name = id;
      P.saveCustom(c.project, c.logic, id); P.saveUserAdventure({ id, name: nm, blurb: from ? `Based on ${Adventures.get(from).name}` : 'Made in the Level Editor' });
      closeDialog(); dirty = false; openAdventure(id, `Created “${nm}”. The first screen in the list is where it starts.`);
    } }, 'Create');
    const cancel = h('button', { onclick: closeDialog }, 'Cancel');
    document.body.append(h('div', { id: 'dlg', onclick: (ev) => { if (ev.target.id === 'dlg') closeDialog(); } },
      h('div', { class: 'box' }, h('h2', {}, 'New adventure'), h('label', {}, 'Name'), name, h('div', {}, h('b', {}, 'Start from')), ...radios, h('div', { class: 'row' }, cancel, go))));
    name.focus(); name.select();
    name.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') go.click(); if (ev.key === 'Escape') closeDialog(); });
  }

  // ---------------------------------------------------------------- init ---
  $('#theme').replaceChildren(h('option', { value: 'auto' }, 'auto (by screen name)'), ...Object.keys(Gfx.THEMES).map((k) => h('option', { value: k }, k)));
  $('#theme').addEventListener('change', (e) => { theme = e.target.value; renderPalette(); renderCanvas(); });
  $('#o-walk').addEventListener('change', (e) => { opt.walk = e.target.checked; renderCanvas(); });
  $('#o-things').addEventListener('change', (e) => { opt.things = e.target.checked; renderCanvas(); });
  $('#o-grid').addEventListener('change', (e) => { opt.grid = e.target.checked; renderCanvas(); });
  $('#brush').addEventListener('input', (e) => {
    const v = cps(e.target.value)[0] || ' ';
    if (!P.TILE_SET.has(v)) { $('#brush-note').textContent = `"${v}" is not in the engine's tile set`; return; }
    setBrush(v);
  });
  $('#b-open').onclick = () => $('#file').click();
  $('#file').onchange = (e) => { if (e.target.files[0]) openFile(e.target.files[0]); e.target.value = ''; };
  $('#b-save').onclick = download;
  $('#b-savelogic').onclick = downloadLogic;
  $('#b-export').onclick = exportAdventure;
  $('#b-browser').onclick = () => saveBrowser(false);
  $('#b-play').onclick = play;
  $('#b-undo').onclick = doUndo; $('#b-redo').onclick = doRedo;
  $('#b-orig').onclick = () => {
    const adv = Adventures.get(advId);
    if (dirty && !confirm('Unsaved changes will be lost. Continue?')) return;
    if (adv.user) openAdventure(advId, 'Reverted to the saved version');
    else { const b = P.builtin(advId); load(b.project, advFile(advId), `Loaded the original “${adv.name}”`, b.logic); }
  };
  $('#b-tut').onclick = () => {
    const names = [];
    edit(() => { names.push(...P.addTutorial(proj, logic)); });
    if (!names.length) { say('The tutorial screens are already in this project', 'ok'); return; }
    cur = screens().findIndex((s) => s.name === 'tut_workshop'); sel = -1; renderAll();
    say('Added the tutorial. Play ▸ the Workshop, or open the Logic tab to see how it works.', 'ok');
  };
  $('#b-discard').onclick = () => {
    const adv = Adventures.get(advId);
    if (adv.user) {
      if (!confirm(`Delete your adventure “${adv.name}”? This cannot be undone.`)) return;
      P.deleteUserAdventure(advId); dirty = false; openAdventure('bg3', 'Adventure deleted');
    } else if (confirm(`Forget your saved copy of “${adv.name}”? The game will use the original again.`)) {
      P.clearCustom(advId); fillAdvSelect(); say('Discarded. The game uses the original.', 'ok');
    }
  };
  $('#b-new').onclick = newAdventureDialog;
  $('#adv-sel').onchange = (ev) => {
    const id = ev.target.value;
    if (dirty && !confirm('Unsaved changes will be lost. Switch adventure anyway?')) { fillAdvSelect(); return; }
    openAdventure(id);
  };
  $('#tab-b-tiles').onclick = () => setTab('tiles'); $('#tab-b-logic').onclick = () => { followSelection(); setTab('logic'); };
  $('#lg-newr').onclick = () => addNamed('routine'); $('#lg-newe').onclick = () => addNamed('encounter'); $('#lg-news').onclick = () => addNamed('scene');
  $('#lg-del').onclick = deleteTarget; $('#lg-flags').onclick = () => { lgTarget = { kind: 'flags' }; renderLogic(); };
  LogicEditor.init({ h, edit, logic: () => logic, proj: () => proj });
  $('#s-new').onclick = newScreen; $('#s-dup').onclick = dupScreen; $('#s-del').onclick = delScreen;

  document.body.append(
    h('datalist', { id: 'dl-strings' }, Object.keys(DDE_STRINGS).map((k) => h('option', { value: k }, DDE_STRINGS[k]))),
    h('datalist', { id: 'dl-screens' }), h('datalist', { id: 'dl-flags' }), h('datalist', { id: 'dl-rooms' }),
    h('datalist', { id: 'dl-encounters' }, ['encounter_id_nautiloid_zhalk'].map((k) => h('option', { value: k }))));
  // keep the screen datalist in sync

  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); }
    else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); doRedo(); }
    else if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); download(); }
    else if (!typing && !mod) {
      const k = e.key.toLowerCase();
      if (k === 'v') { tool = 'select'; renderTools(); } else if (k === 'p') { tool = 'paint'; renderTools(); } else if (k === 'f') { tool = 'fill'; renderTools(); }
      else if (k === 's') { tool = 'start'; renderTools(); } else if (k === 't') { tool = 'place'; renderTools(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { if (sel >= 0) { e.preventDefault(); delThing(); } }
    }
  });
  window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) openFile(e.dataTransfer.files[0]); });

  renderTools();
  P.syncAdventures();
  const wanted = new URLSearchParams(location.search).get('adv');
  let last = null; try { last = localStorage.getItem('dd.editorLast'); } catch (x) { /* ignore */ }
  openAdventure(Adventures.some((x) => x.id === wanted) ? wanted : Adventures.some((x) => x.id === last) ? last : 'bg3');
  // first visit: offer a blank slate or an example straight away
  if (!last && !P.storedCustom('bg3') && !P.userAdventures().length) newAdventureDialog();
  renderPalette();
})();
