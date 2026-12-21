// Run: node tests/rules.test.js   — mirrors the original's src/acts/tests/main.asm XP tests, plus engine formulas.
const assert = require('assert');
const R = require('../js/rules.js');

// XP curve (thresholds 34/55/89/144/255)
assert.strictEqual(R.levelForXp(0), 1);
assert.strictEqual(R.levelForXp(33), 1);
assert.strictEqual(R.levelForXp(34), 2);
assert.strictEqual(R.levelForXp(64), 3);   // 34 + 30
assert.strictEqual(R.levelForXp(74), 3);
assert.strictEqual(R.levelForXp(89), 4);
assert.strictEqual(R.levelForXp(189), 5);
assert.strictEqual(R.levelForXp(255), 6);

// Story XP adds up the way the original's comments claim
assert.strictEqual(R.XP.generalKill, 30);
assert.strictEqual(R.XP.generalHelp, 19);
assert.strictEqual(R.XP.level2 + 3 * R.XP.generalKill + R.XP.groveParty, 144); // lvl 5 the peaceful way
assert.strictEqual(R.XP.allGoblinHelp + R.XP.groveKill, 89);

// modifiers
[[1, -5], [8, -1], [9, -1], [10, 0], [11, 0], [12, 1], [15, 2], [17, 3], [18, 4], [30, 10]].forEach(([s, m]) => assert.strictEqual(R.mod(s), m, 'mod ' + s));

// AC
const [laezel, shadow, gale, karlach] = R.ORIGIN.map((o) => o.ch);
assert.strictEqual(R.armorClass(laezel), 15);
assert.strictEqual(R.armorClass(shadow), 15);      // 14 + min(+1, 2)
assert.strictEqual(R.armorClass(gale), 11);        // 10 + dex 13 (+1)
assert.strictEqual(R.armorClass(karlach), 12);     // 11 + 1
assert.strictEqual(R.armorClass(R.makeMonster('hobgoblin')), 18);

// HP (player: CON score + hit die at level 1)
assert.strictEqual(R.maxHp(laezel), 15 + 10);
assert.strictEqual(R.maxHp(gale), 15 + 6);
const l3 = R.clone(laezel); l3.level = 3;
assert.strictEqual(R.maxHp(l3), (6 + 15) * 2 + 10 + 15);
// monsters: (hitdie/2+1)*level + con mod
assert.strictEqual(R.maxHp(R.makeMonster('goblin', 1)), 4);
assert.strictEqual(R.maxHp(R.makeMonster('goblin', 5)), 20);
assert.strictEqual(R.maxHp(R.makeMonster('hobgoblin', 5)), 5 * 5 + 1);
assert.strictEqual(R.maxHp(R.makeMonster('drow', 19)), 95);

// damage ranges
for (let i = 0; i < 500; i++) {
  const g = R.meleeDamage(R.makeMonster('goblin')); assert(g >= 3 && g <= 8);
  const f = R.meleeDamage(laezel); assert(f >= 1 && f <= 4);
  const b = R.meleeDamage(karlach); assert(b >= 1 && b <= 8);
  const d = R.d(20); assert(d >= 1 && d <= 20);
}
// spells: SRD-style attack bonus / DC
assert.strictEqual(R.spellAttackBonus(gale, 'firebolt'), 3 + 2);
assert.strictEqual(R.spellSaveDC(shadow, 'sacredflame'), 8 + 3 + 2);
console.log('rules: all tests passed');
