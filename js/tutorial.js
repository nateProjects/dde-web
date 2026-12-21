// Mol — built-in tutorial content (a small playable Workshop + Practice Yard).
// Merged into the game by Project.apply() without touching the original Act 1 data; the editor's "Add tutorial" button copies it into your project.
const DDE_TUTORIAL = {
 "project": {
  "screens": [
   {
    "name": "tut_workshop",
    "title": "Workshop",
    "init": true,
    "background": [
     "████████████████████",
     "█ 옷    옷    옷    옷 █",
     "█                  █",
     "█                 ▓ ",
     "█ 옷       ⌂⌂       █",
     "█                  █",
     "█    옷         옷   █",
     "████████████████████"
    ],
    "start_location": {
     "col": 3,
     "row": 4
    },
    "interactables": [
     {
      "label": "guide_maps",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 3,
       "row": 2
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "guide_things",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 8,
       "row": 2
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "guide_logic",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 13,
       "row": 2
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "guide_battle",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 18,
       "row": 2
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "lever",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 3,
       "row": 5
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "guide_share",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 6,
       "row": 7
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "guide_leave",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 16,
       "row": 7
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "to_annex",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 20,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_tut_annex",
       "store_location": {
        "col": 19,
        "row": 4
       }
      }
     }
    ]
   },
   {
    "name": "tut_annex",
    "title": "Practice Yard",
    "init": true,
    "background": [
     "████████████████████",
     "█   ⌂              █",
     "█                  █",
     "         옷         █",
     "█                  █",
     "█            ⌂⌂    █",
     "█                  █",
     "████████████████████"
    ],
    "start_location": {
     "col": 2,
     "row": 4
    },
    "interactables": [
     {
      "label": "to_workshop",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_tut_workshop",
       "store_location": {
        "col": 19,
        "row": 4
       }
      }
     },
     {
      "label": "dummy",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 10,
       "row": 4
      },
      "prompt_label": "str_talk"
     }
    ]
   }
  ]
 },
 "logic": {
  "flags": [
   "tut_lever"
  ],
  "screens": {
   "tut_workshop": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "flag": "tut_lever"
      },
      "then": [
       {
        "do": "clearCell",
        "col": 19,
        "row": 4
       }
      ]
     }
    ],
    "things": {
     "guide_maps": [
      {
       "do": "say",
       "text": "Mapper: Welcome to the Workshop! Everything you see here was built with the Level Editor, and you can open this very room in it."
      },
      {
       "do": "ask",
       "text": "What would you like to know?",
       "choices": [
        {
         "label": "How maps work",
         "then": [
          {
           "do": "say",
           "text": "Every screen is a grid of 20 columns by 8 rows of characters. A blank space is floor you can walk on. Anything else is a wall or scenery."
          },
          {
           "do": "say",
           "text": "The 20-character title and the screen name are the only text a map has. Names use a-z, 0-9 and _."
          }
         ]
        },
        {
         "label": "Painting",
         "then": [
          {
           "do": "say",
           "text": "In the editor: pick a tile from the palette (or type one into Brush), then click or drag on the map. Fill floods a region. Start sets where you appear."
          },
          {
           "do": "say",
           "text": "Right-click a map cell to pick up its tile. Tick “show walkable cells” to see where you can go. Ctrl+Z undoes anything."
          }
         ]
        },
        {
         "label": "Never mind",
         "then": []
        }
       ]
      }
     ],
     "guide_things": [
      {
       "do": "say",
       "text": "Doorkeeper: Interactables are the live things on a map: people, doors, switches. A screen can have up to ten."
      },
      {
       "do": "ask",
       "text": "Which part?",
       "choices": [
        {
         "label": "People (NPCs)",
         "then": [
          {
           "do": "say",
           "text": "An NPC sits on a cell and you talk to it from the next cell: up, down, left or right. That is how you are talking to me."
          },
          {
           "do": "say",
           "text": "Its “label” is its id. A script in the Logic tab with the same id says what happens."
          }
         ]
        },
        {
         "label": "Doors and triggers",
         "then": [
          {
           "do": "say",
           "text": "A door has the trigger flag: stepping on it fires it. Its action is Exit: go to another screen, and “store location” is where you will stand when you come back."
          },
          {
           "do": "say",
           "text": "Try the door to the east. It is stuck behind a gate, though. Pull the lever by the west wall."
          }
         ]
        },
        {
         "label": "Actions",
         "then": [
          {
           "do": "say",
           "text": "An interactable with no action runs its script. Exit to a screen, Exit to an encounter (a battle) and Call (runs a named routine) are handled by the engine."
          }
         ]
        },
        {
         "label": "Never mind",
         "then": []
        }
       ]
      }
     ],
     "guide_logic": [
      {
       "do": "say",
       "text": "Scribe: Logic is the story, written as scripts. Open the Logic tab and choose a script from the list at the top."
      },
      {
       "do": "ask",
       "text": "Teach me about…",
       "choices": [
        {
         "label": "Scripts and statements",
         "then": [
          {
           "do": "say",
           "text": "A script is a list of statements, run top to bottom: Say, Ask (a menu), If, Ability check, Set flag, Award XP, Recruit, Go to, Start battle and more. Use “+ add statement” under any list."
          },
          {
           "do": "say",
           "text": "Ask choices and If branches hold their own statement lists. Every statement can have a note."
          }
         ]
        },
        {
         "label": "Flags and conditions",
         "then": [
          {
           "do": "say",
           "text": "A flag is a remembered yes/no fact. Set flag turns one on. If statements and Ask choices can test flags, who is in your party, or your XP. Look at the lever for a working example."
          }
         ]
        },
        {
         "label": "Where scripts run",
         "then": [
          {
           "do": "say",
           "text": "“on enter” runs each time a screen is entered, before it is drawn. Interactable scripts run when used. Routines are reusable. Scenes are full-screen cutscenes."
          }
         ]
        },
        {
         "label": "Never mind",
         "then": []
        }
       ]
      }
     ],
     "guide_battle": [
      {
       "do": "say",
       "text": "Drillmaster: A battle is an Encounter: up to four enemies, each a monster kind and level, or a custom character with your own ability scores. Plus a “when the party wins” script that can award XP, set flags, or move you on."
      },
      {
       "do": "say",
       "text": "Fights are fair and simple. Both fighters in the front line are in melee range; Move changes lines. Everyone's HP is restored in full after every fight, so no resting is needed. A fallen party member is only out for that battle."
      },
      {
       "do": "say",
       "text": "To make one: Logic tab, “+ Encounter”, add enemies, then use “Start battle” from any script. The training dummy in the Practice Yard uses exactly that."
      }
     ],
     "lever": [
      {
       "do": "if",
       "cond": {
        "flag": "tut_lever"
       },
       "then": [
        {
         "do": "say",
         "text": "The lever is already pulled. The east gate is open."
        }
       ],
       "else": [
        {
         "do": "set",
         "flag": "tut_lever"
        },
        {
         "do": "say",
         "text": "You pull the lever. Somewhere a gate grinds open."
        },
        {
         "do": "clearCell",
         "col": 19,
         "row": 4
        },
        {
         "do": "refresh"
        }
       ]
      }
     ],
     "guide_share": [
      {
       "do": "say",
       "text": "Archivist: When you are happy, press “Save to browser”. Mol then offers Content: custom on its title screen. “Play ▸” saves and jumps straight into the screen you are editing with a full party."
      },
      {
       "do": "say",
       "text": "“Save maps” and “Save logic” download dde_project.json and mol_logic.json. The maps file is the engine's original format; the logic file is Mol's. Open… takes either."
      },
      {
       "do": "say",
       "text": "In the editor press “Add tutorial” to get a copy of this Workshop to take apart. Changing a script and playing it is the fastest way to learn."
      }
     ],
     "guide_leave": [
      {
       "do": "ask",
       "text": "Done with the tutorial?",
       "choices": [
        {
         "label": "Leave",
         "then": [
          {
           "do": "endGame"
          }
         ]
        },
        {
         "label": "Stay",
         "then": []
        }
       ]
      }
     ]
    }
   },
   "tut_annex": {
    "enter": [],
    "things": {
     "dummy": [
      {
       "do": "say",
       "text": "A training dummy stands here. Hitting it is harmless."
      },
      {
       "do": "ask",
       "text": "Practice a battle?",
       "choices": [
        {
         "label": "Fight!",
         "then": [
          {
           "do": "fight",
           "encounter": "tut_dummy"
          }
         ]
        },
        {
         "label": "Not now",
         "then": []
        }
       ]
      }
     ]
    }
   }
  },
  "encounters": {
   "tut_dummy": {
    "enemies": [
     {
      "kind": "badger",
      "level": 1,
      "name": "Training Dummy"
     }
    ],
    "win": [
     {
      "do": "say",
      "text": "The dummy falls apart. In the editor this is the encounter “tut_dummy”, and this message is its win script. Try giving it more enemies or rewarding XP."
     }
    ]
   }
  }
 }
};
