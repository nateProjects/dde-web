// Dungeon Delver (web) — DDE project format: load, validate, serialise, and convert to the game's runtime screens.
// The editor edits the ORIGINAL dde_project.json format; the game consumes it through toRuntime().
// Constants mirror tools/constants.py + tools/dde_project.py from the Dungeon Delver Engine.
(function (root) {
  'use strict';

  const COLS = 20, ROWS = 8, TITLE_MAX = 20, MAX_THINGS = 10;
  let TILES = ' !"#$%&\'()+,-./0123456789:;<=>?@|\\[]_{}~`';
  TILES += 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  TILES += '▛▜▙▟▌▐▀▄█▘▝▗▖▚▞▔▂▓┌┐└┘│─┬├┴┤┼◤◥◣◢';
  TILES += '↕◇✝⌂£¶옷왓∩€ㅑ';
  const TILE_SET = new Set([...TILES]);

  const THING_TYPES = ['in_none', 'in_chest', 'in_dialog', 'in_door', 'in_npc'];
  // The original project files also use 'in_button' (the editor's default for new interactables).
  const THING_TYPES_ALL = [...THING_TYPES, 'in_button'];
  const FLAGS = ['iflags_normal', 'iflags_door'];
  const EXIT_CODES = ['ec_door', 'ec_encounter'];
  const LABEL_RE = /^[a-z0-9_]+$/;

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const cps = (s) => [...s];

  const P = {
    COLS, ROWS, TITLE_MAX, MAX_THINGS, TILES: cps(TILES), TILE_SET, THING_TYPES: THING_TYPES_ALL, FLAGS, EXIT_CODES, LABEL_RE, clone,
  };

  // ---- construction ------------------------------------------------------
  P.original = () => clone(DDE_PROJECT);
  P.blankScreen = (name) => ({
    name, title: name.slice(0, TITLE_MAX), init: false,
    background: ['┌──────────────────┐', ...Array(6).fill('│                  │'), '└──────────────────┘'],
    start_location: { col: 2, row: 2 },
    interactables: [],
  });
  P.blankThing = (label) => ({
    label, type: 'in_button', flags: 'iflags_normal', location: { col: 1, row: 1 },
  });

  // ---- serialisation -----------------------------------------------------
  // Canonical key order matches the original file; optional/empty fields are omitted (the loader treats them as absent).
  function normAction(a) {
    if (!a) return undefined;
    const o = { type: a.type };
    if (a.type === 'exit') {
      o.exit_code = a.exit_code || 'ec_door';
      o.exit_id = a.exit_id || '';
      if (a.hook_before) o.hook_before = true;
    } else o.call_label = a.call_label || '';
    if (a.store_location) o.store_location = { col: a.store_location.col, row: a.store_location.row };
    return o;
  }
  function normThing(t) {
    const o = { label: t.label, type: t.type, flags: t.flags };
    if (t.prompt_label) o.prompt_label = t.prompt_label;
    o.location = { col: t.location.col, row: t.location.row };
    const a = normAction(t.action); if (a) o.action = a;
    return o;
  }
  function normScreen(s) {
    if (s.is_custom) return { name: s.name, is_custom: true };
    const o = { name: s.name, title: s.title };
    if (s.init) o.init = true;
    o.background = s.background.slice();
    o.start_location = { col: s.start_location.col, row: s.start_location.row };
    o.interactables = s.interactables.map(normThing);
    return o;
  }
  P.normalize = (p) => ({
    name: p.name, menu_label: p.menu_label, player_party_label: p.player_party_label, party_size_label: p.party_size_label,
    ...(p.string_paths ? { string_paths: p.string_paths } : {}),
    screens: p.screens.map(normScreen),
  });
  P.serialize = (p) => JSON.stringify(P.normalize(p), null, 4) + '\n';

  // Accepts anything parseable; throws a readable Error when the shape is wrong (like the Python loader's `require`).
  P.parse = (text) => {
    const j = JSON.parse(text);
    if (!j || !Array.isArray(j.screens)) throw new Error('Not a DDE project: missing "screens" array');
    j.screens.forEach((s, i) => {
      if (!s.name) throw new Error(`screen #${i} is missing "name"`);
      if (s.is_custom) return;
      for (const k of ['title', 'background', 'start_location', 'interactables']) if (s[k] == null) throw new Error(`screen "${s.name}" is missing "${k}"`);
    });
    return j;
  };

  // ---- validation (mirrors DDEScreenProps + a few editor-friendly extras) --
  // Returns [{level:'error'|'warn', screen, msg}]
  P.validate = (p) => {
    const out = [];
    const add = (level, screen, msg) => out.push({ level, screen, msg });
    const names = new Set();
    p.screens.forEach((s) => {
      if (names.has(s.name)) add('error', s.name, 'duplicate screen name');
      names.add(s.name);
      if (!LABEL_RE.test(s.name)) add('error', s.name, 'name may only contain a-z, 0-9 and _');
    });
    p.screens.forEach((s) => {
      if (s.is_custom) return;
      const n = s.name;
      if (cps(s.title).length > TITLE_MAX) add('error', n, `title is too long (${cps(s.title).length} > ${TITLE_MAX})`);
      if (s.background.length !== ROWS) add('error', n, `background has ${s.background.length} rows (needs ${ROWS})`);
      s.background.forEach((r, i) => {
        const a = cps(r);
        if (a.length !== COLS) add('error', n, `row ${i + 1} has ${a.length} columns (needs ${COLS})`);
        a.forEach((c) => { if (!TILE_SET.has(c)) add('error', n, `row ${i + 1} has unmapped character "${c}"`); });
      });
      if (s.interactables.length > MAX_THINGS) add('error', n, `too many interactables (${s.interactables.length} > ${MAX_THINGS})`);
      const bgAt = (c, r) => (cps(s.background[r - 1] || '')[c - 1]) || '?';
      const inRange = (c, r) => c >= 1 && c <= COLS && r >= 1 && r <= ROWS;
      const sl = s.start_location;
      if (!inRange(sl.col, sl.row)) add('error', n, `start location ${sl.col},${sl.row} is off the map`);
      else if (bgAt(sl.col, sl.row) !== ' ') add('warn', n, `start location ${sl.col},${sl.row} is not a walkable (blank) cell`);
      const labels = new Set();
      s.interactables.forEach((t) => {
        const who = `interactable "${t.label}"`;
        if (!LABEL_RE.test(t.label || '')) add('error', n, `${who}: label may only contain a-z, 0-9 and _`);
        if (labels.has(t.label)) add('error', n, `${who}: duplicate label`);
        labels.add(t.label);
        if (!inRange(t.location.col, t.location.row)) { add('error', n, `${who}: location ${t.location.col},${t.location.row} is off the map`); return; }
        const trig = t.flags === 'iflags_door';
        const here = bgAt(t.location.col, t.location.row);
        if (trig && here !== ' ') add('warn', n, `${who} is a trigger on a non-walkable cell (${here}); it fires only if the game opens that cell`);
        if (!trig) {
          const ok = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => bgAt(t.location.col + dx, t.location.row + dy) === ' ');
          if (!ok) add('warn', n, `${who} has no walkable neighbour, so it can't be reached`);
        }
        const a = t.action;
        if (a && a.type === 'exit' && a.exit_code === 'ec_door') {
          const id = (a.exit_id || '').replace(/^screen_id_/, '');
          if (!id) add('warn', n, `${who}: exit has no target`);
          else if (!names.has(id)) add('warn', n, `${who}: exit target "${id}" is not a screen in this project`);
        }
        if (a && a.type === 'call' && !a.call_label) add('warn', n, `${who}: call action has no label`);
        if (a && a.store_location && !inRange(a.store_location.col, a.store_location.row)) add('error', n, `${who}: stored location is off the map`);
      });
    });
    return out;
  };

  // ---- runtime conversion (what game.js consumes) ------------------------
  P.promptText = (label) => DDE_STRINGS[label] || label;
  P.toRuntime = (p) => {
    const out = {};
    p.screens.forEach((s) => {
      if (s.is_custom) return;
      out[s.name] = {
        title: s.title.replace(/([a-z])([A-Z])/g, '$1 $2'),   // 20-char titles are often CamelCase; show them readable
        start: [s.start_location.col, s.start_location.row],
        bg: s.background.map((r) => cps(r).slice(0, COLS).join('').padEnd(COLS, ' ')),
        things: s.interactables.map((i) => {
          const o = { id: i.label, type: i.type, trigger: i.flags === 'iflags_door', col: i.location.col, row: i.location.row };
          if (i.prompt_label) o.prompt = P.promptText(i.prompt_label);
          const a = i.action;
          if (a && a.type === 'exit') {
            o.go = { code: a.exit_code === 'ec_encounter' ? 'fight' : 'room', to: String(a.exit_id || '').replace(/^screen_id_/, '').replace(/^encounter_id_/, ''),
                     store: a.store_location ? [a.store_location.col, a.store_location.row] : null };
          } else if (a && a.type === 'call') o.call = a.call_label;
          return o;
        }),
      };
    });
    return out;
  };

  // ======================================================================
  // Logic: the data-driven scripting that replaces the original's hand-written assembly handlers.
  // A logic document is {format:'mol-logic', flags, art, screens:{<name>:{enter, things:{<id>:script}}}, routines, encounters, scenes}.
  // A "script" is an array of statements; see P.STMT for the language and README for details.
  // ======================================================================
  P.ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'chr'];
  P.ORIGIN_IDS = ['laezel', 'shadowheart', 'gale', 'karlach'];
  P.MONSTER_KINDS = ['badger', 'hobgoblin', 'goblin', 'drow', 'duergar', 'cambion', 'icefiend', 'bloodman'];
  P.PLAYER_CLASSES = ['fighter', 'wizard', 'cleric', 'barbarian', 'sorcerer'];
  P.RACE_IDS = ['human', 'elf', 'dwarf', 'halfelf', 'gnome', 'halfling', 'halforc', 'tiefling', 'dragonborn', 'githyanki'];

  // field types: text, paras, style, steps, cond, flag, bool, int, ability, who, room, encounter, thing, screen, routine, loc
  // lists: names of statement-list members (nested blocks). `choices` is special (array of {label, if?, then}).
  P.STMT = {
    say:          { label: 'Say',               help: 'Show text in the message panel and wait for a key.', fields: [['text', 'text']] },
    page:         { label: 'Full-screen text',  help: 'Clear the screen, show paragraphs, wait for a key.', fields: [['text', 'paras'], ['style', 'style']] },
    reveal:       { label: 'Reveal sequence',   help: 'One page built up step by step (text, art), a key press between steps.', fields: [['steps', 'steps']] },
    ask:          { label: 'Ask (menu)',        help: 'Show text and a menu; run the chosen branch. Choices can have a condition.', fields: [['text', 'text']], lists: ['choices'] },
    if:           { label: 'If',                help: 'Run "then" when the condition holds, otherwise "else".', fields: [['cond', 'cond']], lists: ['then', 'else'] },
    check:        { label: 'Ability check',     help: "d20 + the party leader's ability modifier against a DC.", fields: [['ability', 'ability'], ['dc', 'int']], lists: ['success', 'fail'] },
    set:          { label: 'Set flag',          help: 'Set (or clear) a story flag.', fields: [['flag', 'flag'], ['value', 'bool']] },
    xp:           { label: 'Award XP',          help: 'Give the party experience; levels up automatically.', fields: [['amount', 'int']] },
    gold:         { label: 'Add treasure',      help: 'Add gold to the party’s haul (negative to spend). Name the item to list it. Use {gold} and {loot} in any text to show the total and the list.', fields: [['amount', 'int'], ['item', 'text']] },
    recruit:      { label: 'Recruit',           help: 'Add an origin character to the party (if there is room) and mark them recruited.', fields: [['who', 'who']] },
    go:           { label: 'Go to',             help: 'Leave this script and go to a screen or scene. "Return spot" is where you will stand when you come back to this screen.', fields: [['room', 'room'], ['store', 'loc']] },
    fight:        { label: 'Start battle',      help: 'Leave this script and start an encounter; afterwards you return to this screen.', fields: [['encounter', 'encounter']] },
    store:        { label: 'Set return spot',   help: 'Where you will stand when you come back to this screen (e.g. after a battle).', fields: [['col', 'int'], ['row', 'int']] },
    hideThing:    { label: 'Remove interactable', help: 'Disable an interactable and blank its map cell.', fields: [['id', 'thing'], ['screen', 'screen?']] },
    disableThing: { label: 'Disable interactable', help: 'Disable an interactable but leave the map as it is.', fields: [['id', 'thing'], ['screen', 'screen?']] },
    enableThing:  { label: 'Enable interactable',  help: 'Re-enable an interactable.', fields: [['id', 'thing'], ['screen', 'screen?']] },
    clearCell:    { label: 'Blank map cell',    help: 'Replace a map cell with a blank (walkable) tile.', fields: [['col', 'int'], ['row', 'int'], ['screen', 'screen?']] },
    refresh:      { label: 'Re-run enter script', help: 'Re-apply this screen’s enter script and redraw (after changing flags).', fields: [] },
    call:         { label: 'Run routine',       help: 'Run a shared routine, then continue.', fields: [['routine', 'routine']] },
    endGame:      { label: 'End game',          help: 'Finish the game and return to the title screen.', fields: [] },
  };
  P.STMT_TYPES = Object.keys(P.STMT);
  P.COND_TYPES = ['flag', 'not', 'all', 'any', 'has', 'isPC', 'partyFull', 'xpAtLeast'];
  P.blankStmt = (type) => {
    switch (type) {
      case 'say': return { do: 'say', text: '' };
      case 'page': return { do: 'page', text: [''] };
      case 'reveal': return { do: 'reveal', steps: [{ text: '' }] };
      case 'ask': return { do: 'ask', text: '', choices: [{ label: 'Yes', then: [] }, { label: 'No', then: [] }] };
      case 'if': return { do: 'if', cond: { flag: '' }, then: [] };
      case 'check': return { do: 'check', ability: 'wis', dc: 10, success: [], fail: [] };
      case 'set': return { do: 'set', flag: '' };
      case 'xp': return { do: 'xp', amount: 10 };
      case 'recruit': return { do: 'recruit', who: 'gale' };
      case 'gold': return { do: 'gold', amount: 10, item: '' };
      case 'go': return { do: 'go', room: '' };
      case 'fight': return { do: 'fight', encounter: '' };
      case 'store': return { do: 'store', col: 2, row: 2 };
      case 'hideThing': case 'disableThing': case 'enableThing': return { do: type, id: '' };
      case 'clearCell': return { do: 'clearCell', col: 1, row: 1 };
      case 'call': return { do: 'call', routine: '' };
      default: return { do: type };
    }
  };
  P.blankCond = (type) => ({ flag: { flag: '' }, not: { not: { flag: '' } }, all: { all: [{ flag: '' }] }, any: { any: [{ flag: '' }] },
    has: { has: 'gale' }, isPC: { isPC: 'gale' }, partyFull: { partyFull: true }, xpAtLeast: { xpAtLeast: 34 } }[type]);
  P.condType = (c) => P.COND_TYPES.find((t) => c && Object.prototype.hasOwnProperty.call(c, t)) || 'flag';

  P.emptyLogic = () => ({ format: 'mol-logic', version: 1, flags: [], art: {}, screens: {}, routines: {}, encounters: {}, scenes: {} });
  P.originalLogic = () => clone(DDE_LOGIC);
  P.parseLogic = (text) => {
    const j = JSON.parse(text);
    if (!j || j.format !== 'mol-logic') throw new Error('Not a Mol logic file (missing "format": "mol-logic")');
    const out = { ...j };   // keep the file's own key order
    for (const [k, v] of Object.entries(P.emptyLogic())) if (out[k] == null) out[k] = v;
    return out;
  };
  P.serializeLogic = (l) => JSON.stringify(l, null, 2) + '\n';
  P.isLogicText = (text) => { try { return JSON.parse(text).format === 'mol-logic'; } catch (e) { return false; } };

  // walk every script in a logic doc: cb(script, where, ctx) with ctx {screen}
  P.eachScript = (logic, cb) => {
    for (const [sn, s] of Object.entries(logic.screens || {})) {
      if (s.enter) cb(s.enter, `${sn} › on enter`, { screen: sn });
      for (const [id, sc] of Object.entries(s.things || {})) cb(sc, `${sn} › ${id}`, { screen: sn });
    }
    for (const [n, r] of Object.entries(logic.routines || {})) cb(r, `routine ${n}`, { routine: n });
    for (const [n, e] of Object.entries(logic.encounters || {})) cb(e.win || [], `encounter ${n} › on win`, { win: true });
    for (const [n, sc] of Object.entries(logic.scenes || {})) cb(sc, `scene ${n}`, {});
  };
  // visit every statement (depth first) in a script
  P.walkStmts = (list, fn) => {
    (list || []).forEach((st) => {
      fn(st);
      const def = P.STMT[st.do];
      if (!def || !def.lists) return;
      def.lists.forEach((k) => (k === 'choices' ? (st.choices || []).forEach((c) => P.walkStmts(c.then, fn)) : P.walkStmts(st[k], fn)));
    });
  };
  P.condFlags = (c, out = []) => {
    if (!c) return out;
    if (c.flag != null) out.push(c.flag);
    if (c.not) P.condFlags(c.not, out);
    (c.all || []).concat(c.any || []).forEach((x) => P.condFlags(x, out));
    return out;
  };

  // Returns [{level, where, msg}] for the logic against the project's screens.
  P.validateLogic = (p, l) => {
    const out = [], add = (level, where, msg) => out.push({ level, where, msg });
    const screens = new Map(p.screens.filter((s) => !s.is_custom).map((s) => [s.name, s]));
    const rooms = new Set([...screens.keys(), ...Object.keys(l.scenes || {})]);
    const flags = new Set(l.flags || []);
    const enc = l.encounters || {}, routines = l.routines || {}, art = l.art || {};
    const thingOn = (screen, id) => screens.has(screen) && screens.get(screen).interactables.some((t) => t.label === id);

    P.eachScript(l, (script, where, ctx) => {
      if (!Array.isArray(script)) { add('error', where, 'script is not a list'); return; }
      const checkCond = (c) => P.condFlags(c).forEach((f) => { if (!f) add('warn', where, 'condition has an empty flag name'); else if (!flags.has(f)) add('warn', where, `flag "${f}" is not declared`); });
      P.walkStmts(script, (st) => {
        const def = P.STMT[st.do];
        if (!def) { add('error', where, `unknown statement "${st.do}"`); return; }
        const need = (k) => { if (st[k] == null || st[k] === '') add('warn', where, `${def.label}: "${k}" is empty`); };
        switch (st.do) {
          case 'say': case 'page': need('text'); break;
          case 'ask': (st.choices || []).forEach((c) => { if (!c.label) add('warn', where, 'Ask: a choice has no label'); if (c.if) checkCond(c.if); }); if (!(st.choices || []).length) add('warn', where, 'Ask: no choices'); break;
          case 'if': checkCond(st.cond); break;
          case 'set': need('flag'); if (st.flag && !flags.has(st.flag)) add('warn', where, `flag "${st.flag}" is not declared`); break;
          case 'xp': if (!(Number(st.amount) >= 0)) add('error', where, 'Award XP: amount must be a number'); break;
          case 'gold': if (!Number.isFinite(Number(st.amount))) add('error', where, 'Add treasure: amount must be a number'); break;
          case 'recruit': if (!P.ORIGIN_IDS.includes(st.who)) add('error', where, `Recruit: unknown character "${st.who}"`); break;
          case 'go': if (!st.room) add('warn', where, 'Go to: no destination'); else if (!rooms.has(st.room)) add('error', where, `Go to: "${st.room}" is not a screen or scene`); break;
          case 'fight': if (!st.encounter) add('warn', where, 'Start battle: no encounter'); else if (!enc[st.encounter]) add('error', where, `Start battle: no encounter named "${st.encounter}"`); break;
          case 'call': if (!st.routine) add('warn', where, 'Run routine: no routine'); else if (!routines[st.routine]) add('error', where, `Run routine: no routine named "${st.routine}"`); break;
          case 'hideThing': case 'disableThing': case 'enableThing': {
            const sc = st.screen || ctx.screen;
            if (!sc) add('error', where, `${def.label}: needs a screen here`);
            else if (!screens.has(sc)) add('error', where, `${def.label}: no screen "${sc}"`);
            else if (!thingOn(sc, st.id)) add('error', where, `${def.label}: "${st.id}" is not an interactable of ${sc}`);
            break; }
          case 'clearCell': if (!(st.col >= 1 && st.col <= 20 && st.row >= 1 && st.row <= 8)) add('error', where, 'Blank map cell: off the map'); break;
          case 'store': if (!(st.col >= 1 && st.col <= 20 && st.row >= 1 && st.row <= 8)) add('error', where, 'Set return spot: off the map'); break;
          case 'refresh': if (!ctx.screen) add('warn', where, 'Re-run enter script only does something inside a screen'); break;
          case 'reveal': (st.steps || []).forEach((s2) => { if (s2.art && !art[s2.art]) add('error', where, `Reveal: no art named "${s2.art}"`); }); break;
          case 'check': if (!P.ABILITIES.includes(st.ability)) add('error', where, 'Ability check: unknown ability'); break;
        }
      });
    });
    // screens in the logic that do not exist; map interactables wired to nothing
    for (const sn of Object.keys(l.screens || {})) if (!screens.has(sn)) add('warn', `screen ${sn}`, 'has scripts but is not a screen in this project');
    screens.forEach((s, sn) => s.interactables.forEach((t) => {
      const a = t.action;
      if (a && a.type === 'call' && a.call_label && !routines[a.call_label]) add('warn', `${sn} › ${t.label}`, `calls routine "${a.call_label}", which does not exist`);
      if (a && a.type === 'exit' && a.exit_code === 'ec_encounter') { const id = String(a.exit_id).replace(/^encounter_id_/, ''); if (!enc[id]) add('warn', `${sn} › ${t.label}`, `starts encounter "${id}", which does not exist`); }
      if (a && a.type === 'exit' && a.exit_code === 'ec_door') { const id = String(a.exit_id).replace(/^screen_id_/, ''); if (id && !rooms.has(id)) add('warn', `${sn} › ${t.label}`, `exits to "${id}", which is not a screen or scene`); }
      if (!a && !((l.screens[sn] || {}).things || {})[t.label]) add('warn', `${sn} › ${t.label}`, 'has no action and no script, so nothing happens');
    }));
    // encounters
    for (const [n, e] of Object.entries(enc)) {
      if (!(e.enemies || []).length) add('warn', `encounter ${n}`, 'has no enemies');
      if ((e.enemies || []).length > 4) add('error', `encounter ${n}`, 'at most 4 enemies fit on screen');
      (e.enemies || []).forEach((m, i) => {
        if (m.kind) { if (!P.MONSTER_KINDS.includes(m.kind)) add('error', `encounter ${n}`, `enemy ${i + 1}: unknown kind "${m.kind}"`); }
        else if (!Array.isArray(m.stats) || m.stats.length !== 6) add('error', `encounter ${n}`, `enemy ${i + 1}: needs a kind, or 6 stats and a class`);
        else if (!P.PLAYER_CLASSES.includes(m.class)) add('error', `encounter ${n}`, `enemy ${i + 1}: unknown class "${m.class}"`);
      });
    }
    return out;
  };

  // ---- custom content storage + live application to the game ---------------
  const SCREENS_OBJ = root.SCREENS || (root.SCREENS = {});
  const LOGIC_OBJ = root.LOGIC || (root.LOGIC = {});
  // ---- per-adventure storage ------------------------------------------------
  // The Baldur's Gate demo keeps its original localStorage keys; every other adventure uses dd.<id>.*
  const keys = (id) => (id === 'bg3'
    ? { proj: 'mol.customProject', logic: 'mol.customLogic', use: 'mol.useCustom' }
    : { proj: `dd.${id}.project`, logic: `dd.${id}.logic`, use: `dd.${id}.use` });
  const ls = (f, dflt = null) => { try { return f(); } catch (e) { return dflt; } };
  P.storedCustom = (id = 'bg3') => ls(() => localStorage.getItem(keys(id).proj));
  P.storedLogic = (id = 'bg3') => ls(() => localStorage.getItem(keys(id).logic));
  P.saveCustom = (p, l, id = 'bg3') => { localStorage.setItem(keys(id).proj, P.serialize(p)); if (l) localStorage.setItem(keys(id).logic, P.serializeLogic(l)); };
  P.clearCustom = (id = 'bg3') => { const k = keys(id); [k.proj, k.logic, k.use].forEach((x) => localStorage.removeItem(x)); };
  // adventures you made yourself have no "original": they always use what is stored
  const isUser = (id) => !!(Adventures.find((a) => a.id === id) || {}).user;
  P.usingCustom = (id = 'bg3') => ls(() => !!P.storedCustom(id) && (isUser(id) || localStorage.getItem(keys(id).use) === '1'), false);
  P.setUseCustom = (on, id = 'bg3') => { ls(() => localStorage.setItem(keys(id).use, on ? '1' : '0')); P.apply(id); };

  // ---- adventures you create in the editor ----------------------------------
  const UA_KEY = 'dd.userAdventures';
  P.userAdventures = () => ls(() => JSON.parse(localStorage.getItem(UA_KEY) || '[]'), []);
  P.saveUserAdventure = (meta) => {
    const list = P.userAdventures().filter((m) => m.id !== meta.id); list.push(meta);
    localStorage.setItem(UA_KEY, JSON.stringify(list)); P.syncAdventures();
  };
  P.deleteUserAdventure = (id) => {
    localStorage.setItem(UA_KEY, JSON.stringify(P.userAdventures().filter((m) => m.id !== id)));
    P.clearCustom(id); P.syncAdventures();
  };
  // keep the global Adventures list = built-ins + the user's own
  P.syncAdventures = () => {
    for (let i = Adventures.length - 1; i >= 0; i--) if (Adventures[i].user) Adventures.splice(i, 1);
    P.userAdventures().forEach((m) => {
      let start = m.start;
      try { start = (P.parse(P.storedCustom(m.id)).screens.find((x) => !x.is_custom) || {}).name || start; } catch (e) { /* keep meta */ }
      Adventures.push({ id: m.id, name: m.name, short: m.name, blurb: m.blurb || 'Made in the Level Editor', start, setup: 'create', startLevel: 1, user: true });
    });
  };
  P.slug = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || 'adventure';
  // a header for a project made of bare screens (the built-in adventures other than Baldur's Gate)
  P.wrapProject = (screens, name) => ({ ...P.original(), name: name || 'adventure', screens: clone(screens) });
  // a blank slate: one empty room, no story
  P.blankProject = (name) => ({ ...P.original(), name: P.slug(name), screens: [{ ...P.blankScreen('start'), title: 'Start', init: true }] });
  // an adventure's original (built-in) content as {project, logic}, or a blank slate for ones without any
  P.builtin = (id) => {
    const adv = Adventures.find((a) => a.id === id);
    if (!adv || id === 'bg3') return { project: P.original(), logic: P.originalLogic() };
    if (adv.content) { const c = adv.content(), l = P.emptyLogic(); P.mergeLogic(l, c.logic); return { project: P.wrapProject(c.project.screens, adv.name), logic: l }; }
    return { project: P.blankProject(adv.name), logic: P.emptyLogic() };
  };
  // Replace the contents of the global SCREENS and LOGIC with an adventure's content: the editor's saved copy if there is
  // one in use, otherwise the built-in.
  P.currentAdventure = 'bg3';
  P.apply = (adventure) => {
    P.syncAdventures();
    const adv = Adventures.get(adventure || P.currentAdventure);
    P.currentAdventure = adv.id;
    let { project: proj, logic } = P.builtin(adv.id);
    if (P.usingCustom(adv.id)) {
      try { proj = P.parse(P.storedCustom(adv.id)); } catch (e) { /* fall back to the built-in */ }
      try { if (P.storedLogic(adv.id)) logic = P.parseLogic(P.storedLogic(adv.id)); } catch (e) { /* fall back */ }
    }
    for (const k of Object.keys(SCREENS_OBJ)) delete SCREENS_OBJ[k];
    Object.assign(SCREENS_OBJ, P.toRuntime(proj));
    for (const k of Object.keys(LOGIC_OBJ)) delete LOGIC_OBJ[k];
    Object.assign(LOGIC_OBJ, logic);
  };
  // add the parts of `extra` that `base` lacks (by name); flags are unioned. Returns the names added.
  P.mergeLogic = (base, extra) => {
    const added = [];
    for (const k of ['screens', 'routines', 'encounters', 'scenes', 'art']) {
      base[k] = base[k] || {};
      for (const [n, v] of Object.entries(extra[k] || {})) if (!base[k][n]) { base[k][n] = JSON.parse(JSON.stringify(v)); added.push(n); }
    }
    base.flags = base.flags || [];
    (extra.flags || []).forEach((f) => { if (!base.flags.includes(f)) base.flags.push(f); });
    return added;
  };
  // append the tutorial screens + logic to a project/logic pair (used by the editor's "Add tutorial")
  P.addTutorial = (proj, logic) => {
    const have = new Set(proj.screens.map((s) => s.name)), added = [];
    JSON.parse(JSON.stringify(DDE_TUTORIAL.project.screens)).forEach((s) => { if (!have.has(s.name)) { proj.screens.push(s); added.push(s.name); } });
    P.mergeLogic(logic, DDE_TUTORIAL.logic);
    return added;
  };

  root.Project = P;
  P.apply('bg3');
})(window);
