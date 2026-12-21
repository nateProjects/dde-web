# Dungeon Delver (web)

Tile-based dungeon adventures that run in your browser, with a built-in editor for making your own. No build step, no
dependencies, no server needed.

It is a web port of AJ Bowen's [Dungeon Delver Engine](https://github.com/ajbowen249/dungeon-delver-engine) (DDE), the
Z80/8085 engine behind his [Mol](https://github.com/ajbowen249/mol) for the TRS-80 Model 100 and ZX Spectrum. The maps use the
engine's own `dde_project.json` format, so the editor round-trips with the original tools.

## Play online

https://nateprojects.github.io/dde-web/

## Run it

Open `index.html` in a browser. Or serve the folder:

```
python3 -m http.server
```

then visit `http://localhost:8000`. Serving over http is recommended: the editor and the game share their saved adventures
through the browser's localStorage, which some browsers do not share between `file://` pages.

## Adventures

The title screen lists them:

| Adventure | What it is |
|---|---|
| **Baldur's Gate: Act 1 Demo** | A port of *Mol*, AJ Bowen's Baldur's Gate 3 "demake". Act 1 is fully playable: Nautiloid bridge → crash site → Emerald Grove → goblin camp → Underdark. Create a character or play an origin character. |
| **The Castle of Madness** | A 13-screen frozen-vale dungeon crawl adapted from J.C. Connors' solo adventure *Beyond the Vale of Madness*. Play King Coppertong or Enfys Loom, with an optional henchman. |
| **Tutorial: Build an Adventure** | A small playable workshop that teaches maps, interactables, scripts, flags and encounters. |
| *Your own* | Anything you create in the editor appears here once saved. |

### Controls

| | |
|---|---|
| Move / navigate menus | Arrow keys or `WASD` |
| Select / interact / continue | `Enter` or `Space` |
| Pause menu / cancel | `Esc` or `Backspace` |

Mouse and touch work too (on-screen pad on touch devices). In battle, click a card to pick a target. HP is restored in full
after every battle, so there is no resting.

## The level editor

`editor.html`, or **Level Editor** on the title screen.

- **Adventure picker and New…**: switch between adventures, or start a new one from a **blank slate** or as a copy of any
  existing adventure (copying the Baldur's Gate demo gives you a full worked example).
- **Maps**: Select (V), Paint (P), Fill (F), Start (S) and Interactables (T) tools on the 20×8 grid, using the engine's tile set.
  Right-click or Alt+click picks a tile. Edit every interactable field (type, flags, prompt, location, exit/call actions, return
  spot); add, duplicate, rename and delete screens (exits are rewritten).
- **Logic tab**: edit the story as scripts: dialogs, menus, ability checks, flags, conditions, recruiting, treasure, battles,
  cutscenes and per-screen rules. Define encounters (up to four enemies plus a win script), reusable routines and scenes.
- **Checks panel**: live validation against the engine's loader rules, plus warnings for unreachable interactables, bad
  exit targets, missing scripts and undeclared flags.
- **Undo / redo** (Ctrl/Cmd+Z) covers maps and logic together.
- **Save to browser** stores the adventure for the game to use. Built-in adventures then get a *content: original / custom*
  switch on the title screen; your own adventures always use your version. **Play ▸** saves and plays the current screen.
- **Files**: **Save maps** (`dde_project.json` format), **Save logic** (`mol-logic` JSON) and **Export**, which writes the whole
  adventure to one shareable `<id>.dungeondelver.json`. **Open…** or drag a file in; an exported adventure imports as one of
  your own. **Add tutorial** copies the tutorial screens into your project to take apart.

### The logic language

Story logic is data, not code (`js/logic.js` holds the Baldur's Gate demo's). A logic document has:

- `screens.<name>.enter`: a script run each time a screen is entered
- `screens.<name>.things.<id>`: the script for an interactable with no exit/call action
- `routines`: reusable scripts; `scenes`: full-screen cutscenes; `encounters`: `{enemies, win}`; `flags`: declared on/off facts

A script is a list of statements: `say`, `page`, `reveal`, `ask` (menu; choices can be conditional), `if`/`else`, `check`
(ability check with success/fail), `set`, `xp`, `gold`, `recruit`, `go`, `fight`, `store`, `hideThing`, `disableThing`,
`enableThing`, `clearCell`, `refresh`, `call`, `endGame`. Conditions: `flag`, `not`, `all`, `any`, `has`, `isPC`, `partyFull`,
`xpAtLeast`. Any statement may carry a `comment`. In text, `{gold}` and `{loot}` show the treasure total and list.

The combat rules and the statement set are fixed by the engine, so new content is limited to what those express.

### Adding an adventure to the code

Adventures are registered in `js/adventures.js` (name, blurb, start screen, setup, content). Write the maps (DDE project format)
and logic in their own file, as `js/castle.js` and `js/tutorial.js` do, and add an entry. The editor's **Export** gives you
files in the right shape.

## Project layout

| File | Purpose |
|---|---|
| `index.html`, `style.css` | The game |
| `editor.html`, `editor.css` | The level editor |
| `js/data.js` | The original `dde_project.json` (verbatim) and the engine's prompt strings |
| `js/logic.js` | The Baldur's Gate demo's story as `mol-logic` data |
| `js/castle.js`, `js/tutorial.js` | The other built-in adventures |
| `js/adventures.js` | Adventure registry |
| `js/project.js` | Load / validate / serialise the project and logic formats; per-adventure storage |
| `js/rules.js` | Engine rules: ability modifiers, AC, HP, damage, monsters, spells, XP curve (also loads under Node) |
| `js/game.js` | Script interpreter, exploration, encounters, menus, character creation, title screen |
| `js/battle.js` | Turn-based battle: initiative, front/back lines, attack/cast/move, enemy AI |
| `js/gfx.js`, `js/ui.js` | Canvas map renderer, input, menus, pages, character sheet |
| `js/editor.js`, `js/logic-editor.js` | The level editor and its script editor |
| `tests/` | Node tests for the rules and the project/logic formats |

## Tests

```
node tests/rules.test.js
node tests/project.test.js
```

## Faithful on purpose, and deliberate differences

Kept from the original even where odd: player HP uses the CON *score*; melee has no attack bonus; both fighters in the front
line attack with advantage; a downed party member is out for that fight; HP resets each battle; XP is one byte (cap 255).

Changed: spell attack bonus and save DC use ability modifier + proficiency (the original added the raw score, so casters never
missed); the Shadowheart cut scene plays once; text is re-flowed for the web; added click/touch input and a quit-to-title
confirmation.

## Credits and legal

- **Engine and Mol**: Dungeon Delver Engine and *Mol* are by AJ Bowen. *Mol* is, in his words, "interactive fanart": this port is
  unofficial, non-commercial, and not affiliated with Larian Studios or Wizards of the Coast. The story, maps, stats and structure
  of the Baldur's Gate demo are his. Neither upstream repository ships a LICENSE file, so check with the author before
  redistributing.
- **The Castle of Madness** is adapted from *Beyond the Vale of Madness* by J.C. Connors (v1.11,
  [1shotadventures.com](https://www.1shotadventures.com)), licensed
  [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): credit required, **non-commercial use only**. The text and
  structure are adapted into maps and scripts for this engine; the original artwork and battle maps are not included. Differences:
  HP is not tracked while exploring, so falls and cuts are flavour; disadvantage, the ambush start, the ice fiend's regeneration
  and the blood man's fear aura are not modelled; skill proficiencies are ignored. If you redistribute this project, keep that
  credit and licence.
- **This project's own code is MIT licensed** (see `LICENSE`). That does not extend to the third-party material above: the Baldur's Gate
  demo's data (AJ Bowen's, no upstream licence) and The Castle of Madness (CC BY-NC 4.0, so no commercial use of that adventure).
