// Mol (web) — script/logic editor widgets for editor.html.
// Renders a "mol-logic" script (array of statements, see Project.STMT) as nested, editable blocks.
// All data changes go through env.edit(fn, {logic:false}) so they are undoable; structural changes re-render the panel.
(function (root) {
  'use strict';
  const P = Project;
  let env = null;
  const h = (...a) => env.h(...a);

  const LABELS = Object.fromEntries(Object.entries(P.STMT).map(([k, v]) => [k, v.label]));
  const CATS = { say: 'talk', page: 'talk', reveal: 'talk', ask: 'flow', if: 'flow', check: 'flow', call: 'flow', set: 'state', xp: 'state', recruit: 'state',
    hideThing: 'world', disableThing: 'world', enableThing: 'world', clearCell: 'world', store: 'world', refresh: 'world', go: 'exit', fight: 'exit', endGame: 'exit' };
  const logic = () => env.logic();
  const keep = { logic: false };            // field edits: don't rebuild the panel (keeps focus while tabbing)
  const declare = (f) => { if (f && !logic().flags.includes(f)) logic().flags.push(f); };

  // ------------------------------------------------------------ small inputs --
  function area(get, set, rows = 2, ph) {
    const t = h('textarea', { rows, placeholder: ph || '', spellcheck: 'true' }); t.value = get();
    const fit = () => { t.style.height = 'auto'; t.style.height = Math.min(220, t.scrollHeight + 2) + 'px'; };
    t.addEventListener('input', fit); t.addEventListener('change', () => env.edit(() => set(t.value), keep));
    queueMicrotask(fit); setTimeout(fit, 0);
    return t;
  }
  function select(opts, get, set, structural) {
    const s = h('select', {}, opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return h('option', { value: v, selected: v === get() }, l); }));
    s.addEventListener('change', () => env.edit(() => set(s.value), structural ? {} : keep));
    return s;
  }
  function input(get, set, o = {}) {
    const i = h('input', { type: o.type || 'text', value: get() == null ? '' : get(), list: o.list, min: o.min, max: o.max, placeholder: o.ph || '', spellcheck: 'false' });
    i.addEventListener('change', () => { const v = o.type === 'number' ? (parseInt(i.value, 10) || 0) : i.value.trim(); env.edit(() => set(v), o.structural ? {} : keep); });
    return i;
  }
  const btn = (label, fn, title, disabled) => h('button', { type: 'button', class: 'mini', title, disabled, onclick: fn }, label);

  // ----------------------------------------------------------------- conditions --
  function condText(c) {
    if (!c) return 'always';
    const t = P.condType(c);
    switch (t) {
      case 'flag': return c.flag || '(flag)';
      case 'not': return 'not ' + condText(c.not);
      case 'all': return '(' + (c.all || []).map(condText).join(' and ') + ')';
      case 'any': return '(' + (c.any || []).map(condText).join(' or ') + ')';
      case 'has': return `${c.has} in party`; case 'isPC': return `you are ${c.isPC}`;
      case 'partyFull': return c.partyFull === false ? 'party has room' : 'party full';
      case 'xpAtLeast': return `XP ≥ ${c.xpAtLeast}`;
    }
    return '?';
  }
  // parent[key] holds the condition; replacing the type replaces parent[key]
  function condEditor(parent, key, depth = 0) {
    const c = parent[key], t = P.condType(c);
    const box = h('div', { class: 'cond' });
    const typeSel = select(P.COND_TYPES.map((x) => [x, { flag: 'flag is set', not: 'not', all: 'all of', any: 'any of', has: 'character in party', isPC: 'you play as', partyFull: 'party full?', xpAtLeast: 'XP at least' }[x]]),
      () => t, (v) => { parent[key] = P.blankCond(v); }, true);
    const row = h('div', { class: 'condrow' }, typeSel);
    if (t === 'flag') row.append(input(() => c.flag, (v) => { c.flag = v; declare(v); }, { list: 'dl-flags', ph: 'flag name' }));
    if (t === 'has' || t === 'isPC') row.append(select(P.ORIGIN_IDS, () => c[t], (v) => { c[t] = v; }));
    if (t === 'partyFull') row.append(select([['true', 'is full'], ['false', 'has room']], () => String(c.partyFull !== false), (v) => { c.partyFull = v === 'true'; }));
    if (t === 'xpAtLeast') row.append(input(() => c.xpAtLeast, (v) => { c.xpAtLeast = v; }, { type: 'number', min: 0 }));
    box.append(row);
    if (t === 'not') box.append(h('div', { class: 'condkids' }, condEditor(c, 'not', depth + 1)));
    if (t === 'all' || t === 'any') {
      const arr = c[t], kids = h('div', { class: 'condkids' });
      arr.forEach((_, i) => kids.append(h('div', { class: 'condkid' }, condEditor(arr, i, depth + 1), btn('✕', () => env.edit(() => { arr.splice(i, 1); if (!arr.length) arr.push({ flag: '' }); }), 'remove'))));
      kids.append(btn('+ condition', () => env.edit(() => { arr.push({ flag: '' }); }), 'add'));
      box.append(kids);
    }
    return box;
  }

  // --------------------------------------------------------------------- fields --
  function fieldEditor(st, [k, type], ctx) {
    const wrap = (label, el) => h('div', { class: 'sf' }, h('label', {}, label), el);
    switch (type) {
      case 'text': return wrap('Text', area(() => st[k] || '', (v) => { st[k] = v; }, 2));
      case 'paras': return wrap('Text', area(() => (st[k] || []).join('\n\n'), (v) => { st[k] = v.split(/\n\s*\n/).map((x) => x.trim()).filter((x, i, a) => x || a.length === 1); }, 3, 'blank line between paragraphs'));
      case 'style': return wrap('Style', select([['', 'normal'], ['over', 'centred, red (game over / end)'], ['victory', 'centred, green (victory)']], () => st[k] || '', (v) => { if (v) st[k] = v; else delete st[k]; }));
      case 'flag': return wrap('Flag', input(() => st[k], (v) => { st[k] = v; declare(v); }, { list: 'dl-flags', ph: 'flag name' }));
      case 'bool': return wrap('Value', select([['true', 'set'], ['false', 'clear']], () => String(st[k] !== false), (v) => { if (v === 'false') st[k] = false; else delete st[k]; }));
      case 'int': return wrap(k === 'dc' ? 'DC' : k === 'amount' ? 'XP' : k, input(() => st[k], (v) => { st[k] = v; }, { type: 'number', min: 0, max: k === 'col' ? 20 : k === 'row' ? 8 : 999 }));
      case 'ability': return wrap('Ability', select(P.ABILITIES.map((a) => [a, R.ABILITY_NAMES[a]]), () => st[k], (v) => { st[k] = v; }));
      case 'who': return wrap('Character', select(P.ORIGIN_IDS, () => st[k], (v) => { st[k] = v; }));
      case 'room': return wrap('Destination', input(() => st[k], (v) => { st[k] = v; }, { list: 'dl-rooms', ph: 'screen or scene' }));
      case 'encounter': return wrap('Encounter', select([['', '(choose)'], ...Object.keys(logic().encounters || {})], () => st[k] || '', (v) => { st[k] = v; }));
      case 'routine': return wrap('Routine', select([['', '(choose)'], ...Object.keys(logic().routines || {})], () => st[k] || '', (v) => { st[k] = v; }));
      case 'screen?': return wrap('On screen', select([['', ctx.screen ? `(this screen: ${ctx.screen})` : '(choose)'], ...env.proj().screens.filter((s) => !s.is_custom).map((s) => s.name)], () => st[k] || '', (v) => { if (v) st[k] = v; else delete st[k]; }, true));
      case 'thing': {
        const sc = env.proj().screens.find((s) => s.name === (st.screen || ctx.screen));
        const ids = sc && sc.interactables ? sc.interactables.map((t) => t.label) : [];
        return wrap('Interactable', select([['', '(choose)'], ...ids, ...(st[k] && !ids.includes(st[k]) ? [st[k]] : [])], () => st[k] || '', (v) => { st[k] = v; }));
      }
      case 'loc': {
        const on = Array.isArray(st[k]);
        const row = h('div', { class: 'condrow' }, h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: on, onchange: (e) => env.edit(() => { if (e.target.checked) st[k] = [2, 2]; else delete st[k]; }) }), ' set return spot'));
        if (on) row.append(input(() => st[k][0], (v) => { st[k][0] = v; }, { type: 'number', min: 1, max: 20 }), input(() => st[k][1], (v) => { st[k][1] = v; }, { type: 'number', min: 1, max: 8 }));
        return wrap('Return spot', row);
      }
      case 'cond': return wrap('Condition', condEditor(st, 'cond'));
      case 'steps': {
        const steps = st.steps, box = h('div', { class: 'steps' });
        steps.forEach((s, i) => {
          const isArt = s.art != null;
          const row = h('div', { class: 'step' },
            select([['text', 'text'], ['art', 'art']], () => (isArt ? 'art' : 'text'), (v) => { steps[i] = v === 'art' ? { art: Object.keys(logic().art || {})[0] || '' } : { text: '' }; }, true),
            isArt ? select([['', '(choose)'], ...Object.keys(logic().art || {})], () => s.art || '', (v) => { s.art = v; })
                  : area(() => s.text || '', (v) => { s.text = v; }, 2),
            btn('✕', () => env.edit(() => { steps.splice(i, 1); }), 'remove step', steps.length <= 1));
          box.append(row);
        });
        box.append(btn('+ step', () => env.edit(() => { steps.push({ text: '' }); })));
        return wrap('Steps', box);
      }
    }
    return wrap(k, h('span', {}, '?'));
  }

  // ----------------------------------------------------------------- statements --
  function summary(st) {
    switch (st.do) {
      case 'say': return `“${(st.text || '').slice(0, 48)}${(st.text || '').length > 48 ? '…' : ''}”`;
      case 'page': return `“${((st.text || [])[0] || '').slice(0, 44)}…”`;
      case 'ask': return `${(st.choices || []).map((c) => c.label).join(' / ')}`;
      case 'if': return condText(st.cond);
      case 'check': return `${st.ability} DC ${st.dc}`;
      case 'set': return `${st.flag}${st.value === false ? ' = off' : ''}`;
      case 'xp': return `+${st.amount}`;
      case 'recruit': return st.who; case 'go': return st.room; case 'fight': return st.encounter;
      case 'store': return `${st.col},${st.row}`; case 'clearCell': return `${st.col},${st.row}`;
      case 'hideThing': case 'disableThing': case 'enableThing': return st.id; case 'call': return st.routine;
    }
    return '';
  }

  function addMenu(add) {
    const groups = { talk: 'Text', flow: 'Flow', state: 'State', world: 'World', exit: 'Leave' };
    const s = h('select', { class: 'addsel' }, h('option', { value: '' }, '+ add statement…'),
      Object.entries(groups).map(([g, gl]) => h('optgroup', { label: gl }, P.STMT_TYPES.filter((t) => CATS[t] === g).map((t) => h('option', { value: t }, LABELS[t])))));
    s.addEventListener('change', () => { if (s.value) { const t = s.value; env.edit(() => add(P.blankStmt(t))); } });
    return s;
  }

  // list: array (may be undefined for a not-yet-created top-level list; then ensure() creates it)
  function listEditor(list, ctx, ensure) {
    const box = h('div', { class: 'stlist' });
    (list || []).forEach((st, i) => box.append(stmtBlock(list, i, ctx)));
    box.append(addMenu((st) => { (list || ensure()).push(st); }));
    return box;
  }

  function stmtBlock(list, i, ctx) {
    const st = list[i], def = P.STMT[st.do];
    const box = h('div', { class: 'st c-' + (CATS[st.do] || 'x') });
    if (!def) { box.append(h('div', { class: 'sthead' }, h('b', {}, `unknown statement "${st.do}"`), btn('✕', () => env.edit(() => list.splice(i, 1))))); return box; }
    const head = h('div', { class: 'sthead' },
      select(P.STMT_TYPES.map((t) => [t, LABELS[t]]), () => st.do, (v) => { list[i] = P.blankStmt(v); }, true),
      h('span', { class: 'sum' }, summary(st)),
      btn('↑', () => env.edit(() => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; }), 'move up', i === 0),
      btn('↓', () => env.edit(() => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; }), 'move down', i === list.length - 1),
      btn('⧉', () => env.edit(() => list.splice(i + 1, 0, JSON.parse(JSON.stringify(st)))), 'duplicate'),
      btn('✕', () => env.edit(() => list.splice(i, 1)), 'delete'));
    box.append(head);
    if (st.comment != null) box.append(h('div', { class: 'sf' }, h('label', {}, 'Note'), area(() => st.comment, (v) => { if (v) st.comment = v; else delete st.comment; }, 1)));
    (def.fields || []).forEach((f) => box.append(fieldEditor(st, f, ctx)));
    if (def.help) box.append(h('div', { class: 'sthelp' }, def.help, st.comment == null ? btn('+ note', () => env.edit(() => { st.comment = ''; }), 'add a comment') : null));

    const nested = (label, arr, key) => h('div', { class: 'branch' }, h('div', { class: 'blabel' }, label), listEditor(arr, ctx, () => (st[key] = [])));
    if (st.do === 'if') { box.append(nested('then', st.then || (st.then = []), 'then')); if (st.else) box.append(nested('else', st.else, 'else')); else box.append(btn('+ else', () => env.edit(() => { st.else = []; }))); }
    if (st.do === 'check') { box.append(nested('on success', st.success || (st.success = []), 'success')); box.append(nested('on failure', st.fail || (st.fail = []), 'fail')); }
    if (st.do === 'ask') {
      (st.choices || (st.choices = [])).forEach((c, ci) => {
        const ch = h('div', { class: 'branch choice' },
          h('div', { class: 'chead' }, h('span', { class: 'blabel' }, `choice ${ci + 1}`), input(() => c.label, (v) => { c.label = v; }, { ph: 'menu label' }),
            btn('↑', () => env.edit(() => { [st.choices[ci - 1], st.choices[ci]] = [st.choices[ci], st.choices[ci - 1]]; }), 'up', ci === 0),
            btn('↓', () => env.edit(() => { [st.choices[ci + 1], st.choices[ci]] = [st.choices[ci], st.choices[ci + 1]]; }), 'down', ci === st.choices.length - 1),
            btn(c.if ? 'no condition' : 'only if…', () => env.edit(() => { if (c.if) delete c.if; else c.if = { flag: '' }; }), 'show this choice only when a condition holds'),
            btn('✕', () => env.edit(() => { st.choices.splice(ci, 1); }), 'delete choice')));
        if (c.if) ch.append(h('div', { class: 'sf' }, h('label', {}, 'Only if'), condEditor(c, 'if')));
        ch.append(listEditor(c.then || (c.then = []), ctx, () => (c.then = [])));
        box.append(ch);
      });
      box.append(btn('+ choice', () => env.edit(() => { st.choices.push({ label: 'New choice', then: [] }); })));
    }
    return box;
  }

  // ---------------------------------------------------------------- encounters --
  function enemyRow(e, i, arr) {
    const custom = !e.kind;
    const row = h('div', { class: 'enemy' });
    const kindSel = select([...P.MONSTER_KINDS.map((k) => [k, R.MONSTERS[k].name]), ['', 'custom character']], () => e.kind || '', (v) => {
      if (v) { delete e.stats; delete e.race; delete e.class; e.kind = v; }
      else { delete e.kind; e.stats = [12, 12, 12, 10, 10, 10]; e.race = 'human'; e.class = 'fighter'; }
    }, true);
    const level = input(() => e.level || 1, (v) => { e.level = Math.max(1, v); }, { type: 'number', min: 1, max: 30, structural: true });
    const name = input(() => e.name || '', (v) => { if (v) e.name = v; else delete e.name; }, { ph: custom ? 'name' : 'name (optional)' });
    const m = (() => { try { const c = e.kind ? R.makeMonster(e.kind, e.level || 1, e.name) : R.makePlayer(e.name || 'x', e.stats, e.race, e.class, e.level || 1); return `HP ${R.maxHp(c)} · AC ${R.armorClass(c)}`; } catch (x) { return ''; } })();
    row.append(h('div', { class: 'erow' }, kindSel, h('label', {}, 'L', level), name, h('span', { class: 'stat' }, m),
      btn('✕', () => env.edit(() => { arr.splice(i, 1); }), 'remove enemy')));
    if (custom) {
      const stats = h('div', { class: 'erow' }, h('span', { class: 'note' }, 'STR DEX CON INT WIS CHA'),
        ...e.stats.map((v, j) => input(() => e.stats[j], (x) => { e.stats[j] = Math.max(1, x); }, { type: 'number', min: 1, max: 30, structural: true })));
      row.append(stats, h('div', { class: 'erow' }, select(P.RACE_IDS, () => e.race, (v) => { e.race = v; }), select(P.PLAYER_CLASSES, () => e.class, (v) => { e.class = v; }, true)));
    }
    return row;
  }
  function encounterEditor(name) {
    const L = logic(), e = L.encounters[name];
    const box = h('div', {});
    box.append(h('div', { class: 'tlabel' }, 'Enemies (max 4)'));
    const list = h('div', { class: 'enemies' }, (e.enemies || []).map((m, i) => enemyRow(m, i, e.enemies)));
    box.append(list, btn('+ enemy', () => env.edit(() => { (e.enemies || (e.enemies = [])).push({ kind: 'goblin' }); }), 'add', (e.enemies || []).length >= 4));
    box.append(h('div', { class: 'tlabel' }, 'When the party wins'), h('div', { class: 'note' }, 'Runs after the battle. XP awarded here is summed on the victory page.'),
      listEditor(e.win, { win: true }, () => (e.win = [])));
    return box;
  }

  // -------------------------------------------------------------------- targets --
  // target: {kind:'enter'|'thing'|'routine'|'encounter'|'scene', screen?, id?}
  const keyOf = (t) => [t.kind, t.screen || '', t.id || ''].join('|');
  function targetList(t) {
    const L = logic();
    switch (t.kind) {
      case 'enter': return ((L.screens[t.screen] || {}).enter);
      case 'thing': return (((L.screens[t.screen] || {}).things || {})[t.id]);
      case 'routine': return L.routines[t.id];
      case 'scene': return L.scenes[t.id];
    }
  }
  function ensureTarget(t) {
    const L = logic();
    switch (t.kind) {
      case 'enter': return ((L.screens[t.screen] ||= { enter: [], things: {} }).enter ||= []);
      case 'thing': return (((L.screens[t.screen] ||= { enter: [], things: {} }).things ||= {})[t.id] ||= []);
      case 'routine': return (L.routines[t.id] ||= []);
      case 'scene': return (L.scenes[t.id] ||= []);
    }
  }
  function targetTitle(t) {
    return { enter: `${t.screen} › on enter`, thing: `${t.screen} › ${t.id}`, routine: `Routine “${t.id}”`, encounter: `Encounter “${t.id}”`, scene: `Scene “${t.id}”` }[t.kind];
  }
  const targetHelp = {
    enter: 'Runs every time this screen is entered, before it is drawn. Use it to remove things that are done with, open gates, and so on.',
    thing: 'Runs when the player interacts with this interactable (it has no exit/call action in the map data).',
    routine: 'A reusable script. Run it from a map interactable with a "call" action, or from another script with "Run routine".',
    encounter: 'A battle. Start it with "Start battle" or an ec_encounter exit.',
    scene: 'A full-screen cutscene. Reach it with "Go to" or an ec_door exit. It must end with Go to / End game.',
  };

  // build the dropdown option list for the current screen
  function targetOptions(screenName) {
    const L = logic(), groups = [];
    const scr = env.proj().screens.find((s) => s.name === screenName);
    const own = [];
    if (scr && !scr.is_custom) {
      own.push([{ kind: 'enter', screen: screenName }, 'on enter']);
      scr.interactables.forEach((t) => { if (!t.action) own.push([{ kind: 'thing', screen: screenName, id: t.label }, t.label]); });
      groups.push([`This screen (${screenName})`, own]);
    }
    groups.push(['Routines', Object.keys(L.routines).map((n) => [{ kind: 'routine', id: n }, n])]);
    groups.push(['Encounters', Object.keys(L.encounters).map((n) => [{ kind: 'encounter', id: n }, n])]);
    groups.push(['Scenes', Object.keys(L.scenes).map((n) => [{ kind: 'scene', id: n }, n])]);
    return groups;
  }

  function renderTarget(host, t) {
    host.replaceChildren();
    if (!t) { host.append(h('p', { class: 'note' }, 'Pick something to script from the list above.')); return; }
    host.append(h('div', { class: 'ttitle' }, targetTitle(t)), h('div', { class: 'note' }, targetHelp[t.kind]));
    if (t.kind === 'encounter') { host.append(encounterEditor(t.id)); return; }
    const ctx = { screen: t.screen };
    host.append(listEditor(targetList(t), ctx, () => ensureTarget(t)));
  }

  // ---------------------------------------------------------------- flags / art --
  function flagsPanel() {
    const L = logic(), box = h('div', {});
    const used = new Map();
    P.eachScript(L, (script) => P.walkStmts(script, (st) => { if (st.do === 'set') used.set(st.flag, (used.get(st.flag) || 0) + 1);
      [st.cond, ...(st.choices || []).map((c) => c.if)].forEach((c) => P.condFlags(c).forEach((f) => used.set(f, (used.get(f) || 0)))); }));
    box.append(h('div', { class: 'tlabel' }, `Story flags (${L.flags.length})`),
      h('div', { class: 'note' }, 'Flags are on/off facts the story remembers. New flags are declared automatically when you type one into a script.'));
    const list = h('div', { class: 'flaglist' }, L.flags.map((f) => h('span', { class: 'flagchip' }, f, btn('✕', () => env.edit(() => { L.flags.splice(L.flags.indexOf(f), 1); }), 'remove from the declared list'))));
    box.append(list, h('div', { class: 'erow' }, (() => { const i = h('input', { placeholder: 'new flag name', spellcheck: 'false' });
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter' && i.value.trim()) { const v = i.value.trim().replace(/\s+/g, '_'); env.edit(() => declare(v)); } });
      return i; })()));
    box.append(h('div', { class: 'tlabel' }, 'Art (used by Reveal sequences)'));
    Object.keys(L.art).forEach((n) => box.append(h('div', { class: 'sf' }, h('label', {}, n), area(() => L.art[n].join('\n'), (v) => { L.art[n] = v.split('\n'); }, 3))));
    box.append(btn('+ art', () => { const n = prompt('Art name (letters, digits, _):'); if (n && /^\w+$/.test(n)) env.edit(() => { L.art[n] = ['']; }); }));
    return box;
  }

  root.LogicEditor = {
    init(e) { env = e; },
    renderTarget, targetOptions, keyOf, flagsPanel, ensureTarget, targetList,
    newName(kind, existing) { const n = (prompt(`New ${kind} name (letters, digits, underscores):`) || '').trim(); if (!n) return null; if (!/^\w+$/.test(n)) { alert('Use letters, digits and underscores only.'); return null; } if (existing[n]) { alert('That name is taken.'); return null; } return n; },
  };
})(window);
