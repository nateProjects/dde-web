// Dungeon Delver (web) — the adventure registry. Each adventure is a self-contained set of screens + story logic.
// To add one: define its content (a DDE project + a mol-logic document) in its own js file, then add an entry here.
//   id       short key
//   name     title shown in menus and the header bar
//   blurb    one line under the name
//   start    screen or scene to begin at
//   setup    'create' = make a character first (Baldur's Gate demo), 'party' = jump in with a ready-made party
//   content  optional () => ({project, logic}); omit for the built-in Baldur's Gate demo, which Project.apply() loads
//            from dde_project.json / js/logic.js (or the editor's saved custom copy)
(function (root) {
  'use strict';
  root.Adventures = [
    {
      id: 'bg3', name: 'Baldur’s Gate: Act 1 Demo', short: 'Baldur’s Gate · Act 1',
      blurb: 'A demake of Baldur’s Gate 3 (port of AJ Bowen’s “Mol”)', start: 'cs_opening', setup: 'create',
    },
    {
      id: 'castle', name: 'The Castle of Madness', short: 'Castle of Madness',
      blurb: 'A frozen-vale dungeon crawl (by J.C. Connors)', start: 'vale', setup: 'pregen', startLevel: 2,
      credit: 'Adapted from “Beyond the Vale of Madness” by J.C. Connors (1shotadventures.com), CC BY-NC 4.0. Non-commercial use only; the original artwork is not included.',
      heroes: [
        { id: 'coppertong', name: 'King Coppertong', blurb: 'Dwarven merchant, fighter', race: 'dwarf', cls: 'fighter', stats: [15, 13, 16, 12, 9, 10] },
        { id: 'enfys', name: 'Enfys Loom', blurb: 'Human pyromancer, sorcerer', race: 'human', cls: 'sorcerer', stats: [9, 14, 13, 15, 11, 16] },
      ],
      henchman: { id: 'cariyen', name: 'Cariyen Kraye', blurb: 'A professional tracker, loyal to his friends but quiet. Joining him eases the difficulty.', race: 'human', cls: 'fighter', stats: [12, 13, 12, 10, 10, 12] },
      content: () => ({ project: DDE_CASTLE.project, logic: DDE_CASTLE.logic }),
    },
    {
      id: 'tutorial', name: 'Tutorial: Build an Adventure', short: 'Tutorial',
      blurb: 'How maps, encounters and logic work', start: 'tut_workshop', setup: 'party',
      content: () => ({ project: DDE_TUTORIAL.project, logic: DDE_TUTORIAL.logic }),
    },
  ];
  root.Adventures.get = (id) => root.Adventures.find((a) => a.id === id) || root.Adventures[0];
})(window);
