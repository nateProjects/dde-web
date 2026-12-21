// Run: node tests/project.test.js — format round-trip + validation for the editor's project module.
const assert = require('assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
ctx.window = ctx; vm.createContext(ctx);
// data.js declares consts; expose them on the context object
vm.runInContext(fs.readFileSync(path.join(root, 'js/data.js'), 'utf8') + '\nthis.DDE_PROJECT = DDE_PROJECT; this.DDE_STRINGS = DDE_STRINGS;', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/logic.js'), 'utf8') + '\nthis.DDE_LOGIC = DDE_LOGIC;', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/tutorial.js'), 'utf8') + '\nthis.DDE_TUTORIAL = DDE_TUTORIAL;', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/castle.js'), 'utf8') + '\nthis.DDE_CASTLE = DDE_CASTLE;', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/adventures.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/project.js'), 'utf8'), ctx);
const P = ctx.Project;

// 1. serialise -> parse is lossless for the real project (semantic equality, ignoring omitted nulls)
const orig = P.original();
const again = P.parse(P.serialize(orig));
assert.deepStrictEqual(JSON.parse(JSON.stringify(P.normalize(again))), JSON.parse(JSON.stringify(P.normalize(orig))));
// ...and normalising doesn't drop anything the original had
orig.screens.forEach((s, i) => {
  const n = P.normalize(orig).screens[i];
  assert.deepStrictEqual(n.name, s.name);
  if (s.is_custom) return;
  assert.deepStrictEqual(n.background, s.background);
  assert.deepStrictEqual(n.start_location, s.start_location);
  assert.strictEqual(n.interactables.length, s.interactables.length);
  s.interactables.forEach((t, j) => assert.deepStrictEqual(n.interactables[j], t, `${s.name}/${t.label}`));
});

// 2. the original project is valid (only the design-intended warnings)
const issues = P.validate(orig);
assert.strictEqual(issues.filter((i) => i.level === 'error').length, 0);

// 3. runtime conversion: structure the game relies on
const rt = JSON.parse(JSON.stringify(P.toRuntime(orig)));
assert.deepStrictEqual(Object.keys(rt), ['nautiloid_bridge', 'crash_site', 'emerald_grove_environs', 'blighted_village', 'goblin_camp', 'emerald_grove', 'underdark']);
const nav = rt.nautiloid_bridge.things[0];
assert.strictEqual(nav.prompt, 'Transponder'); assert.deepStrictEqual(nav.go, { code: 'room', to: 'cs_crash', store: null });
const zh = rt.nautiloid_bridge.things[3];
assert.deepStrictEqual(zh.go, { code: 'fight', to: 'nautiloid_zhalk', store: [7, 4] });
assert.strictEqual(rt.nautiloid_bridge.things[1].trigger, true);
assert.strictEqual(rt.nautiloid_bridge.things[1].call, 'dialog_mindflayer_captain');

// 4. validation catches the mistakes the Python loader rejects
const bad = P.original();
const s0 = bad.screens.find((s) => !s.is_custom);
s0.title = 'x'.repeat(21); s0.background[1] = s0.background[1] + 'X'; s0.background[2] = s0.background[2].slice(0, 5) + '\u0001' + s0.background[2].slice(6);
s0.interactables.push(...Array.from({ length: 8 }, (_, i) => P.blankThing('t' + i)));
s0.interactables[1].label = s0.interactables[0].label;
const msgs = P.validate(bad).filter((i) => i.level === 'error').map((i) => i.msg).join(' | ');
for (const frag of ['title is too long', 'columns', 'unmapped character', 'too many interactables', 'duplicate label']) assert(msgs.includes(frag), frag + ' not reported: ' + msgs);

// 5. story logic: ships valid, round-trips, and validation catches broken scripts
const L = P.originalLogic();
assert.strictEqual(P.validateLogic(P.original(), L).length, 0);
const L2 = P.parseLogic(P.serializeLogic(L));
assert.strictEqual(JSON.stringify(L2), JSON.stringify(L));
assert(P.isLogicText(P.serializeLogic(L)) && !P.isLogicText(P.serialize(P.original())));
const badL = P.originalLogic();
badL.routines.broken = [{ do: 'go', room: 'nowhere' }, { do: 'fight', encounter: 'nope' }, { do: 'call', routine: 'nada' }, { do: 'wibble' }];
badL.encounters.huge = { enemies: Array.from({ length: 5 }, () => ({ kind: 'goblin' })), win: [] };
const lm = P.validateLogic(P.original(), badL).filter((i) => i.level === 'error').map((i) => i.msg).join(' | ');
for (const frag of ['nowhere', 'nope', 'nada', 'unknown statement']) assert(lm.includes(frag), frag + ' not reported: ' + lm);

// 6. tutorial content is valid and can be appended to a project without clashing
const tp = P.original(), tl = P.originalLogic();
assert.strictEqual(P.addTutorial(tp, tl).length, 2);
assert.strictEqual(P.addTutorial(tp, tl).length, 0);
const tiss = [...P.validate(tp), ...P.validateLogic(tp, tl)].filter((i) => i.level === 'error');
assert.strictEqual(tiss.length, 0, JSON.stringify(tiss));
assert.strictEqual(P.validateLogic(tp, tl).filter((i) => /tut_/.test(i.where)).length, 0);

// 6b. the Castle of Madness adventure validates as a project + logic
{
  const cp = { ...P.original(), screens: JSON.parse(JSON.stringify(ctx.DDE_CASTLE.project.screens)) };
  const cl = P.emptyLogic(); P.mergeLogic(cl, ctx.DDE_CASTLE.logic);
  const ci = [...P.validate(cp), ...P.validateLogic(cp, cl)].filter((i) => i.level === 'error');
  assert.strictEqual(ci.length, 0, JSON.stringify(ci));
  const cw = [...P.validate(cp), ...P.validateLogic(cp, cl)].filter((i) => i.level === 'warn');
  assert.strictEqual(cw.length, 0, JSON.stringify(cw));
}

// 7. adventures: each one loads in isolation and every start point exists
for (const a of ctx.Adventures) {
  P.apply(a.id);
  assert(ctx.SCREENS[a.start] || ctx.LOGIC.scenes[a.start], a.id + ': start "' + a.start + '" missing');
  assert.strictEqual(Object.keys(ctx.SCREENS).some((k) => k.startsWith('tut_')), a.id === 'tutorial', a.id + ' content leaked');
}
P.apply('bg3');

// 8. per-adventure storage: your own adventures and edited copies of built-ins are kept separately
{
  const mem = new Map();
  const saved = ctx.localStorage;
  ctx.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const blank = P.blankProject('My Quest');
  assert.strictEqual(blank.screens.length, 1);
  assert.strictEqual(P.validate(blank).filter((i) => i.level === 'error').length, 0);
  P.saveCustom(blank, P.emptyLogic(), 'my_quest'); P.saveUserAdventure({ id: 'my_quest', name: 'My Quest' });
  assert(ctx.Adventures.some((a) => a.id === 'my_quest' && a.user && a.start === 'start'));
  P.apply('my_quest'); assert(ctx.SCREENS.start && !ctx.SCREENS.tut_workshop);
  // edit a built-in: only that adventure changes, and only while "use custom" is on
  const castle = P.builtin('castle'); castle.project.screens[0].title = 'Edited Vale';
  P.saveCustom(castle.project, castle.logic, 'castle');
  P.apply('castle'); assert.strictEqual(ctx.SCREENS.vale.title, 'The Frozen Vale');
  P.setUseCustom(true, 'castle'); assert.strictEqual(ctx.SCREENS.vale.title, 'Edited Vale');
  P.setUseCustom(false, 'castle'); assert.strictEqual(ctx.SCREENS.vale.title, 'The Frozen Vale');
  P.apply('bg3'); assert(ctx.SCREENS.crash_site);
  assert(mem.has('dd.castle.project') && !mem.has('mol.customProject'));
  P.deleteUserAdventure('my_quest'); assert(!ctx.Adventures.some((a) => a.id === 'my_quest') && !mem.has('dd.my_quest.project'));
  ctx.localStorage = saved;
}

console.log('project: all tests passed');
