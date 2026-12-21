// Dungeon Delver — adventure: The Castle of Madness.
// Adapted from "Beyond the Vale of Madness" by J.C. Connors (1shotadventures.com), licensed CC BY-NC 4.0
// (https://creativecommons.org/licenses/by-nc/4.0/): credit required, non-commercial use only. The original's artwork is NOT included.
// Maps and scripts are original adaptations of its text and structure. Edit with editor.html ("Add adventure").
const DDE_CASTLE = {
 "project": {
  "screens": [
   {
    "name": "vale",
    "title": "The Frozen Vale",
    "init": true,
    "background": [
     "████████████████████",
     "█ ¶~     ⌂     ¶   █",
     "█          ~     ~ █",
     "     ~        ~     ",
     "█                ¶ █",
     "█   ¶        ¶     █",
     "█¶     ~           █",
     "████████████████████"
    ],
    "start_location": {
     "col": 10,
     "row": 5
    },
    "interactables": [
     {
      "label": "to_cave",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_cave_fork",
       "store_location": {
        "col": 2,
        "row": 4
       }
      }
     },
     {
      "label": "to_castle",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 20,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_castle_wall",
       "store_location": {
        "col": 19,
        "row": 4
       }
      }
     },
     {
      "label": "path_home",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 10,
       "row": 2
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "cave_fork",
    "title": "Cave Fork",
    "init": true,
    "background": [
     "█████████ ██████████",
     "█   ▓▓         ▓▓  █",
     "█   ▓          ▓    ",
     "█     ▓    ▓▓      █",
     "█          ▓       █",
     "  ▓▓    ▓▓      ▓  █",
     "█               ▓   ",
     "████████████████████"
    ],
    "start_location": {
     "col": 2,
     "row": 6
    },
    "interactables": [
     {
      "label": "to_vale",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 6
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_vale",
       "store_location": {
        "col": 2,
        "row": 6
       }
      }
     },
     {
      "label": "to_icy",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 10,
       "row": 1
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_ice_tunnel",
       "store_location": {
        "col": 10,
        "row": 2
       }
      }
     },
     {
      "label": "to_trodden",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 20,
       "row": 3
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_fiend_trail",
       "store_location": {
        "col": 19,
        "row": 3
       }
      }
     },
     {
      "label": "to_rock",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 20,
       "row": 7
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_ice_maze",
       "store_location": {
        "col": 19,
        "row": 7
       }
      }
     }
    ]
   },
   {
    "name": "fiend_trail",
    "title": "The Trodden Path",
    "init": true,
    "background": [
     "████████████████████",
     "█▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓█",
     "█  ▓   ▓  ▓        █",
     "             왓     █",
     "█              ✝   █",
     "█   ▓  ▓  ▓        █",
     "█▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓█",
     "████████████████████"
    ],
    "start_location": {
     "col": 2,
     "row": 4
    },
    "interactables": [
     {
      "label": "to_fork",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_cave_fork",
       "store_location": {
        "col": 19,
        "row": 3
       }
      }
     },
     {
      "label": "ice_fiend",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 14,
       "row": 4
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "ice_tunnel",
    "title": "The Icy Path",
    "init": true,
    "background": [
     "█████████↕██████████",
     "█     ▓     ▓      █",
     "█  ▓▓         ▓▓   █",
     "█             ▓    █",
     "█     ▓            █",
     "█  ▓          ▓▓   █",
     "█                  █",
     "█████████ ██████████"
    ],
    "start_location": {
     "col": 10,
     "row": 7
    },
    "interactables": [
     {
      "label": "to_fork",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 10,
       "row": 8
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_cave_fork",
       "store_location": {
        "col": 10,
        "row": 2
       }
      }
     },
     {
      "label": "cliff",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 10,
       "row": 1
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "ice_maze",
    "title": "The Ice Labyrinth",
    "init": true,
    "background": [
     "████████████████████",
     "█     ▓   ▓     ▓ ▓█",
     "█ ▓▓▓ ▓ ▓ ▓ ▓▓▓ ▓ ▓█",
     "  ▓ ▓ ▓ ▓   ▓ ▓   ▓█",
     "█▓▓ ▓ ▓ ▓▓▓▓▓ ▓▓▓ ▓█",
     "█       ▓옷        ▓█",
     "█▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓█",
     "████████████████████"
    ],
    "start_location": {
     "col": 2,
     "row": 4
    },
    "interactables": [
     {
      "label": "to_fork",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_cave_fork",
       "store_location": {
        "col": 19,
        "row": 7
       }
      }
     },
     {
      "label": "hunter",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 10,
       "row": 6
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "castle_wall",
    "title": "The Castle Wall",
    "init": true,
    "background": [
     "████████████████████",
     "█████████████&██████",
     "█                  █",
     "█        ~       ~ █",
     "    ¶      ¶       █",
     "█      ~            ",
     "█ ¶            ~   █",
     "████████████████████"
    ],
    "start_location": {
     "col": 3,
     "row": 5
    },
    "interactables": [
     {
      "label": "to_vale",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 5
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_vale",
       "store_location": {
        "col": 2,
        "row": 5
       }
      }
     },
     {
      "label": "to_courtyard",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 20,
       "row": 6
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_courtyard",
       "store_location": {
        "col": 19,
        "row": 6
       }
      }
     },
     {
      "label": "gargoyle",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 14,
       "row": 2
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "courtyard",
    "title": "The Courtyard",
    "init": true,
    "background": [
     "██████ ██████|██████",
     "█                  █",
     "█  ◇    ◇         ◇█",
     "█              ◇   █",
     "           ◇       █",
     "█   ◇    ◇   ◇     █",
     "█ ◇       ◇     ◇  █",
     "████████████████████"
    ],
    "start_location": {
     "col": 2,
     "row": 5
    },
    "interactables": [
     {
      "label": "to_wall",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 5
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_castle_wall",
       "store_location": {
        "col": 19,
        "row": 6
       }
      }
     },
     {
      "label": "servant_door",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 7,
       "row": 1
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_servant_entry",
       "store_location": {
        "col": 3,
        "row": 7
       }
      }
     },
     {
      "label": "guardhouse_door",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 14,
       "row": 1
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "statues",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 10,
       "row": 6
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "guardhouse",
    "title": "The Guardhouse",
    "init": true,
    "background": [
     "████████████████=███",
     "█                  █",
     "█    ✝        ##   █",
     "         ✝         █",
     "█    ✝             █",
     "█            ✝     █",
     "█                  █",
     "████████████████████"
    ],
    "start_location": {
     "col": 2,
     "row": 4
    },
    "interactables": [
     {
      "label": "to_courtyard",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_courtyard",
       "store_location": {
        "col": 14,
        "row": 2
       }
      }
     },
     {
      "label": "skeletons",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 10,
       "row": 4
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "trapdoor",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 17,
       "row": 1
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "servant_entry",
    "title": "Servants’ Entrance",
    "init": true,
    "background": [
     "████████████████████",
     "█    #     ##      █",
     "█                  █",
     "█                   ",
     "█      ✝     ▓▓    █",
     "█              #   █",
     "█                  █",
     "██ █████████████████"
    ],
    "start_location": {
     "col": 3,
     "row": 7
    },
    "interactables": [
     {
      "label": "to_courtyard",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 3,
       "row": 8
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_courtyard",
       "store_location": {
        "col": 7,
        "row": 2
       }
      }
     },
     {
      "label": "to_banquet",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 20,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_banquet_hall",
       "store_location": {
        "col": 2,
        "row": 4
       }
      }
     },
     {
      "label": "servant_skeleton",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 8,
       "row": 5
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "banquet_hall",
    "title": "The Banquet Hall",
    "init": true,
    "background": [
     "████=███████████████",
     "█                  █",
     "█            #     █",
     "       ####        █",
     "█                  █",
     "█ ~  #              ",
     "█        O         █",
     "████████████████████"
    ],
    "start_location": {
     "col": 2,
     "row": 4
    },
    "interactables": [
     {
      "label": "to_servant",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_servant_entry",
       "store_location": {
        "col": 19,
        "row": 4
       }
      }
     },
     {
      "label": "to_upstairs",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 20,
       "row": 6
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_bedroom_wing",
       "store_location": {
        "col": 19,
        "row": 6
       }
      }
     },
     {
      "label": "tapestries",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 5,
       "row": 1
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "hole",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 10,
       "row": 7
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "bedroom_wing",
    "title": "Bedroom Wing",
    "init": true,
    "background": [
     "██↕█=███████████████",
     "█      ▓           █",
     "█             ##   █",
     "█                  █",
     "█  #               ↕",
     "█            #     █",
     "█                  █",
     "████████████████████"
    ],
    "start_location": {
     "col": 10,
     "row": 6
    },
    "interactables": [
     {
      "label": "child_room",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 5,
       "row": 1
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "tower_stairs",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 3,
       "row": 1
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "corridor_stairs",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 20,
       "row": 5
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "pit_chamber",
    "title": "The Dark Chamber",
    "init": true,
    "background": [
     "██↕█████████████████",
     "█             ▓    █",
     "█      ##     ▓    █",
     "█                  |",
     "█                  █",
     "█   ▓        #     █",
     "█                  █",
     "████████████████████"
    ],
    "start_location": {
     "col": 3,
     "row": 5
    },
    "interactables": [
     {
      "label": "ledge",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 3,
       "row": 1
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "worn_door",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 20,
       "row": 4
      },
      "prompt_label": "str_talk"
     }
    ]
   },
   {
    "name": "servant_room",
    "title": "The Servant’s Room",
    "init": true,
    "background": [
     "█████████=██████████",
     "█                  █",
     "█            #     █",
     "                   █",
     "█           #      █",
     "█  =   #           █",
     "█                  █",
     "████████████████████"
    ],
    "start_location": {
     "col": 2,
     "row": 4
    },
    "interactables": [
     {
      "label": "to_pit",
      "type": "in_door",
      "flags": "iflags_door",
      "location": {
       "col": 1,
       "row": 4
      },
      "action": {
       "type": "exit",
       "exit_code": "ec_door",
       "exit_id": "screen_id_pit_chamber",
       "store_location": {
        "col": 19,
        "row": 4
       }
      }
     },
     {
      "label": "painting",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 10,
       "row": 1
      },
      "prompt_label": "str_talk"
     },
     {
      "label": "mattress",
      "type": "in_npc",
      "flags": "iflags_normal",
      "location": {
       "col": 4,
       "row": 6
      },
      "prompt_label": "str_talk"
     }
    ]
   }
  ]
 },
 "logic": {
  "format": "mol-logic",
  "version": 1,
  "notes": "Beyond the Vale of Madness, adapted. See README for credit and licence.",
  "flags": [
   "intro",
   "seen_fork",
   "trail_intro",
   "fiend_dead",
   "ambushed",
   "ice_intro",
   "maze_intro",
   "met_hunter",
   "rescuer",
   "wall_intro",
   "court_intro",
   "statues_done",
   "guard_open",
   "got_signet",
   "got_shield",
   "guard_intro",
   "servant_intro",
   "servant_done",
   "banquet_intro",
   "tap_done",
   "bed_intro",
   "child_done",
   "tower_done",
   "pit_intro",
   "blood_dead",
   "servant_intro2"
  ],
  "art": {},
  "screens": {
   "vale": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "intro"
       },
       {
        "do": "page",
        "text": [
         "Beyond the Vale of Madness",
         "An adventure by J.C. Connors, adapted for Dungeon Delver under the CC BY-NC 4.0 licence (credit required, non-commercial use only). Original at 1shotadventures.com. Artwork is not included.",
         "Every seven winters the Castle of Madness is said to rise out of the blizzards of the Sealed Vale. You are going to find it."
        ]
       },
       {
        "do": "page",
        "text": [
         "It was already a freezing morning when you set out for the legendary Castle of Madness. Now, as it grows dark, the glacial winds of this valley make the temperature seem hundreds of times colder. Nothing alive can possibly live in these temperatures, you reassure yourself, pushing back thoughts of the living dead that are said to emerge with the castle.",
         "Soon you can make out the faint, ruined form of the castle up ahead. The old crone’s rotting map was right! It is another hour’s walk in the harsh cold. Before you can think about it, you spot a gaping black opening in the snow. A cave. The crone said tunnels could lead into the castle. Could this be one? Or is it the lair of some beast?"
        ]
       }
      ]
     }
    ],
    "things": {
     "path_home": [
      {
       "do": "ask",
       "text": "Turn back to Winterhaven?",
       "choices": [
        {
         "label": "Go home now",
         "then": [
          {
           "do": "go",
           "room": "cs_end"
          }
         ]
        },
        {
         "label": "Keep exploring",
         "then": []
        }
       ]
      }
     ]
    }
   },
   "cave_fork": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "seen_fork"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "seen_fork"
       },
       {
        "do": "page",
        "text": [
         "It feels warmer the moment you step into the cave, though the wind makes an eerie whining sound through these dark tunnels. Fortunately you brought a torch. You take out your tinderbox and light it; the heat seems to melt your very face.",
         "You make mental notes of the rock formations in case you get lost. It seems as if someone, or something, has walked these tunnels in recent weeks. The tunnel turns and branches.",
         "East, the more trodden path. North, the icier path. South-east, the warmer rock path."
        ]
       }
      ]
     }
    ],
    "things": {}
   },
   "fiend_trail": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "flag": "fiend_dead"
      },
      "then": [
       {
        "do": "hideThing",
        "id": "ice_fiend"
       }
      ],
      "else": [
       {
        "do": "if",
        "cond": {
         "not": {
          "flag": "trail_intro"
         }
        },
        "then": [
         {
          "do": "set",
          "flag": "trail_intro"
         },
         {
          "do": "page",
          "text": [
           "As you quietly move along the dark tunnel you hear a disgusting noise from up ahead: pained squeals and horrible rending sounds, about forty paces away. Your skin crawls at the thought of what lies there."
          ]
         }
        ]
       }
      ]
     }
    ],
    "things": {
     "ice_fiend": [
      {
       "do": "store",
       "col": 13,
       "row": 4
      },
      {
       "do": "say",
       "text": "A hulking, blood-covered ice fiend crouches over a half-dead seal, licking his knife-sized claws. He is enjoying the pitiful squeals."
      },
      {
       "do": "ask",
       "text": "What do you do?",
       "choices": [
        {
         "label": "Creep closer (Stealth)",
         "then": [
          {
           "do": "check",
           "ability": "dex",
           "dc": 10,
           "success": [
            {
             "do": "say",
             "text": "You’re in luck: the creature is too busy with his meal to notice you. A small tunnel continues past him."
            },
            {
             "do": "ask",
             "text": "Now?",
             "choices": [
              {
               "label": "Sneak by",
               "then": [
                {
                 "do": "check",
                 "ability": "dex",
                 "dc": 14,
                 "success": [
                  {
                   "do": "page",
                   "text": [
                    "You dash past the creature into the smaller tunnel beyond. The tunnel winds for twenty minutes until you see white light: the exit, buried under thick snow. You start digging, heart pounding."
                   ]
                  },
                  {
                   "do": "say",
                   "text": "Behind you, the roar of the ice fiend! Dig faster!"
                  },
                  {
                   "do": "check",
                   "ability": "str",
                   "dc": 10,
                   "success": [
                    {
                     "do": "page",
                     "text": [
                      "You barely make out the fiend at the far end of the tunnel, but you slam your weapon again and again against the ice. Sunlight rushes in. You leap through and crack your head against a crumbled statue: you found a way into the courtyard of the Castle of Madness!"
                     ]
                    },
                    {
                     "do": "go",
                     "room": "courtyard"
                    }
                   ],
                   "fail": [
                    {
                     "do": "say",
                     "text": "You can’t dig fast enough. The ice fiend bounds up the cavern roaring in anger. You turn your weapon on the beast!"
                    },
                    {
                     "do": "set",
                     "flag": "ambushed"
                    },
                    {
                     "do": "fight",
                     "encounter": "ice_fiend"
                    }
                   ]
                  }
                 ],
                 "fail": [
                  {
                   "do": "say",
                   "text": "The fiend’s beady black eyes fall on you. He tosses the seal against the cave wall and charges!"
                  },
                  {
                   "do": "fight",
                   "encounter": "ice_fiend"
                  }
                 ]
                }
               ]
              },
              {
               "label": "Draw weapon and attack",
               "then": [
                {
                 "do": "fight",
                 "encounter": "ice_fiend"
                }
               ]
              },
              {
               "label": "Turn around",
               "then": []
              }
             ]
            }
           ],
           "fail": [
            {
             "do": "say",
             "text": "The ice fiend’s beady black eyes fall on you. He roars from his weird, circular mouth, tosses the seal aside, and charges!"
            },
            {
             "do": "fight",
             "encounter": "ice_fiend"
            }
           ]
          }
         ]
        },
        {
         "label": "Scream a battle cry and charge!",
         "then": [
          {
           "do": "say",
           "text": "You race down the icy corridor, weapon clenched tight, screaming. The fiend looks up in surprise, then roars his own challenge!"
          },
          {
           "do": "fight",
           "encounter": "ice_fiend"
          }
         ]
        },
        {
         "label": "Leave him be",
         "then": []
        }
       ]
      }
     ]
    }
   },
   "ice_tunnel": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "ice_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "ice_intro"
       },
       {
        "do": "page",
        "text": [
         "Your body warms as you jog down the icy path. Though the walls of this tunnel are frozen solid, it is much warmer than the biting wind. Several large footprints walk in the direction you’re going. You draw your weapon to be safe and continue.",
         "Almost an hour later the tunnel climbs. Suddenly, bright sunlight hits your eyes: an exit! You crawl out and find yourself at the edge of a tall cliff. Almost directly below lies the Castle of Madness."
        ]
       }
      ]
     }
    ],
    "things": {
     "cliff": [
      {
       "do": "ask",
       "text": "The cliff drops toward the castle walls.",
       "choices": [
        {
         "label": "Climb down the icy cliff",
         "then": [
          {
           "do": "check",
           "ability": "str",
           "dc": 12,
           "success": [
            {
             "do": "say",
             "text": "The cliff isn’t as steep as you feared, and many of the holds are free of ice. You carefully climb down."
            }
           ],
           "fail": [
            {
             "do": "say",
             "text": "You lose your grip and tumble down the rocky cliff! Bruised and aching, you limp toward the castle."
            }
           ]
          },
          {
           "do": "go",
           "room": "castle_wall"
          }
         ]
        },
        {
         "label": "Walk around the cliff",
         "then": [
          {
           "do": "check",
           "ability": "dex",
           "dc": 10,
           "success": [
            {
             "do": "say",
             "text": "A powerful gust sends you hurtling toward the edge, but you catch hold and pull yourself to safety."
            }
           ],
           "fail": [
            {
             "do": "say",
             "text": "A powerful gust sends you tumbling down the cliffside! Bruised, you plod toward the castle."
            }
           ]
          },
          {
           "do": "go",
           "room": "castle_wall"
          }
         ]
        },
        {
         "label": "Wait",
         "then": []
        }
       ]
      }
     ]
    }
   },
   "ice_maze": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "maze_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "maze_intro"
       },
       {
        "do": "page",
        "text": [
         "As you walk down the rock path, the ground turns to slush. You fill your waterskin from the ankle-deep water, it is better than eating snow. You light a torch; most of the daylight has faded.",
         "Then the ground steadies, and you find a thick, half-frozen red liquid. Blood! Before you can think about it you hear a moan from up ahead. The passage twists in a dozen directions: an icy labyrinth."
        ]
       }
      ]
     }
    ],
    "things": {
     "hunter": [
      {
       "do": "if",
       "cond": {
        "flag": "met_hunter"
       },
       "then": [
        {
         "do": "say",
         "text": "The injured hunter lies still, resting. There is nothing more you can do for him now."
        }
       ],
       "else": [
        {
         "do": "ask",
         "text": "A moan echoes through the maze.",
         "choices": [
          {
           "label": "Shout your name and clan",
           "then": [
            {
             "do": "say",
             "text": "‘Help me, please. My leg is broken.’ You tie a cord to a stalagmite so you can find your way back, then follow the voice."
            }
           ]
          },
          {
           "label": "Creep closer (Perception)",
           "then": [
            {
             "do": "check",
             "ability": "wis",
             "dc": 7,
             "success": [
              {
               "do": "say",
               "text": "You track the sound through the twists and turns."
              }
             ],
             "fail": [
              {
               "do": "say",
               "text": "The moans die out. You decide to turn back rather than risk getting lost in this cold maze."
              },
              {
               "do": "go",
               "room": "cave_fork",
               "store": [
                19,
                7
               ]
              }
             ]
            }
           ]
          },
          {
           "label": "Leave",
           "then": [
            {
             "do": "go",
             "room": "cave_fork"
            }
           ]
          }
         ]
        },
        {
         "do": "if",
         "cond": {
          "not": {
           "flag": "met_hunter"
          }
         },
         "then": [
          {
           "do": "set",
           "flag": "met_hunter"
          },
          {
           "do": "page",
           "text": [
            "You find an injured hunter leaning against the wall, his face ghastly and frostbitten. ‘Three days, perhaps? I got lost tracking the most magnificent elk you’ve ever seen. An unnatural creature snapped my leg like a dry branch.’ His leg is twisted at an impossible angle.",
            "‘The trodden path leads to the creature’s lair,’ he warns. ‘I went down the icier path first, but found an impassable cliff.’"
           ]
          },
          {
           "do": "check",
           "ability": "wis",
           "dc": 15,
           "success": [
            {
             "do": "page",
             "text": [
              "You bandage and splint the leg, and leave him food. The cave is warm enough that he can survive until you come back this way. ‘I appreciate any effort you make,’ he says. ‘I will not live more than a few hours. My goddess visited me just a few minutes ago.’"
             ]
            },
            {
             "do": "set",
             "flag": "rescuer"
            },
            {
             "do": "say",
             "text": "You promise to bring him out on your way home."
            }
           ],
           "fail": [
            {
             "do": "page",
             "text": [
              "You can do nothing for him. ‘I know,’ he says, grinning as if he heard your thoughts. ‘My god visited me just a few minutes ago and told me himself!’",
              "‘Here, take this ring and give it to the guard captain in Winterhaven, so he can tell my family. And if you see that great elk, roast it over a fire… and think of me.’"
             ]
            },
            {
             "do": "gold",
             "amount": 120,
             "item": "Amethyst ring"
            }
           ]
          }
         ]
        }
       ]
      }
     ]
    }
   },
   "castle_wall": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "wall_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "wall_intro"
       },
       {
        "do": "page",
        "text": [
         "A little sore and tired, you stare up at the looming castle ruin. As the wind rushes through the broken turrets you hear noises like the screams of lunatics: no wonder they call this place the Castle of Madness.",
         "The walls are covered with sheets of ice as thick as your body. With any luck, you won’t have to climb them to find an entrance. A broken gateway lies to the east along the wall; or you might use your pitons and rope to reach a window."
        ]
       }
      ]
     }
    ],
    "things": {
     "gargoyle": [
      {
       "do": "ask",
       "text": "A broken gargoyle clings near an open window high above.",
       "choices": [
        {
         "label": "Throw your grapple and climb",
         "then": [
          {
           "do": "check",
           "ability": "str",
           "dc": 15,
           "success": [
            {
             "do": "page",
             "text": [
              "You loop your grapple around the neck of the gargoyle, test the rope, and scramble up it. In seconds you reach an icy window sill."
             ]
            },
            {
             "do": "ask",
             "text": "The window…",
             "choices": [
              {
               "label": "Peer in first",
               "then": [
                {
                 "do": "page",
                 "text": [
                  "You see a woman, half-dressed, her skin icy pale. She picks up the remnants of her clothes and stares at you with burning ice-blue eyes. Before you can wonder what she is, she disappears in a flurry of fine ice. You shake your head and enter."
                 ]
                },
                {
                 "do": "go",
                 "room": "bedroom_wing"
                }
               ]
              },
              {
               "label": "Scramble in",
               "then": [
                {
                 "do": "go",
                 "room": "bedroom_wing"
                }
               ]
              }
             ]
            }
           ],
           "fail": [
            {
             "do": "say",
             "text": "You loop the grapple around the gargoyle’s wing and climb. CRACK! The gargoyle breaks away and you plummet to the snowy ground. Tending your sore arm, you decide to circle around and find another way in."
            }
           ]
          }
         ]
        },
        {
         "label": "Leave it",
         "then": []
        }
       ]
      }
     ]
    }
   },
   "courtyard": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "court_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "court_intro"
       },
       {
        "do": "page",
        "text": [
         "You swing under the broken gate and look around. Dozens of statues, most crumbled, litter the courtyard. Beyond the statue graveyard are two doors: a small servant’s entrance, and a reinforced guardhouse door."
        ]
       }
      ]
     }
    ],
    "things": {
     "statues": [
      {
       "do": "if",
       "cond": {
        "flag": "statues_done"
       },
       "then": [
        {
         "do": "say",
         "text": "The snow is too deep here to find anything more."
        }
       ],
       "else": [
        {
         "do": "set",
         "flag": "statues_done"
        },
        {
         "do": "say",
         "text": "You dig around the bases of the statues, looking for anything of value."
        },
        {
         "do": "check",
         "ability": "int",
         "dc": 10,
         "success": [
          {
           "do": "page",
           "text": [
            "In a few minutes you uncover a beautiful antique mace, its metal head coated in an unusual blue lacquer. Digging more, you realize the weapon still has a frozen hand attached to it! Some warrior died wielding this mace."
           ]
          },
          {
           "do": "check",
           "ability": "wis",
           "dc": 10,
           "success": [
            {
             "do": "say",
             "text": "You pry the mace loose."
            },
            {
             "do": "gold",
             "amount": 10,
             "item": "Antique mace"
            }
           ],
           "fail": [
            {
             "do": "say",
             "text": "You have no stomach for such matters and abandon your search."
            }
           ]
          }
         ],
         "fail": [
          {
           "do": "say",
           "text": "The ice and cold soon numb your fingers. The snow is too deep to find anything of value."
          }
         ]
        }
       ]
      }
     ],
     "guardhouse_door": [
      {
       "do": "if",
       "cond": {
        "flag": "guard_open"
       },
       "then": [
        {
         "do": "go",
         "room": "guardhouse"
        }
       ],
       "else": [
        {
         "do": "ask",
         "text": "The guardhouse door is locked or frozen shut. Several old stone pegs hold it in place.",
         "choices": [
          {
           "label": "Pry the lock (Dexterity)",
           "then": [
            {
             "do": "check",
             "ability": "dex",
             "dc": 12,
             "success": [
              {
               "do": "set",
               "flag": "guard_open"
              },
              {
               "do": "say",
               "text": "The old stone lock gives way and the door swings open."
              },
              {
               "do": "go",
               "room": "guardhouse"
              }
             ],
             "fail": [
              {
               "do": "say",
               "text": "Your knife slips; the lock holds."
              }
             ]
            }
           ]
          },
          {
           "label": "Force the door (Strength)",
           "then": [
            {
             "do": "check",
             "ability": "str",
             "dc": 12,
             "success": [
              {
               "do": "set",
               "flag": "guard_open"
              },
              {
               "do": "say",
               "text": "You put your shoulder to the door and it bursts inwards."
              },
              {
               "do": "go",
               "room": "guardhouse"
              }
             ],
             "fail": [
              {
               "do": "say",
               "text": "The sturdy door doesn’t budge."
              }
             ]
            }
           ]
          },
          {
           "label": "Leave it",
           "then": []
          }
         ]
        }
       ]
      }
     ]
    }
   },
   "guardhouse": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "guard_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "guard_intro"
       },
       {
        "do": "page",
        "text": [
         "You push the door inwards and hear it slam against the wall. When your eyes adjust you see a dozen skeletons in tattered armour lying against the walls. You see no injuries on them. Apparently these men locked themselves in here and died.",
         "A pale blue rat scurries across the floor. You’ve never heard of ice rats before, but you chide yourself for being startled so easily."
        ]
       }
      ]
     }
    ],
    "things": {
     "skeletons": [
      {
       "do": "if",
       "cond": {
        "flag": "got_signet"
       },
       "then": [
        {
         "do": "say",
         "text": "Only bones, rust and dust remain."
        }
       ],
       "else": [
        {
         "do": "set",
         "flag": "got_signet"
        },
        {
         "do": "say",
         "text": "On one of the skeletons you spot a tarnished silver ring: the captain of the guard’s signet ring. You pocket it."
        },
        {
         "do": "gold",
         "amount": 100,
         "item": "Guard’s signet ring"
        }
       ]
      }
     ],
     "trapdoor": [
      {
       "do": "if",
       "cond": {
        "flag": "got_shield"
       },
       "then": [
        {
         "do": "say",
         "text": "The cubby is empty now."
        }
       ],
       "else": [
        {
         "do": "check",
         "ability": "wis",
         "dc": 12,
         "success": [
          {
           "do": "set",
           "flag": "got_shield"
          },
          {
           "do": "page",
           "text": [
            "You spot something unusual: a small trap door in the wall. Guardhouses often keep valuable weapons locked away. The lock has long since rusted. Inside is a pitted iron shortsword that wouldn’t last a single swing, but behind it is a steel-plated shield, three white bears painted on its face. You strap it to your back."
           ]
          },
          {
           "do": "gold",
           "amount": 12,
           "item": "Steel-plated shield"
          }
         ],
         "fail": [
          {
           "do": "say",
           "text": "You search the walls and find nothing of use. Most of the weapons and armour rusted away long ago."
          }
         ]
        }
       ]
      }
     ]
    }
   },
   "servant_entry": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "servant_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "servant_intro"
       },
       {
        "do": "page",
        "text": [
         "You duck to get through the servant’s entrance; the doorframe collapsed years ago. Some great creature entered the castle here: giant footprints have cracked through the wooden floor, and age-old blood is spattered against the walls.",
         "Digging through old supplies, you uncover the skeleton of a dead servant. Only tattered cloth lies around its bones."
        ]
       }
      ]
     }
    ],
    "things": {
     "servant_skeleton": [
      {
       "do": "if",
       "cond": {
        "flag": "servant_done"
       },
       "then": [
        {
         "do": "say",
         "text": "Just bones and cloth."
        }
       ],
       "else": [
        {
         "do": "say",
         "text": "You rummage through the tattered remnants. Your hand scrapes across something razor sharp! You take a small cut. Kicking aside cloth, you see a glass dagger half-embedded in the wood."
        },
        {
         "do": "ask",
         "text": "The dagger…",
         "choices": [
          {
           "label": "Try to pry it out",
           "then": [
            {
             "do": "set",
             "flag": "servant_done"
            },
            {
             "do": "check",
             "ability": "dex",
             "dc": 10,
             "success": [
              {
               "do": "page",
               "text": [
                "You pry the glass-like dagger out without injury. It is a very fine dagger +1, enchanted to be shatterproof."
               ]
              },
              {
               "do": "gold",
               "amount": 550,
               "item": "Glass dagger +1"
              }
             ],
             "fail": [
              {
               "do": "say",
               "text": "The dagger slices through your gloves and into your hand. It stays stuck in the wood."
              }
             ]
            }
           ]
          },
          {
           "label": "Leave it alone",
           "then": []
          }
         ]
        }
       ]
      }
     ]
    }
   },
   "banquet_hall": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "banquet_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "banquet_intro"
       },
       {
        "do": "page",
        "text": [
         "You find yourself in a banquet hall of sorts. Shattered plates and a broken banquet table lie in the middle of the room. Several tapestries hang from the walls, and there seems to be a large hole in the floor under a particularly tattered one."
        ]
       }
      ]
     }
    ],
    "things": {
     "tapestries": [
      {
       "do": "if",
       "cond": {
        "flag": "tap_done"
       },
       "then": [
        {
         "do": "say",
         "text": "The rest are torn and rotting."
        }
       ],
       "else": [
        {
         "do": "page",
         "text": [
          "Some of the tapestries are still whole. Two catch your eye: one shows a striking, blue-eyed maiden in ornate armour; the other a runed axe on a gilded table, presented to a white-haired queen."
         ]
        },
        {
         "do": "check",
         "ability": "int",
         "dc": 15,
         "success": [
          {
           "do": "set",
           "flag": "tap_done"
          },
          {
           "do": "page",
           "text": [
            "You’re smart enough to know it’s the fabric, not the design, that is worth gold. The runed-axe tapestry is cheaper and shoddier than the finely woven maiden tapestry."
           ]
          },
          {
           "do": "gold",
           "amount": 100,
           "item": "Maiden tapestry"
          }
         ],
         "fail": [
          {
           "do": "say",
           "text": "You try to stuff both tapestries into your bag, but they’re too heavy."
          },
          {
           "do": "check",
           "ability": "str",
           "dc": 18,
           "success": [
            {
             "do": "set",
             "flag": "tap_done"
            },
            {
             "do": "say",
             "text": "With a mighty heave you manage to carry both."
            },
            {
             "do": "gold",
             "amount": 100,
             "item": "Maiden tapestry"
            },
            {
             "do": "gold",
             "amount": 10,
             "item": "Axe tapestry"
            }
           ],
           "fail": [
            {
             "do": "set",
             "flag": "tap_done"
            },
            {
             "do": "ask",
             "text": "You can only carry one.",
             "choices": [
              {
               "label": "Maiden tapestry",
               "then": [
                {
                 "do": "gold",
                 "amount": 100,
                 "item": "Maiden tapestry"
                }
               ]
              },
              {
               "label": "Axe tapestry",
               "then": [
                {
                 "do": "gold",
                 "amount": 10,
                 "item": "Axe tapestry"
                }
               ]
              }
             ]
            }
           ]
          }
         ]
        }
       ]
      }
     ],
     "hole": [
      {
       "do": "ask",
       "text": "A horrible reek rises from the hole. The ground is about ten feet below.",
       "choices": [
        {
         "label": "Jump down",
         "then": [
          {
           "do": "check",
           "ability": "dex",
           "dc": 6,
           "success": [
            {
             "do": "say",
             "text": "You land lightly."
            }
           ],
           "fail": [
            {
             "do": "say",
             "text": "You twist your ankle on landing."
            }
           ]
          },
          {
           "do": "go",
           "room": "pit_chamber"
          }
         ]
        },
        {
         "label": "Stay up",
         "then": []
        }
       ]
      }
     ]
    }
   },
   "bedroom_wing": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "bed_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "bed_intro"
       },
       {
        "do": "page",
        "text": [
         "You swing your body over the icy sill and leap into the dim room. A broken bed lies in the corner, its blanket still well preserved in the cold. A dresser with a shattered mirror sits opposite, and you can almost feel the ghosts of the nobility who once slept here.",
         "Underneath a fine blue chemise in the dresser is a tarnished silver tiara. Smiling, you place both in your sack. Dark stairs lead up into a turret; a corridor runs to more abandoned bedrooms, and onward to the main part of the castle."
        ]
       },
       {
        "do": "gold",
        "amount": 100,
        "item": "Silver tiara"
       },
       {
        "do": "gold",
        "amount": 20,
        "item": "Blue chemise"
       }
      ]
     }
    ],
    "things": {
     "child_room": [
      {
       "do": "if",
       "cond": {
        "flag": "child_done"
       },
       "then": [
        {
         "do": "say",
         "text": "The mattress smells rancid. You’ve seen enough."
        }
       ],
       "else": [
        {
         "do": "set",
         "flag": "child_done"
        },
        {
         "do": "page",
         "text": [
          "Most of the bedroom entries have collapsed. You push on doors until one opens: a child’s bedroom. Old wooden toys lie on the floor. You pick up a finely carved wooden chariot toy holding a white-haired queen figurine. Your niece might like this one."
         ]
        },
        {
         "do": "gold",
         "amount": 10,
         "item": "Chariot toy"
        },
        {
         "do": "ask",
         "text": "The small bed is still intact, but an oily, rancid smell comes from the mattress.",
         "choices": [
          {
           "label": "Lift the mattress",
           "then": [
            {
             "do": "page",
             "text": [
              "Knife in hand, you kick over the mattress and jump back in shock: a half-eaten, bloodless corpse stares up at you. He has only been dead a few weeks, dressed in a wind-torn cloak and well-worn boots. Apparently he was exploring the castle like you. What ate him and stuffed him in this bed is beyond your imagination."
             ]
            }
           ]
          },
          {
           "label": "Leave it",
           "then": []
          }
         ]
        }
       ]
      }
     ],
     "tower_stairs": [
      {
       "do": "if",
       "cond": {
        "flag": "tower_done"
       },
       "then": [
        {
         "do": "say",
         "text": "There is nothing more in the tower."
        }
       ],
       "else": [
        {
         "do": "ask",
         "text": "A spiral stair, worn and icy, climbs into a turret.",
         "choices": [
          {
           "label": "Climb",
           "then": [
            {
             "do": "check",
             "ability": "dex",
             "dc": 10,
             "success": [
              {
               "do": "set",
               "flag": "tower_done"
              },
              {
               "do": "page",
               "text": [
                "Your foot slips once, but your tight hold on the railing saves you. You drag yourself up the last few steps. The lookout tower is barren except for a lone crossbow mounted on the wall. You strap it to your back, and kick the snow beneath to find a single rusty bolt. One shot."
               ]
              },
              {
               "do": "gold",
               "amount": 25,
               "item": "Crossbow"
              }
             ],
             "fail": [
              {
               "do": "say",
               "text": "Some of the stone crumbles underfoot and you slide down the steps, bruised. You may try again."
              }
             ]
            }
           ]
          },
          {
           "label": "Leave it",
           "then": []
          }
         ]
        }
       ]
      }
     ],
     "corridor_stairs": [
      {
       "do": "page",
       "text": [
        "You skip the bedrooms and head down a long, winding hallway. Much to your surprise, this part of the castle looks sturdy and complete. You come to a stairway going down, covered with slick ice."
       ]
      },
      {
       "do": "check",
       "ability": "dex",
       "dc": 8,
       "success": [
        {
         "do": "say",
         "text": "You carefully make your way down."
        }
       ],
       "fail": [
        {
         "do": "say",
         "text": "You slip down the steps and land hard on the stone. You curse your clumsiness."
        }
       ]
      },
      {
       "do": "go",
       "room": "banquet_hall",
       "store": [
        19,
        6
       ]
      }
     ]
    }
   },
   "pit_chamber": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "pit_intro"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "pit_intro"
       },
       {
        "do": "page",
        "text": [
         "You brush yourself off and look around the dimly lit chamber. Your torch is sputtering. Within seconds the darkness closes around you. You can barely make out a worn door a few feet away, indecipherable writing slashed into its wood. The stench is overwhelming."
        ]
       }
      ]
     }
    ],
    "things": {
     "ledge": [
      {
       "do": "ask",
       "text": "The hole you dropped through is ten feet up.",
       "choices": [
        {
         "label": "Climb back out",
         "then": [
          {
           "do": "check",
           "ability": "str",
           "dc": 8,
           "success": [
            {
             "do": "say",
             "text": "You haul yourself up."
            }
           ],
           "fail": [
            {
             "do": "say",
             "text": "You scrape and slip, but get there in the end."
            }
           ]
          },
          {
           "do": "go",
           "room": "banquet_hall",
           "store": [
            10,
            6
           ]
          }
         ]
        },
        {
         "label": "Stay",
         "then": []
        }
       ]
      }
     ],
     "worn_door": [
      {
       "do": "if",
       "cond": {
        "flag": "blood_dead"
       },
       "then": [
        {
         "do": "go",
         "room": "servant_room"
        }
       ],
       "else": [
        {
         "do": "ask",
         "text": "A worn door, slashed with writing.",
         "choices": [
          {
           "label": "Listen at the door",
           "then": [
            {
             "do": "page",
             "text": [
              "You press your ear to the door, holding your breath against the stench. Suddenly you feel horrible pain in your ear. You tear it away, bleeding from hundreds of pores on the side of your face. You gasp and draw your weapon."
             ]
            },
            {
             "do": "ask",
             "text": "Now?",
             "choices": [
              {
               "label": "Run from the castle",
               "then": [
                {
                 "do": "go",
                 "room": "cs_end"
                }
               ]
              },
              {
               "label": "Confront the menace",
               "then": [
                {
                 "do": "page",
                 "text": [
                  "You relight your torch and angrily tear the half-broken door off its hinges. The stench is choking you. The whole room is covered in what can only be blood."
                 ]
                },
                {
                 "do": "store",
                 "col": 19,
                 "row": 4
                },
                {
                 "do": "fight",
                 "encounter": "blood_man"
                }
               ]
              }
             ]
            }
           ]
          },
          {
           "label": "Push the door open",
           "then": [
            {
             "do": "check",
             "ability": "dex",
             "dc": 10,
             "success": [
              {
               "do": "say",
               "text": "You light your torch in time."
              }
             ],
             "fail": [
              {
               "do": "say",
               "text": "You can’t get your torch lit in time. In the dark, you hear a hissing cackle that chills your bones."
              }
             ]
            },
            {
             "do": "page",
             "text": [
              "In the middle of the room you make out a skinny, man-like creature wearing practically nothing. His eyes are bloodshot, his skin a disgusting mottled red. He lets out a half-hiss, half-cackle and stumbles toward you. He will not run from you: only one will remain after this fight."
             ]
            },
            {
             "do": "store",
             "col": 19,
             "row": 4
            },
            {
             "do": "fight",
             "encounter": "blood_man"
            }
           ]
          },
          {
           "label": "Back off",
           "then": []
          }
         ]
        }
       ]
      }
     ]
    }
   },
   "servant_room": {
    "enter": [
     {
      "do": "if",
      "cond": {
       "not": {
        "flag": "servant_intro2"
       }
      },
      "then": [
       {
        "do": "set",
        "flag": "servant_intro2"
       },
       {
        "do": "page",
        "text": [
         "With an unnatural gurgle the gruesome thing falls dead. Lighting a fresh torch, you discover this was once a servant’s chamber. A framed picture on the wall shows a servant tending a striking, white-haired queen. You’re startled to realize the servant in the painting looks like the creature you just fought."
        ]
       }
      ]
     }
    ],
    "things": {
     "painting": [
      {
       "do": "say",
       "text": "The servant in the picture is unmistakably the blood man. What curse turned him into that?"
      }
     ],
     "mattress": [
      {
       "do": "ask",
       "text": "A torn, bloody mattress lies on the floor. Something silver sparkles beneath.",
       "choices": [
        {
         "label": "Rummage through it",
         "then": [
          {
           "do": "check",
           "ability": "con",
           "dc": 10,
           "success": [
            {
             "do": "page",
             "text": [
              "Gritting your teeth, you pull up the bloody, torn mattress. A silver sparkle catches your eye: a beautiful silver and glass scepter. Perhaps it belonged to the noble pictured in this room. Confident you’ve found a great treasure, you throw your burning torch onto the mattress and let the room ignite, determined to clean out the filth of the creature that lived here."
             ]
            },
            {
             "do": "gold",
             "amount": 150,
             "item": "Silver-and-glass scepter"
            },
            {
             "do": "go",
             "room": "cs_end"
            }
           ],
           "fail": [
            {
             "do": "page",
             "text": [
              "You do not have the stomach to rummage through the room’s bloody contents. You decide to return to the castle some other day, perhaps with friends, and discover its secrets in the safety of numbers."
             ]
            },
            {
             "do": "go",
             "room": "cs_end"
            }
           ]
          }
         ]
        },
        {
         "label": "Leave it",
         "then": []
        }
       ]
      }
     ]
    }
   }
  },
  "routines": {},
  "encounters": {
   "ice_fiend": {
    "enemies": [
     {
      "kind": "icefiend",
      "level": 5,
      "name": "Ice Fiend"
     }
    ],
    "win": [
     {
      "do": "set",
      "flag": "fiend_dead"
     },
     {
      "do": "page",
      "text": [
       "You spit a curse at the defeated fiend and quickly search his lair, finding nothing but bloody bones and fiend teeth. You bandage your wounds. Anxious to leave before the fiend finds the courage to come back, you push down a long twisting corridor to a tunnel mouth frozen shut with ice and snow, and pound it open. You push out and feel something hard in front of you: a crumbled statue. You have found the courtyard of the Castle of Madness!"
      ]
     },
     {
      "do": "gold",
      "amount": 10,
      "item": "Ice fiend teeth"
     },
     {
      "do": "go",
      "room": "courtyard"
     }
    ]
   },
   "blood_man": {
    "enemies": [
     {
      "kind": "bloodman",
      "level": 5,
      "name": "Blood Man"
     }
    ],
    "win": [
     {
      "do": "set",
      "flag": "blood_dead"
     }
    ]
   }
  },
  "scenes": {
   "cs_end": [
    {
     "do": "page",
     "text": [
      "You arrive back in the town of Winterhaven a little injured, but safe. You quickly head to the local merchant’s bazaar to sell the wares you found. The merchants are impressed: many of the goods are antiques and quite valuable."
     ]
    },
    {
     "do": "if",
     "cond": {
      "flag": "rescuer"
     },
     "then": [
      {
       "do": "gold",
       "amount": 200,
       "item": "Reward from the Martyrs of War"
      },
      {
       "do": "page",
       "text": [
        "You managed to bring the wounded warrior back to Winterhaven. His name is Jrak Kul, a lieutenant in the town watch and a member of the secretive ‘Martyrs of War’ clan. They reward you handsomely for his safe return (200 gp) and invite you to join their ranks."
       ]
      }
     ]
    },
    {
     "do": "page",
     "text": [
      "Treasure from the Castle of Madness: {loot}.",
      "Total: {gold} gp."
     ]
    },
    {
     "do": "page",
     "style": "victory",
     "text": [
      "Congratulations! You have bested the Castle of Madness, and you have quite the tale to tell at the tavern.",
      "Beyond the Vale of Madness, by J.C. Connors (CC BY-NC 4.0). Play the original, with its artwork and more adventures, at 1shotadventures.com."
     ]
    },
    {
     "do": "endGame"
    }
   ]
  }
 }
};
