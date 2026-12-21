// Mol (web) — Act 1 of the Baldur's Gate 3 "demake", ported from the Z80/8085 original.
// This file is the game ENGINE: state, exploration, party, XP and a small script interpreter.
// The story itself (dialogs, flags, encounters, cutscenes, per-screen rules) is DATA in js/logic.js
// (format "mol-logic", edited with editor.html), ported one for one from the original sources (src/acts/bg31/**).
(function (root) {
  'use strict';
  const { el } = UI;
  const X = UI.x;

  // ---------------------------------------------------------------- state --
  let S = null;

  function newState() {
    const screens = {};
    for (const [name, v] of Object.entries(SCREENS)) {
      screens[name] = {
        name, title: v.title, start: [...v.start],
        bg: v.bg.map((r) => [...r]),
        things: v.things.map((t) => ({ ...t, on: true })),
      };
    }
    return {
      party: [], size: 0, level: 1, xp: 0, gold: 0, loot: [],
      usingOrigin: false, originId: null,
      f: Object.fromEntries((LOGIC.flags || []).map((k) => [k, false])),   // story flags (any name may be set by scripts)
      screens, lastRoom: null, quit: false,
    };
  }
  const isPC = (id) => S.usingOrigin && S.originId === id;
  const hasChar = (id) => isPC(id) || !!S.f['recruited_' + id];

  // ------------------------------------------------------- party / xp ------
  function recruit(id) {
    if (S.size >= 4) return false;
    const o = R.ORIGIN.find((x) => x.id === id).ch;
    const ch = R.clone(o); ch.level = S.level;
    S.party[S.size++] = ch;
    return true;
  }
  // Adds XP; returns true if the party gained a level. XP is one byte in the original (cap 255).
  function addXp(n) {
    S.xp = Math.min(255, S.xp + n);
    const lvl = R.levelForXp(S.xp);
    if (lvl === S.level) return false;
    S.level = lvl; S.party.forEach((p) => { p.level = lvl; });
    return true;
  }
  // XP award inside the exploration side panel
  async function awardXpInline(n) {
    if (addXp(n)) await UI.say(`Party attains lvl ${S.level}`);
  }
  async function victory(xp) {
    const lines = [];
    if (xp) lines.push(`+${xp} XP`);
    if (xp && addXp(xp)) lines.push(`Party attains lvl ${S.level}`);
    await UI.page(['Victory!'], { cls: 'victory', after: lines });
  }
  async function fight(foes) {
    S.party.forEach((p) => { p.level = S.level; });
    const won = await Battle.run(S.party.slice(0, S.size), foes);
    if (!won) S.quit = true;
    return won;
  }

  // ------------------------------------------------------ screen helpers --
  // Custom maps (from the editor) may lack things the story scripts expect, so these tolerate missing ids.
  const thingOf = (sc, id) => sc && sc.things.find((t) => t.id === id) || { id, col: 0, row: 0, on: false, missing: true };
  function clearCell(sc, col, row) { if (sc && sc.bg[row - 1] && sc.bg[row - 1][col - 1] !== undefined) sc.bg[row - 1][col - 1] = ' '; }
  function clearThing(sc, id) { const t = thingOf(sc, id); clearCell(sc, t.col, t.row); t.on = false; }
  const room = (to) => ({ code: 'room', to });
  const encounter = (to) => ({ code: 'fight', to });

  // ---------------------------------------------------------- script engine --
  // A script is an array of statements (see Project.STMT). Running one returns an "exit" ({code:'room'|'fight'|'end', to})
  // as soon as a statement leaves the script (go / fight / endGame), otherwise undefined.
  //   ctx.mode  'explore' (side panel is on screen) | 'page' (full-screen pages)
  //   ctx.sc    the screen the script belongs to (for store/hide/refresh), ctx.win/xp for encounter win scripts
  function evalCond(c) {
    if (!c) return true;
    if ('flag' in c) return !!S.f[c.flag];
    if ('not' in c) return !evalCond(c.not);
    if ('all' in c) return c.all.every(evalCond);
    if ('any' in c) return c.any.some(evalCond);
    if ('has' in c) return hasChar(c.has);
    if ('isPC' in c) return isPC(c.isPC);
    if ('partyFull' in c) return (S.size >= 4) === (c.partyFull !== false);
    if ('xpAtLeast' in c) return S.xp >= c.xpAtLeast;
    return false;
  }

  // {gold} and {loot} in any story text show the party's treasure haul
  const fmt = (t) => String(t).replace(/\{gold\}/g, S.gold).replace(/\{loot\}/g, S.loot.length ? S.loot.join(' · ') : 'nothing');
  const tell = (text, ctx) => (ctx.mode === 'explore' ? UI.say(fmt(text)) : UI.page([fmt(text)]));
  async function askMenu(text, items, ctx) {
    if (ctx.mode === 'explore') return UI.ask(text, items);
    const s = UI.reset('page'); const box = el('div', 'page'); if (text) box.append(el('p', '', text)); s.append(box);
    return UI.menu(items, { host: box });
  }
  const screenFor = (st, ctx) => S.screens[st.screen || (ctx.sc && ctx.sc.name)];

  async function runScript(list, ctx) {
    if (!Array.isArray(list)) return undefined;
    ctx.depth = ctx.depth || 0;
    for (const st of list) {
      if (S.quit) return { code: 'end' };
      const out = await exec(st, ctx);
      if (out) return out;
    }
    return undefined;
  }

  async function exec(st, ctx) {
    switch (st.do) {
      case 'say': await tell(st.text || '', ctx); return;
      case 'page': await UI.page((st.text || ['']).map(fmt), { cls: st.style || '' }); if (ctx.restore) ctx.restore(); return;
      case 'reveal': {
        const box = await UI.page([], { wait: false });
        for (const step of st.steps || []) {
          if (step.art) box.append(Object.assign(el('pre', 'art'), { textContent: ((LOGIC.art || {})[step.art] || []).join('\n') }));
          else box.append(el('p', '', step.text || ''));
          await UI.anyKey();
        }
        if (ctx.restore) ctx.restore();
        return;
      }
      case 'ask': {
        const open = (st.choices || []).map((c, i) => [c, i]).filter(([c]) => evalCond(c.if));
        if (!open.length) return;
        const pick = await askMenu(st.text || '', open.map(([c, i]) => ({ value: i, label: c.label || '...' })), ctx);
        return runScript(st.choices[pick].then, ctx);
      }
      case 'if': return runScript(evalCond(st.cond) ? st.then : st.else, ctx);
      case 'check': {
        let ok;
        if (ctx.mode === 'explore') ok = await UI.skillCheck(S.party[0], st.ability, st.dc);
        else {
          const r = R.abilityCheck(S.party[0], st.ability); ok = r.total >= st.dc;
          await UI.page([`${R.ABILITY_NAMES[st.ability]} check (DC ${st.dc})`, `${S.party[0].name} rolls ${r.roll} ${R.fmtMod(r.mod)} = ${r.total}`, ok ? 'Success!' : 'Failed.']);
        }
        return runScript(ok ? st.success : st.fail, ctx);
      }
      case 'set': S.f[st.flag] = st.value !== false; return;
      case 'xp': {
        const n = Number(st.amount) || 0;
        if (ctx.win) ctx.xp = (ctx.xp || 0) + n;          // reported on the victory page
        else if (addXp(n)) await tell(`Party attains lvl ${S.level}`, ctx);
        return;
      }
      case 'gold': S.gold += Number(st.amount) || 0; if (st.item) S.loot.push(`${st.item} (${st.amount} gp)`); return;
      case 'recruit': if (S.size < 4) recruit(st.who); S.f['recruited_' + st.who] = true; return;
      case 'go': if (st.store && ctx.sc) ctx.sc.start = [...st.store]; return room(st.room);
      case 'fight': return encounter(st.encounter);
      case 'store': if (ctx.sc) ctx.sc.start = [st.col, st.row]; return;
      case 'hideThing': { const sc = screenFor(st, ctx); if (sc) clearThing(sc, st.id); return; }
      case 'disableThing': { const sc = screenFor(st, ctx); if (sc) thingOf(sc, st.id).on = false; return; }
      case 'enableThing': { const sc = screenFor(st, ctx); if (sc) thingOf(sc, st.id).on = true; return; }
      case 'clearCell': { const sc = screenFor(st, ctx); if (sc) clearCell(sc, st.col, st.row); return; }
      case 'refresh': {
        if (ctx.sc) await runScript(((LOGIC.screens || {})[ctx.sc.name] || {}).enter, { ...ctx, mode: 'page' });
        if (ctx.redraw) ctx.redraw();
        return;
      }
      case 'call': {
        if ((ctx.depth || 0) > 20) { console.warn('routine nesting too deep:', st.routine); return; }
        return runScript((LOGIC.routines || {})[st.routine], { ...ctx, depth: (ctx.depth || 0) + 1 });
      }
      case 'endGame': S.quit = true; return { code: 'end' };
      default: console.warn('unknown script statement', st);
    }
  }

  // ---------------------------------------------------------- encounters ---
  function makeEnemy(m) {
    if (m.kind) return R.makeMonster(m.kind, m.level || 1, m.name);
    return R.makePlayer(m.name || 'Enemy', m.stats, m.race || 'human', m.class || 'fighter', m.level || 1);
  }
  // Fight an encounter, then run its win script (flags, XP) and show the victory page. Returns an exit or undefined.
  async function runEncounter(id) {
    const e = (LOGIC.encounters || {})[id];
    if (!e) { await UI.page([`There is no encounter called “${id}” in the current content.`]); return undefined; }
    if (!(await fight((e.enemies || []).slice(0, 4).map(makeEnemy)))) return undefined;
    const ctx = { mode: 'page', win: true, xp: 0, sc: S.screens[S.lastRoom] };
    const out = await runScript(e.win, ctx);
    await victory(ctx.xp);
    return out;
  }

  // --------------------------------------------------------- exploration ---
  const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  async function pauseMenu() {
    const pick = await UI.ask('Pause', [
      { value: 'resume', label: 'Resume' }, { value: 'party', label: 'Party' }, { value: 'exit', label: 'Exit Game' },
    ]);
    if (pick === 'party') await partyMenu();
    if (pick === 'exit') {
      const sure = await UI.ask('Quit to the title screen? Progress is not saved.', [{ value: false, label: 'Keep playing' }, { value: true, label: 'Quit' }]);
      if (sure) S.quit = true;
    }
    return pick;
  }
  async function partyMenu() {
    for (;;) {
      const s = UI.reset('menu');
      const box = el('div', 'page'); box.append(el('h2', '', 'Party'));
      s.append(box);
      const items = S.party.slice(0, S.size).map((c, i) => ({ value: i, label: c.name, hint: `L${c.level} ${R.className(c)}` }));
      items.push({ value: -1, label: 'Back' });
      const pick = await UI.menu(items, { host: box, cancel: true });
      if (pick == null || pick < 0) return;
      await UI.sheet(S.party[pick]);
    }
  }

  async function exploreRoom(name) {
    const sc = S.screens[name];
    const rules = (LOGIC.screens || {})[name] || {};
    if (rules.enter) await runScript(rules.enter, { mode: 'page', sc });
    let av = [...sc.start], near = null;
    S.room = name;

    const begin = () => { UI.exploreBegin(sc.title); draw(); UI.setPrompt(near && near.prompt); };
    const draw = () => UI.drawMap(name, sc.bg.map((r) => r.join('')), av, near ? [near.col, near.row] : null);
    const at = (t, c, r) => t.on && t.col === c && t.row === r;
    const adjacent = () => {            // same search order as the engine: up, down, left, right
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        const t = sc.things.find((q) => !q.trigger && at(q, av[0] + dx, av[1] + dy));
        if (t) return t;
      }
      return null;
    };
    const refreshNear = () => { near = adjacent(); UI.setPrompt(near && near.prompt); draw(); };

    const interact = async (t) => {
      const ctx = { mode: 'explore', sc, redraw: () => refreshNear(), restore: () => begin() };
      if (t.go) { if (t.go.store) sc.start = [...t.go.store]; return t.go.code === 'room' ? room(t.go.to) : encounter(t.go.to); }
      if (t.call) return runScript((LOGIC.routines || {})[t.call], ctx);
      return runScript((rules.things || {})[t.id], ctx);
    };

    S.pos = av;
    near = adjacent();          // returning from a fight/door you may already be standing next to something
    begin();
    for (;;) {
      const ev = await UI.Input.next();
      if (ev.t !== 'key') continue;
      if (S.quit) return null;
      if (STEP[ev.k]) {
        const nx = av[0] + STEP[ev.k][0], ny = av[1] + STEP[ev.k][1];
        if (nx < 1 || nx > 20 || ny < 1 || ny > 8 || sc.bg[ny - 1][nx - 1] !== ' ') continue;
        av = [nx, ny]; S.pos = av;
        UI.msgClear();
        const trig = sc.things.find((t) => t.trigger && at(t, nx, ny));
        if (trig) {
          near = trig; draw();
          const out = await interact(trig);
          if (out) return out;
          if (S.quit) return null;
          refreshNear();
        } else refreshNear();
      } else if (ev.k === 'ok') {
        if (!near) continue;
        const out = await interact(near);
        if (out) return out;
        if (S.quit) return null;
        refreshNear();
      } else if (ev.k === 'back') {
        await pauseMenu();
        if (S.quit) return null;
        begin();
      }
    }
  }

  async function enterRoom(name) {
    if ((LOGIC.scenes || {})[name]) return runScript(LOGIC.scenes[name], { mode: 'page' });
    return exploreRoom(name);
  }
  const roomExists = (name) => !!((LOGIC.scenes || {})[name] || S.screens[name]);

  async function runGame(startAt) {
    let exit = room(startAt || 'cs_opening');
    while (exit && !S.quit) {
      if (exit.code === 'room') {
        if (!roomExists(exit.to)) {
          // only reachable with custom content: an exit pointing at a screen or scene that does not exist
          await UI.page([`This exit leads to “${exit.to}”, which doesn’t exist in the current content.`]);
          if (!S.lastRoom || !roomExists(S.lastRoom) || S.lastRoom === exit.to) break;
          exit = room(S.lastRoom); continue;
        }
        S.lastRoom = exit.to; exit = await enterRoom(exit.to);
      } else if (exit.code === 'fight') {
        const out = await runEncounter(exit.to);
        exit = out || room(S.lastRoom);        // a win script may send you elsewhere ("go") or end the game
      } else break;
    }
  }

  // Straight into a screen with the whole party: used by the editor's "Play" button (?play=<screen>).
  async function playScreen(name, adv) {
    S = newState();
    if (adv && adv.heroes) {                       // adventures with their own cast: first hero (+ henchman) at the start level
      S.level = adv.startLevel || 1; S.xp = S.level > 1 ? R.XP_SCALE[S.level - 2] : 0;
      const mk = (h) => R.makePlayer(h.name, h.stats, h.race, h.cls, S.level);
      S.party[S.size++] = mk(adv.heroes[0]); S.usingOrigin = true; S.originId = adv.heroes[0].id;
      if (adv.henchman) { S.party[S.size++] = mk(adv.henchman); S.f['recruited_' + adv.henchman.id] = true; }
    } else R.ORIGIN.forEach((o) => { recruit(o.id); S.f['recruited_' + o.id] = true; });
    await runGame(name);
  }

  // --------------------------------------------------- character creation ---
  async function abilityScreen() {
    const roll = () => R.ABILITIES.map(() => R.roll(3, 6));  // 3d6 each, as the original does
    let scores = roll(), pool = 0, row = 0;
    const s = UI.reset('menu');
    const box = el('div', 'page roller');
    box.append(el('h2', '', 'Roll Abilities'));
    const list = el('div', 'rows'), foot = el('div', 'foot');
    box.append(list, foot); s.append(box);
    const labels = [...R.ABILITIES.map((a) => R.ABILITY_NAMES[a]), 'Re-roll', 'Done'];
    const paint = () => {
      list.replaceChildren(...labels.map((lb, i) => {
        const r = el('div', 'row' + (i === row ? ' sel' : ''));
        r.append(el('span', 'lbl', lb));
        if (i < 6) {
          r.append(el('span', 'val', '◂ ' + String(scores[i]).padStart(2, ' ') + ' ▸'), el('span', 'mod', R.fmtMod(R.mod(scores[i]))));
          r.querySelector('.val').addEventListener('click', (e) => {
            e.stopPropagation(); row = i;
            const rect = e.target.getBoundingClientRect();
            UI.Input.emit({ t: 'key', k: e.clientX < rect.left + rect.width / 2 ? 'left' : 'right' });
          });
        }
        r.addEventListener('click', (e) => { e.stopPropagation(); if (i >= 6) { row = i; UI.Input.emit({ t: 'key', k: 'ok' }); } else { row = i; paint(); } });
        return r;
      }));
      const total = scores.reduce((a, b) => a + b, 0);
      foot.textContent = `Total ${total}  ·  points to place: ${pool}  ·  ← → moves points between abilities`;
    };
    paint();
    for (;;) {
      const ev = await UI.Input.next();
      if (ev.t !== 'key') continue;
      if (ev.k === 'up') row = (row + 7) % 8;
      else if (ev.k === 'down') row = (row + 1) % 8;
      else if (ev.k === 'left' && row < 6 && scores[row] > 3) { scores[row]--; pool++; }
      else if (ev.k === 'right' && row < 6 && pool > 0 && scores[row] < 18) { scores[row]++; pool--; }
      else if (ev.k === 'ok' && row === 6) { scores = roll(); pool = 0; }
      else if (ev.k === 'ok' && row === 7) { if (pool === 0) return scores; foot.textContent = 'Place your remaining points first.'; continue; }
      paint();
    }
  }

  async function askName(prompt) {
    const s = UI.reset('menu');
    const box = el('div', 'page'); box.append(el('h2', '', prompt));
    const inp = el('input', 'name'); inp.maxLength = 10; inp.placeholder = 'Name'; inp.autocomplete = 'off'; inp.spellcheck = false;
    const ok = el('button', 'btn', 'Begin'); ok.type = 'button';
    box.append(inp, ok); s.append(box); inp.focus();
    return new Promise((res) => {
      const done = () => res(inp.value.trim() || 'Adventurer');
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); });
      ok.addEventListener('click', (e) => { e.stopPropagation(); done(); });
    });
  }

  async function pickFrom(title, items) {
    const s = UI.reset('menu'); const box = el('div', 'page'); box.append(el('h2', '', title)); s.append(box);
    return UI.menu(items, { host: box, cancel: true });
  }

  async function createCharacter() {
    const scores = await abilityScreen();
    const race = await pickFrom('Choose Race', R.RACES.filter((r) => !['monster', 'githyanki'].includes(r[0])).map((r) => ({ value: r[0], label: r[1] })));
    if (race == null) return null;
    const cls = await pickFrom('Choose Class', R.PLAYER_CLASSES.map((c) => ({ value: c, label: R.CLASSES[c].name, hint: R.CLASSES[c].gear })));
    if (cls == null) return null;
    const name = await askName('Name your character');
    return R.makePlayer(name, scores, race, cls, 1);
  }

  async function newGame() {
    for (;;) {
      const s = UI.reset('menu');
      const box = el('div', 'page'); box.append(el('h2', '', 'New Game')); s.append(box);
      const pick = await UI.menu([
        { value: 'create', label: 'Create Character' }, { value: 'origin', label: 'Choose Origin Character' },
      ], { host: box, cancel: true });
      if (pick == null) return false;
      S = newState();
      if (pick === 'create') {
        const ch = await createCharacter();
        if (!ch) continue;
        S.party[0] = ch; S.size = 1;
      } else {
        const s2 = UI.reset('menu');
        const box2 = el('div', 'page'); box2.append(el('h2', '', 'Choose Origin Character'));
        const info = el('div', 'info');
        box2.append(info); s2.append(box2);
        const items = R.ORIGIN.map((o) => ({ value: o.id, label: o.ch.name, hint: `${R.raceName(o.ch.race)} ${R.className(o.ch)}`, ch: o.ch }));
        const id = await UI.menu(items, {
          host: box2, cancel: true,
          onHighlight: (it) => info.replaceChildren(UI.statBlock(it.ch)),
        });
        if (id == null) continue;
        S.usingOrigin = true; S.originId = id;
        recruit(id);
      }
      return true;
    }
  }

  // ------------------------------------------------------------- title -----
  async function about() {
    await UI.page([
      'Dungeon Delver is a browser engine for tile-based dungeon adventures, with a built-in editor for maps, encounters and story logic. It is a web port of AJ Bowen’s Dungeon Delver Engine (ajbowen249/dungeon-delver-engine).',
      'The Baldur’s Gate: Act 1 Demo is a web port of “Mol”, AJ Bowen’s TRS-80 Model 100 / ZX Spectrum demake of Baldur’s Gate 3: interactive fan art, not affiliated with Larian or Wizards of the Coast.',
      'The Castle of Madness is adapted from “Beyond the Vale of Madness” by J.C. Connors (1shotadventures.com), CC BY-NC 4.0: credit required, non-commercial use only. Artwork not included.',
      'Move: arrow keys or WASD · Select / interact: Enter or Space · Menu / cancel: Esc or Backspace. Touch and mouse work too.',
      'Walk up to people and things to Talk, Fight and so on. Bring a party, level up, and see how far Act 1 gets you.',
    ], { cls: 'about' });
  }

  // 5-row block font for the title logo
  const FONT = {
    D: ['███ ', '█  █', '█  █', '█  █', '███ '], U: ['█  █', '█  █', '█  █', '█  █', ' ██ '],
    N: ['█  █', '██ █', '█ ██', '█  █', '█  █'], G: [' ███', '█   ', '█ ██', '█  █', ' ███'],
    E: ['████', '█   ', '███ ', '█   ', '████'], O: [' ██ ', '█  █', '█  █', '█  █', ' ██ '],
    L: ['█   ', '█   ', '█   ', '█   ', '████'], V: ['█  █', '█  █', '█  █', ' ██ ', ' ██ '],
    R: ['███ ', '█  █', '███ ', '█ █ ', '█  █'],
  };
  const bigText = (word) => [0, 1, 2, 3, 4].map((r) => [...word].map((c) => FONT[c][r]).join(' ')).join('\n');

  // Ready-made heroes (adventure.heroes), plus an optional henchman: used by adventures that start at a set level.
  async function pregenSetup(adv) {
    const s = UI.reset('menu');
    const box = el('div', 'page'); box.append(el('h2', '', 'Choose Your Hero'));
    const info = el('div', 'info'); box.append(info); s.append(box);
    const mk = (h) => R.makePlayer(h.name, h.stats, h.race, h.cls, adv.startLevel || 1);
    const pick = await UI.menu(adv.heroes.map((h) => ({ value: h.id, label: h.name, hint: h.blurb, ch: mk(h) })), {
      host: box, cancel: true, onHighlight: (it) => info.replaceChildren(UI.statBlock(it.ch)),
    });
    if (pick == null) return false;
    const hero = adv.heroes.find((h) => h.id === pick);
    S = newState();
    S.level = adv.startLevel || 1; S.xp = S.level > 1 ? R.XP_SCALE[S.level - 2] : 0;
    S.party[0] = mk(hero); S.size = 1; S.usingOrigin = true; S.originId = hero.id;
    if (adv.henchman) {
      const h = adv.henchman;
      const s2 = UI.reset('menu'); const b2 = el('div', 'page');
      b2.append(el('h2', '', 'Henchman'), el('p', '', h.blurb)); s2.append(b2);
      const yes = await UI.menu([{ value: 1, label: `Bring ${h.name}` }, { value: 0, label: 'Go alone' }], { host: b2 });
      if (yes) { S.party[S.size++] = R.makePlayer(h.name, h.stats, h.race, h.cls, S.level); S.f['recruited_' + h.id] = true; }
    }
    return true;
  }

  async function startAdventure(adv) {
    Project.apply(adv.id);
    UI.brand = adv.short || adv.name;
    if (adv.setup === 'pregen') { if (await pregenSetup(adv)) await runGame(adv.start); }
    else if (adv.setup === 'party') await playScreen(adv.start, adv);
    else if (await newGame()) await runGame(adv.start);
    Project.apply('bg3'); UI.brand = null;
  }

  async function title() {
    const params = new URLSearchParams(location.search);
    const direct = params.get('play');
    if (direct) {
      // opened from the editor: play that one screen, then offer the way back
      Project.syncAdventures();
      const adv = Adventures.get(params.get('adv') || 'bg3');
      Project.apply(adv.id); UI.brand = adv.short || adv.name;
      if (SCREENS[direct]) await playScreen(direct, adv);
      else await UI.page([`There is no screen called “${direct}” in the current maps.`]);
    }
    for (;;) {
      const s = UI.reset('title');
      UI.brand = null; UI.setTitle('DUNGEON DELVER', '');
      const box = el('div', 'titlebox');
      box.append(el('pre', 'logo', bigText('DUNGEON') + '\n\n' + bigText('DELVER')));
      box.append(el('div', 'act', 'Choose an adventure'));
      s.append(box);
      Project.syncAdventures();
      const items = Adventures.map((a) => ({ value: 'adv:' + a.id, label: a.name, hint: a.blurb }));
      // built-in adventures you have edited get an original / custom switch (your own adventures always use your version)
      Adventures.filter((a) => !a.user && Project.storedCustom(a.id)).forEach((a) =>
        items.push({ value: 'maps:' + a.id, label: `${a.short || a.name} content`, hint: Project.usingCustom(a.id) ? 'custom (from editor)' : 'original' }));
      items.push({ value: 'editor', label: 'Level Editor', hint: 'make your own maps' }, { value: 'about', label: 'About & Controls' });
      const pick = await UI.menu(items, { host: box });
      if (pick === 'about') { await about(); continue; }
      if (pick === 'editor') { location.href = 'editor.html'; return; }
      if (pick.startsWith('maps:')) { const id = pick.slice(5); Project.setUseCustom(!Project.usingCustom(id), id); continue; }
      if (pick.startsWith('adv:')) await startAdventure(Adventures.get(pick.slice(4)));
    }
  }
  root.Mol = { start: title, _debug: () => S };
})(window);
