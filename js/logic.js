// Act 1 of Mol as data (format "mol-logic"). Both the game and the editor read this; edit it with editor.html.
// Strict JSON inside, so it can be saved/loaded as a .json file.
const DDE_LOGIC = {
  "format": "mol-logic",
  "version": 1,
  "notes": "Act 1 of Mol as data. Edit with editor.html; see README for the script language.",
  "flags": [
    "killedZhalk",
    "killedGoblinsAtGate",
    "spokeZevlor",
    "kaghaDone",
    "defeatedGrove",
    "killedDror",
    "helpedDror",
    "killedGut",
    "brand",
    "killedMinthara",
    "mintharaStartedAttack",
    "killedNere",
    "recruited_laezel",
    "recruited_shadowheart",
    "recruited_gale",
    "recruited_karlach"
  ],
  "art": {
    "artefact": [
      " ◢◣ ",
      "◥██◤",
      " ◥◤ "
    ]
  },
  "screens": {
    "nautiloid_bridge": {
      "enter": [
        {
          "do": "if",
          "cond": {
            "flag": "killedZhalk"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "zhalk_fight"
            }
          ]
        }
      ],
      "things": {}
    },
    "crash_site": {
      "enter": [
        {
          "do": "if",
          "cond": {
            "any": [
              {
                "flag": "recruited_shadowheart"
              },
              {
                "isPC": "shadowheart"
              }
            ]
          },
          "then": [
            {
              "do": "hideThing",
              "id": "recruit_shadowheart"
            },
            {
              "do": "clearCell",
              "col": 9,
              "row": 4
            }
          ]
        },
        {
          "do": "if",
          "cond": {
            "not": {
              "isPC": "shadowheart"
            }
          },
          "then": [
            {
              "do": "hideThing",
              "id": "shadowheart_cut_scene"
            }
          ]
        },
        {
          "do": "if",
          "cond": {
            "has": "gale"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "recruit_gale"
            }
          ]
        }
      ],
      "things": {
        "recruit_gale": [
          {
            "do": "say",
            "text": "You meet a wizard named Gale from the ship. He is also on his way back to Baldur’s Gate."
          },
          {
            "do": "if",
            "cond": {
              "partyFull": true
            },
            "then": [
              {
                "do": "say",
                "text": "Your party is full."
              }
            ],
            "else": [
              {
                "do": "ask",
                "text": "May he join you?",
                "choices": [
                  {
                    "label": "Yes",
                    "then": [
                      {
                        "do": "recruit",
                        "who": "gale"
                      },
                      {
                        "do": "go",
                        "room": "crash_site",
                        "store": [
                          16,
                          3
                        ]
                      }
                    ]
                  },
                  {
                    "label": "No",
                    "then": []
                  }
                ]
              }
            ]
          }
        ]
      }
    },
    "emerald_grove_environs": {
      "enter": [
        {
          "do": "if",
          "cond": {
            "any": [
              {
                "flag": "killedGoblinsAtGate"
              },
              {
                "flag": "mintharaStartedAttack"
              }
            ]
          },
          "then": [
            {
              "do": "hideThing",
              "id": "fight_1"
            },
            {
              "do": "hideThing",
              "id": "fight_2"
            },
            {
              "do": "hideThing",
              "id": "fight_3"
            },
            {
              "do": "hideThing",
              "id": "fight_4"
            },
            {
              "do": "hideThing",
              "id": "fight_5"
            },
            {
              "do": "hideThing",
              "id": "fight_6"
            },
            {
              "do": "clearCell",
              "col": 3,
              "row": 2
            },
            {
              "do": "clearCell",
              "col": 4,
              "row": 2
            },
            {
              "do": "clearCell",
              "col": 5,
              "row": 2
            },
            {
              "do": "clearCell",
              "col": 4,
              "row": 1
            }
          ]
        }
      ],
      "things": {
        "fight_1": [
          {
            "do": "call",
            "routine": "goblin_gate"
          }
        ],
        "fight_2": [
          {
            "do": "call",
            "routine": "goblin_gate"
          }
        ],
        "fight_3": [
          {
            "do": "call",
            "routine": "goblin_gate"
          }
        ],
        "fight_4": [
          {
            "do": "call",
            "routine": "goblin_gate"
          }
        ],
        "fight_5": [
          {
            "do": "call",
            "routine": "goblin_gate"
          }
        ],
        "fight_6": [
          {
            "do": "call",
            "routine": "goblin_gate"
          }
        ]
      }
    },
    "blighted_village": {
      "enter": [
        {
          "do": "if",
          "cond": {
            "has": "karlach"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "recruit_karlach"
            }
          ]
        },
        {
          "do": "if",
          "cond": {
            "has": "laezel"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "recruit_laezel"
            }
          ]
        }
      ],
      "things": {
        "recruit_karlach": [
          {
            "do": "say",
            "text": "A Tiefling barbarian named Karlach hides out among the trees. She is also a survivor of the Mindflayer ship."
          },
          {
            "do": "if",
            "cond": {
              "partyFull": true
            },
            "then": [
              {
                "do": "say",
                "text": "Your party is full."
              }
            ],
            "else": [
              {
                "do": "ask",
                "text": "May she join you?",
                "choices": [
                  {
                    "label": "Yes",
                    "then": [
                      {
                        "do": "recruit",
                        "who": "karlach"
                      },
                      {
                        "do": "go",
                        "room": "blighted_village",
                        "store": [
                          11,
                          3
                        ]
                      }
                    ]
                  },
                  {
                    "label": "No",
                    "then": []
                  }
                ]
              }
            ]
          }
        ],
        "recruit_laezel": [
          {
            "do": "say",
            "text": "You watch a Githyanki fighter slay the last of a group of goblins. She introduces herself as Lae’zel, and she was on the ship."
          },
          {
            "do": "if",
            "cond": {
              "partyFull": true
            },
            "then": [
              {
                "do": "say",
                "text": "Your party is full."
              }
            ],
            "else": [
              {
                "do": "ask",
                "text": "May she join you?",
                "choices": [
                  {
                    "label": "Yes",
                    "then": [
                      {
                        "do": "recruit",
                        "who": "laezel"
                      },
                      {
                        "do": "go",
                        "room": "blighted_village",
                        "store": [
                          19,
                          5
                        ]
                      }
                    ]
                  },
                  {
                    "label": "No",
                    "then": []
                  }
                ]
              }
            ]
          }
        ]
      }
    },
    "goblin_camp": {
      "enter": [
        {
          "do": "if",
          "cond": {
            "flag": "killedDror"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "dror_ragzlin"
            }
          ]
        },
        {
          "do": "if",
          "cond": {
            "flag": "killedGut"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "priestess_gut"
            }
          ]
        },
        {
          "do": "if",
          "cond": {
            "flag": "killedMinthara"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "minthara"
            }
          ]
        },
        {
          "do": "if",
          "comment": "the gate in front of the ladder opens once Gut is dead or you took her brand",
          "cond": {
            "any": [
              {
                "flag": "killedGut"
              },
              {
                "flag": "brand"
              }
            ]
          },
          "then": [
            {
              "do": "clearCell",
              "col": 3,
              "row": 3
            }
          ]
        }
      ],
      "things": {
        "dror_ragzlin": [
          {
            "do": "store",
            "col": 10,
            "row": 4
          },
          {
            "do": "say",
            "text": "Dror Ragzlin, the Hobgoblin leader of this camp, glares at the corpse of a Mind flayer. ‘True Soul,’ he regards you."
          },
          {
            "do": "say",
            "text": "He nods toward the corpse, and asks, telepathically, ‘You ever talk to a dead squid? Now’s your chance.’"
          },
          {
            "do": "ask",
            "text": "You recognize the Mindflayer from the ship you escaped.",
            "choices": [
              {
                "label": "Attack!",
                "then": [
                  {
                    "do": "fight",
                    "encounter": "dror_ragzlin"
                  }
                ]
              },
              {
                "label": "[W] Ask a question",
                "then": [
                  {
                    "do": "check",
                    "ability": "wis",
                    "dc": 10,
                    "success": [
                      {
                        "do": "set",
                        "flag": "helpedDror"
                      },
                      {
                        "do": "say",
                        "text": "You and Dror speak until the spell wears off."
                      },
                      {
                        "do": "xp",
                        "amount": 19
                      }
                    ],
                    "fail": [
                      {
                        "do": "say",
                        "text": "Your questions raise suspicion in Dror’s mind, and he orders an attack!"
                      },
                      {
                        "do": "fight",
                        "encounter": "dror_ragzlin"
                      }
                    ]
                  }
                ]
              },
              {
                "label": "Turn away",
                "then": []
              }
            ]
          }
        ],
        "priestess_gut": [
          {
            "do": "store",
            "col": 3,
            "row": 5
          },
          {
            "do": "say",
            "text": "‘Now, here’s someone special. The Absolute has touched you, hasn’t she?’ asks Gut, the Goblin Priestess."
          },
          {
            "do": "ask",
            "text": "She means to mark your flesh as a sign of devotion.",
            "choices": [
              {
                "label": "Allow it",
                "then": [
                  {
                    "do": "set",
                    "flag": "brand"
                  },
                  {
                    "do": "say",
                    "text": "She brands your arm, and in the pain, you feel her tadpole commune with yours."
                  },
                  {
                    "do": "xp",
                    "amount": 19
                  },
                  {
                    "do": "refresh"
                  }
                ]
              },
              {
                "label": "Attack!",
                "then": [
                  {
                    "do": "fight",
                    "encounter": "priestess_gut"
                  }
                ]
              },
              {
                "label": "Turn away",
                "then": [
                  {
                    "do": "refresh"
                  }
                ]
              }
            ]
          }
        ],
        "minthara": [
          {
            "do": "store",
            "col": 18,
            "row": 3
          },
          {
            "do": "say",
            "text": "Minthara, the Drow General, greets you as a True Soul."
          },
          {
            "do": "if",
            "cond": {
              "all": [
                {
                  "flag": "helpedDror"
                },
                {
                  "flag": "brand"
                }
              ]
            },
            "then": [
              {
                "do": "ask",
                "text": "‘We’re ready to destroy the Druids. Where is the grove?’",
                "choices": [
                  {
                    "label": "Show her on the map",
                    "then": [
                      {
                        "do": "set",
                        "flag": "mintharaStartedAttack"
                      },
                      {
                        "do": "say",
                        "text": "‘Thank you. Meet us there.’"
                      },
                      {
                        "do": "xp",
                        "amount": 19
                      }
                    ]
                  },
                  {
                    "label": "Attack!",
                    "then": [
                      {
                        "do": "fight",
                        "encounter": "minthara"
                      }
                    ]
                  },
                  {
                    "label": "Turn away",
                    "then": []
                  }
                ]
              }
            ],
            "else": [
              {
                "do": "ask",
                "text": "‘I don’t trust you.’",
                "choices": [
                  {
                    "label": "Attack!",
                    "then": [
                      {
                        "do": "fight",
                        "encounter": "minthara"
                      }
                    ]
                  },
                  {
                    "label": "Turn away",
                    "then": []
                  }
                ]
              }
            ]
          }
        ]
      }
    },
    "emerald_grove": {
      "enter": [
        {
          "do": "if",
          "cond": {
            "flag": "spokeZevlor"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "zevlor_auto_dialog"
            }
          ]
        },
        {
          "do": "if",
          "cond": {
            "flag": "defeatedGrove"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "zevlor_auto_dialog"
            },
            {
              "do": "hideThing",
              "id": "kagha"
            },
            {
              "do": "clearCell",
              "col": 4,
              "row": 2
            },
            {
              "do": "clearCell",
              "col": 13,
              "row": 2
            },
            {
              "do": "clearCell",
              "col": 16,
              "row": 2
            },
            {
              "do": "clearCell",
              "col": 3,
              "row": 5
            },
            {
              "do": "clearCell",
              "col": 6,
              "row": 6
            }
          ]
        }
      ],
      "things": {
        "zevlor_auto_dialog": [
          {
            "do": "if",
            "cond": {
              "flag": "mintharaStartedAttack"
            },
            "then": [
              {
                "do": "say",
                "text": "The goblins and the Generals have begun their attack. As they kill and raze, Zevlor and Kagha stand against you."
              },
              {
                "do": "fight",
                "encounter": "grove_leaders"
              }
            ],
            "else": [
              {
                "do": "set",
                "flag": "spokeZevlor"
              },
              {
                "do": "say",
                "text": "You are greeted by a Tiefling named Zevlor, who thanks you for your help. He tells you of his group’s struggle."
              },
              {
                "do": "say",
                "text": "They are refugees, seeking temporary shelter in the grove as they escape the destruction of their home city, Elturel."
              },
              {
                "do": "say",
                "text": "The grove is home to the druids. Some are kind, or at least sympathetic. Others are not."
              },
              {
                "do": "if",
                "cond": {
                  "all": [
                    {
                      "flag": "killedDror"
                    },
                    {
                      "flag": "killedGut"
                    },
                    {
                      "flag": "killedMinthara"
                    }
                  ]
                },
                "then": [
                  {
                    "do": "say",
                    "text": "You tell Zevlor of the three generals you defeated at the Goblin camp. He asks you to inform the Druid leader, Kagha."
                  }
                ],
                "else": [
                  {
                    "do": "say",
                    "text": "The goblins at the gate came from a camp to the west. If their leaders aren’t killed, the Druids will seal the Grove."
                  }
                ]
              },
              {
                "do": "refresh"
              }
            ]
          }
        ]
      }
    },
    "underdark": {
      "enter": [
        {
          "do": "if",
          "cond": {
            "flag": "killedNere"
          },
          "then": [
            {
              "do": "hideThing",
              "id": "duergar_guard"
            }
          ]
        }
      ],
      "things": {
        "duergar_guard": [
          {
            "do": "store",
            "col": 2,
            "row": 7
          },
          {
            "do": "say",
            "text": "A Duergar dwarf stands at the path to the Shadow-Cursed Lands. ‘You’ll need protection to go any farther,’ he says."
          },
          {
            "do": "ask",
            "text": "‘Some of our miners and a True Soul were trapped in an accident. Free them, and we’ll give you a Moon Lantern.’",
            "choices": [
              {
                "label": "Help",
                "then": [
                  {
                    "do": "say",
                    "text": "You follow the guard into this fortress, the Grymforge. Once inside, and with the help of explosives, everyone is freed."
                  },
                  {
                    "do": "say",
                    "text": "The True Soul, Nere, berates the enslaved gnomes, killing some in his rage. He then orders an attack on your party."
                  },
                  {
                    "do": "fight",
                    "encounter": "nere"
                  }
                ]
              },
              {
                "label": "Turn away",
                "then": []
              }
            ]
          }
        ]
      }
    }
  },
  "routines": {
    "dialog_mindflayer_captain": [
      {
        "do": "say",
        "text": "You see a Mindflayer fighting a Cambion.\n‘Get to the transponder! I’ll hold them off.’"
      }
    ],
    "dialog_kagha": [
      {
        "do": "say",
        "text": "Kagha, self-named First Druid, regards you coldly."
      },
      {
        "do": "if",
        "cond": {
          "flag": "kaghaDone"
        },
        "then": [],
        "else": [
          {
            "do": "if",
            "cond": {
              "all": [
                {
                  "flag": "killedDror"
                },
                {
                  "flag": "killedGut"
                },
                {
                  "flag": "killedMinthara"
                }
              ]
            },
            "then": [
              {
                "do": "set",
                "flag": "kaghaDone"
              },
              {
                "do": "say",
                "text": "Kagha calls off the rite. That evening, a group of Tieflings and Druids join your camp to revel in the goblins’ defeat."
              },
              {
                "do": "xp",
                "amount": 20,
                "comment": "reaching level 5 the peaceful way: gate (34) + three generals (3x30) + this = 144"
              }
            ],
            "else": [
              {
                "do": "say",
                "text": "We’re about to enact the Rite of Thorns and seal the grove, so these followers of the Absolute can not harm us."
              },
              {
                "do": "say",
                "text": "If you defeat their three generals, we will stop. Else, I suggest you leave."
              }
            ]
          }
        ]
      }
    ],
    "goblin_gate": [
      {
        "do": "store",
        "col": 4,
        "row": 4
      },
      {
        "do": "say",
        "text": "A cadre of Goblins is attacking a group of Tieflings and Druids."
      },
      {
        "do": "ask",
        "text": "Will you intervene?",
        "choices": [
          {
            "label": "Attack!",
            "then": [
              {
                "do": "fight",
                "encounter": "goblins_at_the_gate"
              }
            ]
          },
          {
            "label": "Turn away",
            "then": []
          }
        ]
      }
    ]
  },
  "encounters": {
    "nautiloid_zhalk": {
      "enemies": [
        {
          "kind": "cambion",
          "level": 8,
          "name": "Cmdr Zhalk"
        },
        {
          "kind": "cambion",
          "level": 1
        }
      ],
      "win": [
        {
          "do": "set",
          "flag": "killedZhalk"
        },
        {
          "do": "xp",
          "amount": 34
        }
      ]
    },
    "dror_ragzlin": {
      "enemies": [
        {
          "kind": "hobgoblin",
          "level": 5,
          "name": "D. Ragzlin"
        },
        {
          "kind": "goblin"
        },
        {
          "kind": "goblin"
        },
        {
          "kind": "goblin"
        }
      ],
      "win": [
        {
          "do": "set",
          "flag": "killedDror"
        },
        {
          "do": "xp",
          "amount": 30
        }
      ]
    },
    "priestess_gut": {
      "enemies": [
        {
          "kind": "goblin",
          "level": 5,
          "name": "Gut"
        },
        {
          "kind": "goblin"
        }
      ],
      "win": [
        {
          "do": "set",
          "flag": "killedGut"
        },
        {
          "do": "xp",
          "amount": 30
        }
      ]
    },
    "minthara": {
      "enemies": [
        {
          "kind": "drow",
          "level": 6,
          "name": "Minthara"
        },
        {
          "kind": "goblin"
        }
      ],
      "win": [
        {
          "do": "set",
          "flag": "killedMinthara"
        },
        {
          "do": "xp",
          "amount": 30
        }
      ]
    },
    "goblins_at_the_gate": {
      "enemies": [
        {
          "kind": "goblin"
        },
        {
          "kind": "goblin"
        },
        {
          "kind": "goblin"
        },
        {
          "kind": "goblin"
        }
      ],
      "win": [
        {
          "do": "set",
          "flag": "killedGoblinsAtGate"
        },
        {
          "do": "xp",
          "amount": 34
        }
      ]
    },
    "grove_leaders": {
      "enemies": [
        {
          "name": "Zevlor",
          "stats": [
            16,
            14,
            15,
            10,
            11,
            17
          ],
          "race": "tiefling",
          "class": "fighter",
          "level": 4
        },
        {
          "name": "Kagha",
          "stats": [
            16,
            16,
            14,
            14,
            16,
            14
          ],
          "race": "elf",
          "class": "fighter",
          "level": 5
        }
      ],
      "win": [
        {
          "do": "set",
          "flag": "defeatedGrove"
        },
        {
          "do": "xp",
          "amount": 32
        }
      ]
    },
    "nere": {
      "enemies": [
        {
          "kind": "drow",
          "level": 19,
          "name": "Nere"
        },
        {
          "kind": "duergar",
          "level": 12,
          "name": "Thrinn"
        },
        {
          "kind": "duergar",
          "level": 11,
          "name": "Brithvar"
        },
        {
          "kind": "duergar",
          "level": 10,
          "name": "Dalthar"
        }
      ],
      "win": [
        {
          "do": "set",
          "flag": "killedNere"
        }
      ]
    }
  },
  "scenes": {
    "cs_opening": [
      {
        "do": "page",
        "text": [
          "As you navigate the bustling streets of Baldur’s Gate, your attention is pulled to the crowd by gasps. You see a swirl of ashy particulate settling in the air."
        ]
      },
      {
        "do": "page",
        "text": [
          "Suddenly, people around you disappear in puffs of smoke, and others scatter. You run, but feel a strange sensation as you are taken."
        ]
      },
      {
        "do": "page",
        "text": [
          "When you awake, you are bound tightly, and face to face with a terrifying creature; humanoid, but with tentacles dangling from its face. It holds up a small creature, and places it on your face. The tadpole wriggles under your eye, and tears its way to its resting place."
        ]
      },
      {
        "do": "page",
        "text": [
          "You pass out from the pain.",
          "Later, you are jolted awake as you’re thrown to the floor. You are, apparently, on a ship, and it’s under attack. Now is your moment to escape."
        ]
      },
      {
        "do": "go",
        "room": "nautiloid_bridge"
      }
    ],
    "cs_crash": [
      {
        "do": "page",
        "text": [
          "You grasp the controls, somehow knowing what to do. The ship teleports, just missing a mountain, and careens over the River Chionthar outside the city. It breaks up, leaving you in free-fall. Mysteriously, you stop just above the ground, and float down gently."
        ]
      },
      {
        "do": "go",
        "room": "crash_site"
      }
    ],
    "cs_recruit_shadowheart": [
      {
        "do": "reveal",
        "steps": [
          {
            "text": "You are met by a half-elf calling herself Shadowheart. Like you, she was taken near Baldur’s Gate, and infected with the Mindflayers’ parasite."
          },
          {
            "art": "artefact"
          },
          {
            "text": "A mysterious artefact leaps from her pouch. You don’t pry, but feel you should travel together."
          }
        ]
      },
      {
        "do": "recruit",
        "who": "shadowheart"
      },
      {
        "do": "go",
        "room": "crash_site"
      }
    ],
    "cs_shadowheart_intro": [
      {
        "do": "reveal",
        "steps": [
          {
            "text": "You feel a stir in your pouch as a mysterious artefact shakes violently."
          },
          {
            "art": "artefact"
          },
          {
            "text": "All you can remember is that you must return it to Baldur’s Gate."
          }
        ]
      },
      {
        "do": "disableThing",
        "screen": "crash_site",
        "id": "shadowheart_cut_scene",
        "comment": "play once (the original replayed it on every pass)"
      },
      {
        "do": "go",
        "room": "crash_site"
      }
    ],
    "cs_act_1_end": [
      {
        "do": "page",
        "text": [
          "The party presses on, following the road to Baldur’s Gate that cuts through the treacherous Shadow-Cursed lands, past the mysterious Moonrise Towers."
        ]
      },
      {
        "do": "page",
        "text": [
          "End of Act 1"
        ],
        "style": "over"
      },
      {
        "do": "endGame"
      }
    ]
  }
};
