// Mol (web) — rules layer. A port of the Dungeon Delver Engine's SRD-flavoured rules
// (ability modifiers, AC, HP, damage tables, spells) plus Mol's XP curve.
// Pure functions only, so this file also loads under Node for tests.
(function (root) {
  'use strict';
  const R = {};

  // ---- dice ---------------------------------------------------------------
  R.rng = Math.random; // swap out in tests
  R.d = (n) => 1 + Math.floor(R.rng() * n);
  R.roll = (count, die) => { let t = 0; for (let i = 0; i < count; i++) t += R.d(die); return t; };

  // ---- abilities ----------------------------------------------------------
  R.ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'chr'];
  R.ABILITY_NAMES = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', chr: 'Charisma' };
  R.ABILITY_SHORT = { str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', chr: 'CHA' };

  R.mod = (score) => (score >= 30 ? 10 : Math.floor((score - 10) / 2));
  R.fmtMod = (m) => (m >= 0 ? '+' + m : String(m));

  // d20 + ability modifier. Returns {roll, mod, total}.
  R.abilityCheck = (ch, ability) => {
    const roll = R.d(20), m = R.mod(ch.abil[ability]);
    return { roll, mod: m, total: roll + m };
  };

  // ---- classes, races, monsters -------------------------------------------
  R.RACES = [
    ['human', 'Human'], ['elf', 'Elf'], ['dwarf', 'Dwarf'], ['halfelf', 'Half-Elf'], ['gnome', 'Gnome'],
    ['halfling', 'Halfling'], ['halforc', 'Half-Orc'], ['tiefling', 'Tiefling'], ['dragonborn', 'Dragonborn'],
    ['githyanki', 'Githyanki'], ['monster', 'Monster'],
  ];
  R.raceName = (id) => (R.RACES.find((r) => r[0] === id) || [0, id])[1];

  R.CLASSES = {
    fighter:   { name: 'Fighter',   hitDie: 10, gear: 'Chain Mail, Whip',          dmg: () => R.d(4) },
    wizard:    { name: 'Wizard',    hitDie: 6,  gear: 'Quarterstaff',              dmg: () => R.d(6), caster: 'firebolt' },
    cleric:    { name: 'Cleric',    hitDie: 8,  gear: 'Scale Mail, Shield, Mace',  dmg: () => R.d(6), caster: 'sacredflame' },
    barbarian: { name: 'Barbarian', hitDie: 12, gear: 'Leather Armor, Battleaxe',  dmg: () => R.d(8) },
    sorcerer:  { name: 'Sorcerer',  hitDie: 6,  gear: 'Quarterstaff, Daggers',     dmg: () => R.d(6), caster: 'firebolt', castAbility: 'chr' },
  };
  R.PLAYER_CLASSES = ['fighter', 'wizard', 'cleric', 'barbarian', 'sorcerer'];

  // size -> hit die (tiny, small, medium, ...)
  const SIZE_DIE = { tiny: 4, small: 6, medium: 8, large: 10, huge: 12, gargantuan: 20 };
  R.MONSTERS = {
    badger:    { name: 'Badger',    size: 'tiny',   ac: 4,  dmg: () => 1,         stats: [4, 11, 12, 2, 12, 5] },
    hobgoblin: { name: 'Hobgoblin', size: 'medium', ac: 18, dmg: () => R.d(8) + 1, stats: [13, 12, 12, 10, 10, 9] },
    goblin:    { name: 'Goblin',    size: 'small',  ac: 15, dmg: () => R.d(6) + 2, stats: [8, 14, 10, 10, 8, 8] },
    drow:      { name: 'Drow Elf',  size: 'medium', ac: 15, dmg: () => R.d(6) + 2, stats: [10, 14, 10, 11, 11, 12] },
    duergar:   { name: 'Duergar',   size: 'medium', ac: 16, dmg: () => R.d(8) + 2, stats: [14, 11, 14, 11, 10, 9] },
    cambion:   { name: 'Cambion',   size: 'medium', ac: 14, dmg: () => R.d(6) + 2, stats: [15, 13, 14, 13, 12, 14] },
    // Castle of Madness
    icefiend:  { name: 'Ice Fiend', size: 'large',  ac: 15, dmg: () => R.d(8) + 3, stats: [16, 11, 16, 6, 10, 7] },
    bloodman:  { name: 'Blood Man', size: 'medium', ac: 10, dmg: () => R.d(6) + 2 + (R.d(3) === 1 ? R.d(6) : 0), stats: [15, 11, 16, 5, 6, 5] },
  };

  R.makePlayer = (name, stats, race, cls, level = 1) => ({
    name, abil: Object.fromEntries(R.ABILITIES.map((a, i) => [a, stats[i]])), race, cls, level, monster: false,
  });
  R.makeMonster = (kind, level = 1, name) => {
    const m = R.MONSTERS[kind];
    return {
      name: name || m.name, abil: Object.fromEntries(R.ABILITIES.map((a, i) => [a, m.stats[i]])),
      race: 'monster', cls: kind, level, monster: true,
    };
  };
  R.clone = (ch) => ({ ...ch, abil: { ...ch.abil } });

  // The four origin characters (stats straight from the original).
  R.ORIGIN = [
    { id: 'laezel',      ch: R.makePlayer("Lae'zel",    [17, 13, 15, 10, 12, 8],  'githyanki', 'fighter') },
    { id: 'shadowheart', ch: R.makePlayer('Shadowheart', [13, 13, 14, 10, 17, 18], 'halfelf',   'cleric') },
    { id: 'gale',        ch: R.makePlayer('Gale',        [8, 13, 15, 17, 10, 12],  'human',     'wizard') },
    { id: 'karlach',     ch: R.makePlayer('Karlach',     [17, 13, 15, 8, 12, 10],  'tiefling',  'barbarian') },
  ];

  // ---- derived numbers ----------------------------------------------------
  R.armorClass = (ch) => {
    if (ch.monster) return R.MONSTERS[ch.cls].ac;
    const dex = R.mod(ch.abil.dex);
    switch (ch.cls) {
      case 'fighter': return 15;                       // ring mail + Defense style
      case 'wizard': return 10 + dex;
      case 'cleric': return 14 + Math.min(dex, 2);     // scale mail, medium armour cap
      case 'barbarian': return 11 + dex;               // leather
      case 'sorcerer': return 13 + dex;                // draconic resilience
    }
    return 10;
  };

  // Faithful to the original: player HP uses the CON *score* (not modifier), which is what
  // keeps level-1 characters at a playable ~20-25 HP against the monster HP pool.
  R.maxHp = (ch) => {
    if (ch.monster) {
      const die = SIZE_DIE[R.MONSTERS[ch.cls].size];
      return ((die >> 1) + 1) * ch.level + R.mod(ch.abil.con);
    }
    const die = R.CLASSES[ch.cls].hitDie, con = ch.abil.con;
    if (ch.level <= 1) return con + die;
    return ((die >> 1) + 1 + con) * (ch.level - 1) + die + con;
  };

  R.meleeDamage = (ch) => (ch.monster ? R.MONSTERS[ch.cls].dmg() : R.CLASSES[ch.cls].dmg());
  R.profBonus = (ch) => 2 + Math.floor((ch.level - 1) / 4);
  R.className = (ch) => (ch.monster ? R.MONSTERS[ch.cls].name : R.CLASSES[ch.cls].name);
  R.gearOf = (ch) => (ch.monster ? '' : R.CLASSES[ch.cls].gear);

  // ---- spells -------------------------------------------------------------
  // NOTE (deliberate deviation): the original added the raw ability *score* to spell attacks and
  // saves, so casters could never miss. Here it is modifier + proficiency, as in SRD 5.1.
  R.SPELLS = {
    firebolt:    { name: 'Fire Bolt',    kind: 'attack', dice: [1, 10], ability: 'int' },
    sacredflame: { name: 'Sacred Flame', kind: 'save',   dice: [1, 8],  ability: 'wis', save: 'dex' },
  };
  R.spellOf = (ch) => (ch.monster ? null : R.CLASSES[ch.cls].caster || null);
  R.spellAbility = (ch, sp) => (R.CLASSES[ch.cls] && R.CLASSES[ch.cls].castAbility) || R.SPELLS[sp].ability;
  R.spellAttackBonus = (ch, sp) => R.mod(ch.abil[R.spellAbility(ch, sp)]) + R.profBonus(ch);
  R.spellSaveDC = (ch, sp) => 8 + R.spellAttackBonus(ch, sp);
  R.spellDamage = (sp) => R.roll(R.SPELLS[sp].dice[0], R.SPELLS[sp].dice[1]);

  // ---- party experience ---------------------------------------------------
  // Custom curve (fits one byte, like the original). Level n+1 is reached at XP_SCALE[n-1].
  R.XP_SCALE = [34, 55, 89, 144, 255];
  R.XP = {
    level2: 34, level3: 55, level4: 89, level5: 144,
  };
  R.XP.generalHelp = Math.floor(R.XP.level3 / 3) + 1;               // 19
  R.XP.generalKill = Math.floor(R.XP.level4 / 3) + 1;               // 30
  R.XP.allGoblinKills = R.XP.generalKill * 3 + R.XP.level2;         // 124
  R.XP.groveParty = R.XP.level5 - R.XP.allGoblinKills;              // 20  (reaching level 5 the peaceful way)
  R.XP.allGoblinHelp = R.XP.generalHelp * 3;                        // 57
  R.XP.groveKill = R.XP.level4 - R.XP.allGoblinHelp;                // 32

  R.levelForXp = (xp) => {
    for (let i = 0; i < R.XP_SCALE.length; i++) if (xp < R.XP_SCALE[i]) return i + 1;
    return R.XP_SCALE.length + 1;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
  else root.R = R;
})(typeof window !== 'undefined' ? window : globalThis);
