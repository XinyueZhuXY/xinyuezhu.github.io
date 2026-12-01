/* Step data carried over from the earlier page (same improvement runs); endpoints are the paper's Table 2 and 3. */
window.FIXES = {
 "libero6": {
  "summary": "Gripper commands that end when the fingers stop, a radial rim grasp and longer training take SmolVLA from 28% to 98%.",
  "lead": "Gripper commands that end when the fingers stop, a radial rim grasp and longer training",
  "devn": 30,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "With the first privileged code’s demos (379 over ten tasks, 25k training steps, one action per chunk), the policy in most failures froze in place with the mug still on the table.",
    "dev": [
     8,
     30
    ],
    "devpct": 26.7,
    "test": 28.0
   },
   {
    "title": "Gripper stops when the fingers stop",
    "property": "consistency",
    "what": "In every task, each gripper close or open ended with a fixed hold after the fingers had stopped, where the policy froze; the gripper now closes only until the jaw gap stops changing. With 1,589 such demos and 25 actions per chunk, the policy no longer froze, but here it closed about 13 mm outside the mug rim and never lifted the mug.",
    "dev": [
     7,
     30
    ],
    "devpct": 23.3,
    "test": null,
    "diff": {
     "file": "initial/t6 → refined/t6: workflow/workflow.json (grasp_mug.close)",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"settle_steps\": 20"
      ],
      [
       "-",
       "\"tool\": \"robot.close_gripper\""
      ],
      [
       "+",
       "\"type\": \"script\","
      ],
      [
       "+",
       "\"close\": true,"
      ],
      [
       "+",
       "\"max_steps\": 20"
      ],
      [
       "+",
       "\"script\": \"scripts/common/grip_until_still.py\""
      ]
     ],
     "caption": "A fixed 20-step close replaced by closing until the jaw gap stops changing"
    }
   },
   {
    "title": "Radial rim grasp, one finger inside",
    "property": "robustness",
    "what": "The privileged code pinched the mug rim with both fingers outside, a chord grasp that tolerated only about 4 mm of outward error. It now closes along the radius with one finger inside the mug, which tolerates centimetres of error. New demos for this task (about 300) come only from the new program; trained 50k steps.",
    "dev": [
     23,
     30
    ],
    "devpct": 76.7,
    "test": null,
    "diff": {
     "file": "initial/t6 → refined/t6: workflow/workflow.json (grasp_mug.compute_grasp)",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"side_deg\": 0.0,"
      ],
      [
       "-",
       "\"depth_below_rim\": 0.025"
      ],
      [
       "+",
       "\"depth_below_rim\": 0.025,"
      ],
      [
       "+",
       "\"mode\": \"radial\""
      ]
     ],
     "caption": "The rim grasp switched from the chord mode to the radial mode"
    }
   },
   {
    "title": "Longer training",
    "property": "recipe",
    "what": "The same 3,099 demos trained for 200k steps instead of 50k (the official recipe uses 25k), still executing 25 actions per chunk.",
    "dev": [
     28,
     30
    ],
    "devpct": 93.3,
    "test": 98.0,
    "diff": {
     "file": "jobs 0048_train (mix3_50k) → 0080_train (mix3_200k_b), 0145_submit",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"steps\": 50000,"
      ],
      [
       "+",
       "\"steps\": 200000,"
      ],
      [
       " ",
       "\"episodes\": 3099,"
      ],
      [
       " ",
       "\"n_action_steps\": 25"
      ]
     ],
     "caption": "Four times the training steps on the same data"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/libero6_before.mp4",
    "src": "bm",
    "poster": "assets/media/fixes/libero6_before.jpg",
    "what": "With the benchmark data, the policy closes the gripper on the edge of the mug rim, lifts away empty and leaves the mug on the table.",
    "speed": "1x"
   },
   "after": {
    "file": "assets/media/fixes/libero6_after.mp4",
    "poster": "assets/media/fixes/libero6_after.jpg",
    "what": "With the final code data, the policy moves the pudding right of the plate, grips the mug rim with one finger inside and sets the mug on the plate.",
    "speed": "1x"
   }
  }
 },
 "square": {
  "summary": "Grasping lower, noisy demos and longer training take BC-RNN from 0% to 100%.",
  "lead": "Grasping lower, noisy demos and longer training",
  "devn": 50,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "With the first privileged code’s demos, the policy closed the gripper too high and never picked up the nut.",
    "dev": [
     1,
     50
    ],
    "devpct": 2.0,
    "test": 0.0
   },
   {
    "title": "Smoother turning",
    "property": "consistency",
    "what": "The new privileged code moves and turns the wrist at the same time, instead of stopping to turn in place.",
    "dev": [
     25,
     50
    ],
    "devpct": 50.0,
    "test": null,
    "diff": {
     "file": "initial/workflow/workflow.json → teacher/s1/teacher.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "\"$ref\": \"plan_grasp.turn_half_pose\""
      ],
      [
       "-",
       "\"$ref\": \"plan_grasp.turn_pose\""
      ],
      [
       "-",
       "\"$ref\": \"compute_align.align_pose\""
      ],
      [
       "+",
       "def cmd(self, obs, pos_target, psi_target, grip, vmax=0.5, k=1.0, rmax=0.25):"
      ],
      [
       "+",
       "dp = k * (np.asarray(pos_target) - p)"
      ],
      [
       "+",
       "rot = tilt + np.array([0, 0, dyaw])"
      ],
      [
       "+",
       "return np.concatenate([a_pos, a_rot, [grip]])"
      ]
     ],
     "caption": "Separate half-turn and align moves replaced by one blended move-and-turn command"
    }
   },
   {
    "title": "Grasp lower, against the table",
    "property": "robustness",
    "what": "The policy closed about 14 mm above the nut’s center, so the privileged code now grasps the handle low, down at the table, where the policy can repeat it.",
    "dev": [
     33,
     50
    ],
    "devpct": 66.0,
    "test": null,
    "diff": {
     "file": "refined/teacher.py (s4)",
     "lang": "python",
     "lines": [
      [
       "-",
       "GRASP_DZ = 0.003        # grip site above nut centre at the grasp"
      ],
      [
       "+",
       "GRASP_DZ = -0.003       # grip-site target at the grasp: the fingers stop on the table at about …"
      ],
      [
       "+",
       "# so the pads cover the whole 2 cm handle and a high arrival still overlaps it"
      ],
      [
       "-",
       "nut_t = np.array([PEG[0], PEG[1], LOWER_Z])"
      ],
      [
       "+",
       "# funnel: near the peg top, descend only while the ring is centred and square on the peg"
      ],
      [
       "+",
       "if npos[2] > PEG_TOP + 0.002 and (xy_err > 0.005 or nut_yaw_err > 5.0):"
      ],
      [
       "+",
       "nut_t = np.array([PEG[0], PEG[1], z_t])"
      ]
     ],
     "caption": "Grasp target below nut centre; descend onto peg only while centred"
    }
   },
   {
    "title": "Collect noisy demos",
    "property": "robustness",
    "what": "Demos are recorded while small random errors are added to the robot’s moves, so they show how to recover.",
    "dev": [
     48,
     50
    ],
    "devpct": 96.0,
    "test": null,
    "diff": {
     "file": "results/jobs/0012_collect → 0013_collect",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"name\": \"s4_clean\","
      ],
      [
       "-",
       "\"action_noise\": 0.0"
      ],
      [
       "+",
       "\"name\": \"s4_n10\","
      ],
      [
       "+",
       "\"action_noise\": 0.1"
      ]
     ],
     "caption": "Same s4 code, demos collected with action noise 0.1"
    }
   },
   {
    "title": "Train twice as long",
    "property": "recipe",
    "what": "The same 200 demos, trained for 400k steps instead of 200k.",
    "dev": [
     50,
     50
    ],
    "devpct": 100.0,
    "test": 100.0,
    "diff": {
     "file": "results/jobs/0015_train → 0026_train",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"s4_n10:200\""
      ],
      [
       "-",
       "\"probe\": false,"
      ],
      [
       "+",
       "\"probe\": true,"
      ],
      [
       "+",
       "\"steps\": 400000,"
      ]
     ],
     "caption": "Same 200 noisy demos, trained 400k steps instead of default 200k"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/square_before.mp4",
    "poster": "assets/media/fixes/square_before.jpg",
    "what": "Gripper closes above the handle, misses, nut stays on table",
    "speed": "1x"
   },
   "after": {
    "file": "assets/media/fixes/square_after.mp4",
    "poster": "assets/media/fixes/square_after.jpg",
    "what": "Grasps nut low on handle and drops it onto the peg",
    "speed": "1x"
   }
  }
 },
 "three_piece_assembly": {
  "summary": "One fixed order of moves, noisy demos at mixed noise levels and 5× training take BC-Transformer from 15.5% to 97%.",
  "lead": "One fixed order of moves, noisy demos at mixed noise levels and 5× training",
  "devn": 50,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "The first privileged code used a varying number of fitting moves and turned in place; its policy rarely finished.",
    "dev": [
     8,
     50
    ],
    "devpct": 16.0,
    "test": 15.5
   },
   {
    "title": "Same moves every time",
    "property": "consistency",
    "what": "The new privileged code always does the same moves in the same order, and each move ends when something visible happens.",
    "dev": [
     11,
     50
    ],
    "devpct": 22.0,
    "test": null,
    "diff": {
     "file": "initial/workflow/workflow.json → refined/teacher.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "\"rotate_align\": {"
      ],
      [
       "-",
       "\"mate_6\": {"
      ],
      [
       "-",
       "\"xmate_1\": {"
      ],
      [
       "+",
       "DOWN = np.array([1.0, 0.0, 0.0, 0.0])          # xyzw, hand pointing down"
      ],
      [
       "+",
       "STEPS = [\"p1_approach\", \"p1_descend\", \"p1_close\", \"p1_lift\", \"p1_transport\", \"p1_lower\", \"p1_realign\","
      ],
      [
       "+",
       "\"p1_release\", \"p1_retreat\", \"p2_approach\", \"p2_descend\", \"p2_close\", \"p2_lift\", \"p2_transport\","
      ]
     ],
     "caption": "Graph of rotations and up to six mating moves replaced by fixed named steps"
    }
   },
   {
    "title": "Collect noisy demos",
    "property": "robustness",
    "what": "Pieces arrived 7–17 mm off target, so demos are recorded with small random errors that the privileged code corrects.",
    "dev": [
     41,
     50
    ],
    "devpct": 82.0,
    "test": null,
    "diff": {
     "file": "results/jobs/0007_collect → 0008_collect",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"name\": \"sv8_clean\","
      ],
      [
       "-",
       "\"action_noise\": 0.0"
      ],
      [
       "+",
       "\"name\": \"sv8_noise05\","
      ],
      [
       "+",
       "\"action_noise\": 0.05"
      ]
     ],
     "caption": "Same smooth_v8 code, demos collected with action noise 0.05"
    }
   },
   {
    "title": "Stronger noise",
    "property": "robustness",
    "what": "The demos use larger random errors (held-out success 91.5%).",
    "dev": [
     49,
     50
    ],
    "devpct": 98.0,
    "test": 91.5,
    "diff": {
     "file": "results/jobs/0014_train → 0047_train",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"sv8_noise05\""
      ],
      [
       "+",
       "\"sv8_noise15\","
      ],
      [
       "+",
       "\"sv8_noise15b\""
      ],
      [
       "-",
       "\"episodes\": 939,"
      ],
      [
       "+",
       "\"episodes\": 946,"
      ]
     ],
     "caption": "Training data switched to noise-0.15 demos (two collections, 946 demos)"
    }
   },
   {
    "title": "Mix noise levels",
    "property": "robustness",
    "what": "Demos with small, medium and large errors are mixed (1,000 demos) and trained longer; at 400k steps held-out success was 95.5%.",
    "dev": [
     50,
     50
    ],
    "devpct": 100.0,
    "test": 95.5,
    "diff": {
     "file": "results/jobs/0047_train → 0045_train",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"sv8_noise15\","
      ],
      [
       "-",
       "\"sv8_noise15b\""
      ],
      [
       "+",
       "\"sv8_noise05:334\","
      ],
      [
       "+",
       "\"sv8_noise10:333\","
      ],
      [
       "+",
       "\"sv8_noise15b:333\""
      ],
      [
       "+",
       "\"steps\": 1000000,"
      ]
     ],
     "caption": "Equal mix of noise 0.05/0.1/0.15, 1,000 demos, 1M-step schedule"
    }
   },
   {
    "title": "Train 5× as long",
    "property": "recipe",
    "what": "The same training run, kept until its last checkpoint at 1M steps.",
    "dev": [
     50,
     50
    ],
    "devpct": 100.0,
    "test": 97.0,
    "diff": {
     "file": "results/jobs/0060_submit → 0068_submit",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"run\": \"sv8n3mix_L1Mb\","
      ],
      [
       "-",
       "\"step\": \"400000\""
      ],
      [
       "+",
       "\"step\": \"last\""
      ]
     ],
     "caption": "Same run submitted at its last (1M-step) checkpoint instead of 400k"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/three_piece_assembly_before.mp4",
    "poster": "assets/media/fixes/three_piece_assembly_before.jpg",
    "what": "First piece placed; second piece knocked off beside base",
    "speed": "2x"
   },
   "after": {
    "file": "assets/media/fixes/three_piece_assembly_after.mp4",
    "poster": "assets/media/fixes/three_piece_assembly_after.jpg",
    "what": "Final policy succeeds",
    "speed": "1x"
   }
  }
 },
 "pick_dual_bottles": {
  "summary": "A deeper grip on each bottle and twice the demos take Diffusion Policy from 85.5% to 100%.",
  "lead": "A deeper grip on each bottle and twice the demos",
  "devn": 200,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "Almost every failure dropped one bottle right after grabbing it.",
    "dev": [
     162,
     200
    ],
    "devpct": 81.0,
    "test": 85.5
   },
   {
    "title": "Grip the bottle deeper",
    "property": "robustness",
    "what": "Bottles slipped when the hand stopped a little short, so the privileged code now grips 1.4 cm past the bottle’s center instead of 1 cm before it.",
    "dev": [
     179,
     200
    ],
    "devpct": 89.5,
    "test": null,
    "diff": {
     "file": "workflow/scripts/grasp_bottles/plan_bottle_grasps.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "depth_m: float = 0.01,"
      ],
      [
       "+",
       "depth_m: float = -0.014,"
      ],
      [
       " ",
       "tcp = (bx - depth_m * a[0], by - depth_m * a[1], table_z + h)"
      ]
     ],
     "caption": "Gripper centre moved from 1 cm short to 1.4 cm past bottle axis"
    }
   },
   {
    "title": "Twice the demos",
    "property": "recipe",
    "what": "100 demos instead of 50, with another training seed.",
    "dev": [
     200,
     200
    ],
    "devpct": 100.0,
    "test": 100.0,
    "diff": {
     "file": "results/jobs/0018_train → 0044_train",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"d15a\","
      ],
      [
       "+",
       "\"d15s50\""
      ],
      [
       "-",
       "\"seed\": 101,"
      ],
      [
       "+",
       "\"seed\": 104,"
      ],
      [
       "-",
       "\"episodes\": 50,"
      ],
      [
       "+",
       "\"episodes\": 100,"
      ]
     ],
     "caption": "Second 50-demo deep15 set added (100 demos), training seed 104"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/pick_dual_bottles_before.mp4",
    "poster": "assets/media/fixes/pick_dual_bottles_before.jpg",
    "what": "Left arm grasps the coke bottle, it slips and falls",
    "speed": "1x"
   },
   "after": {
    "file": "assets/media/fixes/pick_dual_bottles_after.mp4",
    "poster": "assets/media/fixes/pick_dual_bottles_after.jpg",
    "what": "Both bottles grasped deep and lifted together",
    "speed": "1x"
   }
  }
 },
 "kitchen": {
  "summary": "Noisy demos, 5× training and three fixes to the privileged code take Diffusion Policy from 33.5% to 98%.",
  "lead": "Noisy demos, 5× training and three fixes to the privileged code",
  "devn": 100,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "Failed runs drifted off the privileged code’s path and never got back, mostly at the bread or the pot.",
    "dev": [
     26,
     100
    ],
    "devpct": 26.0,
    "test": 33.5
   },
   {
    "title": "Collect noisy demos",
    "property": "robustness",
    "what": "Demos are recorded with small random errors, so they show the way back to the path.",
    "dev": [
     54,
     100
    ],
    "devpct": 54.0,
    "test": null,
    "diff": {
     "file": "results/jobs/0006_collect/job.json",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"graph\": \"base\","
      ],
      [
       "+",
       "\"name\": \"base_n05\","
      ],
      [
       "+",
       "\"action_noise\": 0.05"
      ]
     ],
     "caption": "Initial code re-collected with action noise 0.05 (round-0 data was clean)"
    }
   },
   {
    "title": "Train 3× as long",
    "property": "recipe",
    "what": "The official 100k training steps were not enough for this eight-part task; 300k steps.",
    "dev": [
     78,
     100
    ],
    "devpct": 78.0,
    "test": null,
    "diff": {
     "file": "results/jobs/0012_train → 0025_train",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"base_n05\""
      ],
      [
       "-",
       "\"steps\": 100000"
      ],
      [
       "+",
       "\"steps\": 300000,"
      ]
     ],
     "caption": "Same noisy demos trained 300k instead of the official 100k steps"
    }
   },
   {
    "title": "Remove pauses",
    "property": "observability",
    "what": "The privileged code kept pressing a switch already on, kept pushing a pot already down and held still after grasping; these waits are gone, the bread is always grasped from one side, and training runs 500k steps.",
    "dev": [
     99,
     100
    ],
    "devpct": 99.0,
    "test": 92.0,
    "diff": {
     "file": "teacher/t4_settle (workflow.json, plan_pot_carry.py, plan_bread_grasp.py)",
     "lang": "python",
     "lines": [
      [
       "+",
       "\"max_steps\": 20,"
      ],
      [
       "+",
       "\"tolerance\": 0.004,"
      ],
      [
       "-",
       "PLACE_ABOVE_M = 0.004  # release with the pot floor this far above the target surface"
      ],
      [
       "+",
       "PLACE_ABOVE_M = 0.015  # t3: set the pot down from just above the surface; the lower converges in th …"
      ],
      [
       "-",
       "\"settle_steps\": 15"
      ],
      [
       "+",
       "\"settle_steps\": 8"
      ],
      [
       "-",
       "LONG_GRIP_MIN_TILT_DEG = 15.0  # the long-side grip holds less well; only where the lean needs it"
      ],
      [
       "+",
       "LONG_GRIP_MIN_TILT_DEG = 999.0  # t2: always grip across the short side (one visible mode)  # the lo …"
      ],
      [
       "+",
       "\"steps\": 500000,"
      ]
     ],
     "caption": "Switch push capped, pot released in air, shorter hold, one bread grip; 500k steps"
    }
   },
   {
    "title": "One bread angle",
    "property": "consistency",
    "what": "The policy hovered between the privileged code’s two wrist angles for the bread, so the privileged code now always uses one angle.",
    "dev": [
     96,
     100
    ],
    "devpct": 96.0,
    "test": 98.0,
    "diff": {
     "file": "refined/workflow/scripts/grasp_bread/plan_bread_grasp.py (t5_fixyaw)",
     "lang": "python",
     "lines": [
      [
       "+",
       "FIXED_JAW_DEG = 0.0"
      ],
      [
       "+",
       "# t5: one fixed wrist heading for every bread (jaws close along world x, the hand keeps its"
      ],
      [
       "+",
       "# start yaw); the 80 mm jaw spans the 58 mm bread diagonal at any yaw and squares it up on closing,"
      ],
      [
       "+",
       "jaw_deg, across = FIXED_JAW_DEG, \"any\""
      ]
     ],
     "caption": "Every bread grasped at one fixed wrist heading, no yaw-dependent turn"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/kitchen_before.mp4",
    "poster": "assets/media/fixes/kitchen_before.jpg",
    "what": "Pot on stove, then repeatedly misses the bread and gives up",
    "speed": "2x"
   },
   "after": {
    "file": "assets/media/fixes/kitchen_after.mp4",
    "poster": "assets/media/fixes/kitchen_after.jpg",
    "what": "Stove on, pot placed, bread in pot, pot served",
    "speed": "2x"
   }
  }
 },
 "put_pot": {
  "summary": "A deeper handle grip, no pauses, a low carry and longer action chunks take Diffusion Policy from 2.5% to 97.5%.",
  "lead": "A deeper handle grip, no pauses, a low carry and longer action chunks",
  "devn": 150,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "The policy’s open hands pushed the pot away while reaching for it.",
    "dev": [
     0,
     100
    ],
    "devpct": 0.0,
    "test": 2.5
   },
   {
    "title": "Grip the handle deeper",
    "property": "robustness",
    "what": "The wire handle now sits 4 cm into the fingers instead of 2 cm, the pauses after lifting and before letting go are gone, and demos get small random errors.",
    "dev": [
     133,
     150
    ],
    "devpct": 88.7,
    "test": null,
    "diff": {
     "file": "teacher/v2/workflow/scripts/pot/{plan_handles,carry_place}.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "wire_dz_at_150: float = -0.0015, leg_behind_tip: float = 0.02,"
      ],
      [
       "+",
       "wire_dz_at_150: float = -0.0015, leg_behind_tip: float = 0.04,"
      ],
      [
       "-",
       "lower_speed: float = 0.03, hold_after_lift: int = 12, min_opening: float = 0.02) -> Output:"
      ],
      [
       "+",
       "lower_speed: float = 0.03, hold_after_lift: int = 0, min_opening: float = 0.02) -> Output:"
      ],
      [
       "-",
       "ctx.tool(\"robot.wait_steps\", frames=6)"
      ],
      [
       "+",
       "\"action_noise\": 0.01"
      ]
     ],
     "caption": "Wire seated 4 cm deep, lift hold and pre-release wait removed, noise 0.01"
    }
   },
   {
    "title": "Longer action chunks",
    "property": "recipe",
    "what": "The same policy carries out 12 predicted actions before re-planning, instead of 8.",
    "dev": [
     143,
     150
    ],
    "devpct": 95.3,
    "test": 89.0,
    "diff": {
     "file": "results/jobs/0042_eval → 0046_eval",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"run\": \"v2_100\","
      ],
      [
       "-",
       "\"name\": \"v2_100_last_s50\","
      ],
      [
       "+",
       "\"name\": \"v2_100_k12_s50\","
      ],
      [
       "+",
       "\"n_action_steps\": 12"
      ]
     ],
     "caption": "Same policy run with 12 executed actions per chunk (default 8)"
    }
   },
   {
    "title": "Carry low, no stop",
    "property": "consistency",
    "what": "The policy hovered where the privileged code stopped high above the cooktop, so the privileged code now carries the pot low and sets it straight down (handle 5 cm deep).",
    "dev": [
     147,
     150
    ],
    "devpct": 98.0,
    "test": 94.0,
    "diff": {
     "file": "refined/workflow/scripts/pot/{plan_handles,carry_place}.py (v6)",
     "lang": "python",
     "lines": [
      [
       "-",
       "lift: float = 0.10, lift_min: float = 0.075, place_clear: float = 0.012,"
      ],
      [
       "+",
       "lift: float = 0.10, lift_min: float = 0.075, place_clear: float = 0.012, carry_dz: float = 0.04,"
      ],
      [
       "-",
       "\"carry\": g + shift + [0, 0, lift], \"place\": g + shift, \"retreat\": g + shift - ret * d}"
      ],
      [
       "+",
       "\"carry\": g + shift + [0, 0, carry_dz], \"place\": g + shift, \"retreat\": g + shift - ret * d}"
      ],
      [
       "-",
       "lower_speed: float = 0.03, hold_after_lift: int = 0, min_opening: float = 0.02) -> Output:"
      ],
      [
       "+",
       "lower_speed: float = 0.04, hold_after_lift: int = 0, min_opening: float = 0.02) -> Output:"
      ],
      [
       "-",
       "wire_dz_at_150: float = -0.0015, leg_behind_tip: float = 0.04,"
      ],
      [
       "+",
       "wire_dz_at_150: float = -0.0015, leg_behind_tip: float = 0.05,"
      ]
     ],
     "caption": "Carry to 4 cm above place pose, faster final descent, wire seated 5 cm"
    }
   },
   {
    "title": "Pick the best training run",
    "property": "recipe",
    "what": "Same data and recipe; the best of three training seeds on the development scenes.",
    "dev": [
     148,
     150
    ],
    "devpct": 98.7,
    "test": 97.5,
    "diff": {
     "file": "results/jobs/0050_train → 0070_train",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"v6_100a\""
      ],
      [
       "-",
       "\"seed\": 102,"
      ],
      [
       "+",
       "\"seed\": 105,"
      ]
     ],
     "caption": "Same 100 v6 demos, training seed 105 (best of 102/105/106)"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/put_pot_before.mp4",
    "ar": "4 / 3",
    "src": "bm",
    "poster": "assets/media/fixes/put_pot_before.jpg",
    "what": "With the benchmark data, the policy lifts the pot by its handles, swings it and drops it on its side, away from the cooktop.",
    "speed": "2x"
   },
   "after": {
    "file": "assets/media/fixes/put_pot_after.mp4",
    "ar": "4 / 3",
    "poster": "assets/media/fixes/put_pot_after.jpg",
    "what": "With the final code data, the policy grips both handles deep, carries the pot low and sets it upright on the cooktop.",
    "speed": "2x"
   }
  }
 },
 "insertion": {
  "summary": "More demos and more room to line up before inserting take ACT from 37% to 99.5%.",
  "lead": "More demos and more room to line up before inserting",
  "devn": 100,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "The policy lifted both parts but got the peg stuck at the edge of the socket.",
    "dev": [
     38,
     100
    ],
    "devpct": 38.0,
    "test": 37.0
   },
   {
    "title": "4× the demos",
    "property": "recipe",
    "what": "207 demos instead of 50, trained 600 epochs, keeping the last checkpoint.",
    "dev": [
     84,
     100
    ],
    "devpct": 84.0,
    "test": null,
    "diff": {
     "file": "round0_s101/fx_train.json, eval 0002 -> jobs 0016_train, 0019_eval",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"num_episodes\": 50,"
      ],
      [
       " ",
       "\"--num_epochs\","
      ],
      [
       "-",
       "\"2000\","
      ],
      [
       "-",
       "\"step\": \"1871\","
      ],
      [
       "+",
       "\"episodes\": 207,"
      ],
      [
       "+",
       "\"steps\": 600,"
      ],
      [
       "+",
       "\"step\": \"600\","
      ]
     ],
     "caption": "50 demos, 2,000 epochs, best-val epoch 1871 -> 207 demos, 600 epochs, last"
    }
   },
   {
    "title": "More room before inserting",
    "property": "robustness",
    "what": "The privileged code lines the peg up farther from the socket (6 cm instead of 3 cm while carrying, 5 cm instead of 2 cm while aligning), giving the policy room to correct.",
    "dev": [
     93,
     100
    ],
    "devpct": 93.0,
    "test": null,
    "diff": {
     "file": "workflow/workflow.json",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"standoff_m\": 0.03,"
      ],
      [
       "+",
       "\"standoff_m\": 0.06,"
      ],
      [
       " ",
       "\"script\": \"scripts/present_parts/plan_clearance_motion.py\""
      ],
      [
       "-",
       "\"standoff_m\": 0.02,"
      ],
      [
       "+",
       "\"standoff_m\": 0.05,"
      ],
      [
       " ",
       "\"script\": \"scripts/align_and_insert/align_tool_to_hole.py\""
      ]
     ],
     "caption": "Stand-off from socket: 3 -> 6 cm carrying, 2 -> 5 cm aligning"
    }
   },
   {
    "title": "10× the demos",
    "property": "recipe",
    "what": "507 demos from the improved privileged code.",
    "dev": [
     99,
     100
    ],
    "devpct": 99.0,
    "test": 99.5,
    "diff": {
     "file": "jobs 0026_train -> 0045_train",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"data\": ["
      ],
      [
       "-",
       "\"v2_207\""
      ],
      [
       "+",
       "\"v2_207\","
      ],
      [
       "+",
       "\"v2_300\""
      ],
      [
       "-",
       "\"episodes\": 207,"
      ],
      [
       "+",
       "\"episodes\": 507,"
      ]
     ],
     "caption": "Add 300 more stand-off demos: 207 -> 507 episodes"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/insertion_before.mp4",
    "ar": "2 / 1",
    "poster": "assets/media/fixes/insertion_before.jpg",
    "what": "Both parts lifted; peg deflects off the socket, never inserted",
    "speed": "1x"
   },
   "after": {
    "file": "assets/media/fixes/insertion_after.mp4",
    "ar": "2 / 1",
    "poster": "assets/media/fixes/insertion_after.jpg",
    "what": "Final policy succeeds",
    "speed": "1x"
   }
  }
 },
 "coffee": {
  "summary": "No pauses, one grasp angle, noisy demos and frequent re-planning take ACT from 42.5% to 98.5%.",
  "lead": "No pauses, one grasp angle, noisy demos and frequent re-planning",
  "devn": 100,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "The policy failed at grasping the pod, placing it and closing the lid; the privileged code paused about three times per demo and used two grasp angles.",
    "dev": [
     42,
     100
    ],
    "devpct": 42.0,
    "test": 42.5
   },
   {
    "title": "No pauses, one grasp angle",
    "property": "observability",
    "what": "A new privileged code that never pauses and always grasps the pod at one angle, with small random errors added to the demos.",
    "dev": [
     41,
     100
    ],
    "devpct": 41.0,
    "test": null,
    "diff": {
     "file": "initial GaP graph -> teacher/s1/teacher.py, job 0008_collect",
     "lang": "python",
     "lines": [
      [
       "-",
       "\"script\": \"scripts/insert_pod/register_held_pod.py\""
      ],
      [
       "-",
       "a0 = (yaw + np.pi / 2 + np.pi / 2) % np.pi - np.pi / 2 …"
      ],
      [
       "-",
       "return float(a0 - np.sign(a0) * HAND_SLACK)"
      ],
      [
       "+",
       "\"\"\"Scripted privileged teacher for Coffee_D1: smooth proportional moves, every switch on a visible condition.\"\"\""
      ],
      [
       "+",
       "yaw = self.hy - YAW_OFF"
      ],
      [
       "+",
       "\"action_noise\": 0.05"
      ]
     ],
     "caption": "Graph with perception pauses, sign-split wrist yaw -> scripted code, one yaw, noise"
    }
   },
   {
    "title": "Re-plan more often",
    "property": "recipe",
    "what": "The same policy re-plans after every 2 actions instead of 20, so it can react to its own errors.",
    "dev": [
     85,
     100
    ],
    "devpct": 85.0,
    "test": null,
    "diff": {
     "file": "runs/t_s1n05/student.json -> jobs 0028_eval",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"run\": \"t_s1n05\","
      ],
      [
       "-",
       "\"n_action_steps\": 20,"
      ],
      [
       "+",
       "\"n_action_steps\": 2"
      ]
     ],
     "caption": "Same policy, execute 2 instead of 20 actions per chunk"
    }
   },
   {
    "title": "Better lid closing",
    "property": "robustness",
    "what": "The lid now closes along an arc around its hinge instead of a flat sweep that jammed, and the wrist stays away from its turning limit; 992 demos.",
    "dev": [
     99,
     100
    ],
    "devpct": 99.0,
    "test": null,
    "diff": {
     "file": "teacher/s1 -> s5 teacher.py, jobs 0013 -> 0015_train",
     "lang": "python",
     "lines": [
      [
       "-",
       "(\"lid_sweep\", self.lid(2, True), self.lid_done(2, 0.008), 60),"
      ],
      [
       "+",
       "(\"lid_arc\", self.a_arc, self.d_arc, 120),"
      ],
      [
       "+",
       "GRASP_YAW_MIN = np.radians(-70.0)"
      ],
      [
       "-",
       "self.q = down_quat(yaw)"
      ],
      [
       "+",
       "self.q_grasp = down_quat(max(yaw, GRASP_YAW_MIN))"
      ],
      [
       "-",
       "\"episodes\": 836,"
      ],
      [
       "+",
       "\"episodes\": 992,"
      ]
     ],
     "caption": "Fixed-height lid sweep -> arc around hinge; grasp yaw clipped; 992 demos"
    }
   },
   {
    "title": "Earlier checkpoint",
    "property": "recipe",
    "what": "The checkpoint at 50k steps of the same 100k-step training.",
    "dev": [
     100,
     100
    ],
    "devpct": 100.0,
    "test": 98.5,
    "diff": {
     "file": "jobs 0036_eval -> 0041_submit",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"run\": \"t_s5n\","
      ],
      [
       "-",
       "\"step\": \"last\","
      ],
      [
       "+",
       "\"step\": \"50000\","
      ]
     ],
     "caption": "Submit the 50k checkpoint of the 100k-step run, not the last"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/coffee_before.mp4",
    "poster": "assets/media/fixes/coffee_before.jpg",
    "what": "Pod jams tilted on the holder; lid cannot close",
    "speed": "1x"
   },
   "after": {
    "file": "assets/media/fixes/coffee_after.mp4",
    "poster": "assets/media/fixes/coffee_after.jpg",
    "what": "Pod inserted into holder and lid closed",
    "speed": "1x"
   }
  }
 },
 "scissor": {
  "summary": "Demos that miss a little and then correct, plus 5× more demos, take ACT from 8.5% to 97%.",
  "lead": "Demos that miss a little and then correct, plus 5× more demos,",
  "devn": 100,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "The policy closed its gripper 1–2 cm beside the scissors and never picked them up.",
    "dev": [
     10,
     100
    ],
    "devpct": 10.0,
    "test": 8.5
   },
   {
    "title": "Miss a little, then correct",
    "property": "robustness",
    "what": "The privileged code first stops a little off target, then slowly moves over the scissors, so demos show the correction; a stuck step that ended most demos in a reset is gone.",
    "dev": [
     81,
     100
    ],
    "devpct": 81.0,
    "test": null,
    "diff": {
     "file": "workflow/workflow.json",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"$ref\": \"plan.hover_pose\""
      ],
      [
       "+",
       "\"$ref\": \"offset.pose\""
      ],
      [
       "-",
       "\"mode\": \"cartesian\","
      ],
      [
       "+",
       "\"mode\": \"slow_line\","
      ],
      [
       "+",
       "\"step_m\": 0.003"
      ],
      [
       "-",
       "\"$ref\": \"lower.final_pose\""
      ],
      [
       "+",
       "\"$ref\": \"insert.final_pose\""
      ],
      [
       "-",
       "\"settle_steps\": 100"
      ],
      [
       "+",
       "\"settle_steps\": 40"
      ]
     ],
     "caption": "Offset hover, slow 3 mm descent, lowering step removed, shorter gripper wait"
    }
   },
   {
    "title": "2× the demos",
    "property": "recipe",
    "what": "400 demos instead of 200.",
    "dev": [
     93,
     100
    ],
    "devpct": 93.0,
    "test": null,
    "diff": {
     "file": "jobs 0011_train -> 0012_train",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"v3a:200\""
      ],
      [
       "+",
       "\"v3a\""
      ],
      [
       "-",
       "\"episodes\": 200"
      ],
      [
       "+",
       "\"episodes\": 400,"
      ]
     ],
     "caption": "Train on all 400 demos instead of the first 200"
    }
   },
   {
    "title": "5× the demos",
    "property": "recipe",
    "what": "1,000 demos, covering scissors near the edge of where they can be placed, with another training seed.",
    "dev": [
     99,
     100
    ],
    "devpct": 99.0,
    "test": 97.0,
    "diff": {
     "file": "jobs 0012_train -> 0022_train",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"v3a\""
      ],
      [
       "+",
       "\"v3a\","
      ],
      [
       "+",
       "\"v3b\""
      ],
      [
       "-",
       "\"seed\": 101,"
      ],
      [
       "+",
       "\"seed\": 202,"
      ],
      [
       "-",
       "\"episodes\": 400,"
      ],
      [
       "+",
       "\"episodes\": 1000,"
      ]
     ],
     "caption": "Add 600 demos (1,000 total) and train with seed 202"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/scissor_before.mp4",
    "poster": "assets/media/fixes/scissor_before.jpg",
    "what": "Gripper closes beside the scissors and goes to the hook empty",
    "speed": "2x"
   },
   "after": {
    "file": "assets/media/fixes/scissor_after.mp4",
    "poster": "assets/media/fixes/scissor_after.jpg",
    "what": "Final policy succeeds",
    "speed": "1x"
   }
  }
 },
 "liftpeg": {
  "summary": "A more careful grasp and demos that correct small offsets take ACT from 97% to 98%.",
  "lead": "A more careful grasp and demos that correct small offsets",
  "devn": 400,
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "The policy was already good but missed pegs near the edge, closing too high or beside the peg.",
    "dev": [
     386,
     400
    ],
    "devpct": 96.5,
    "test": 97.0
   },
   {
    "title": "Finish reaching, then grasp",
    "property": "robustness",
    "what": "The privileged code keeps lowering until it is within 6 mm of the grasp point instead of closing after a fixed 8 steps, and grips 4 cm from the peg end instead of 3 cm.",
    "dev": [
     392,
     400
    ],
    "devpct": 98.0,
    "test": 98.0,
    "diff": {
     "file": "workflow/workflow.json (base -> g1b)",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"descend\": {"
      ],
      [
       "-",
       "\"max_steps\": 8,"
      ],
      [
       "+",
       "\"max_steps\": 16,"
      ],
      [
       "-",
       "\"pos_tol_m\": 0.012,"
      ],
      [
       "+",
       "\"pos_tol_m\": 0.006,"
      ],
      [
       "-",
       "\"grip_in_m\": 0.03,"
      ],
      [
       "+",
       "\"grip_in_m\": 0.04,"
      ]
     ],
     "caption": "Descent: up to 16 steps, 6 mm tolerance; grip 4 cm from end"
    }
   },
   {
    "title": "Look again, nudged peg demos",
    "property": "observability",
    "what": "The privileged code measures the peg again just before grasping, and half of the demos nudge the peg 25 mm sideways first, so they show the correction.",
    "dev": [
     397,
     400
    ],
    "devpct": 99.2,
    "test": 98.0,
    "diff": {
     "file": "workflow/workflow.json (g1b -> g2), job 0038_collect",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"hover_m\": 0.05,"
      ],
      [
       "+",
       "\"hover_m\": 0.07,"
      ],
      [
       "-",
       "\"$ref\": \"plan.grasp_pose\""
      ],
      [
       "+",
       "\"$ref\": \"replan.grasp_pose\""
      ],
      [
       "+",
       "\"script\": \"scripts/replan_grasp.py\""
      ],
      [
       "+",
       "\"rotate_align:object:25:side\""
      ],
      [
       "+",
       "\"perturb_share\": 0.5"
      ]
     ],
     "caption": "Higher hover, descend to re-planned grasp; push peg 25 mm in half"
    }
   }
  ],
  "media": {
   "before": {
    "file": "assets/media/fixes/liftpeg_before.mp4",
    "poster": "assets/media/fixes/liftpeg_before.jpg",
    "what": "Jaws close beside the peg; lifts empty, peg stays lying",
    "speed": "1x"
   },
   "after": {
    "file": "assets/media/fixes/liftpeg_after.mp4",
    "poster": "assets/media/fixes/liftpeg_after.jpg",
    "what": "Final policy succeeds",
    "speed": "1x"
   }
  }
 },
 "insert_plate": {
  "summary": "Fewer settle holds, a side view of the insertion from the left wrist camera and five times the demonstrations take ACT from 16% to 95%.",
  "lead": "Fewer settle holds, a side view of the insertion from the left wrist camera and five times the demonstrations",
  "devn": 100,
  "media": {
   "before": {
    "file": "assets/media/fixes/insert_plate_before_real.mp4?v=1201",
    "poster": "assets/media/fixes/insert_plate_before_real.jpg?v=1201",
    "statnote": "(sim eval)",
    "badge": "Real world",
    "ar": "16 / 9",
    "what": "On the real robot, the policy trained on the initial code data picks up the plate but stalls above the rack and never inserts it. Inset: the left wrist camera.",
    "speed": "5x"
   },
   "after": {
    "file": "assets/media/fixes/insert_plate_after_real.mp4?v=1201",
    "poster": "assets/media/fixes/insert_plate_after_real.jpg?v=1201",
    "statnote": "(sim eval)",
    "badge": "Real world",
    "ar": "16 / 9",
    "what": "On the real robot, zero-shot, a policy trained on the agent-refined code data inserts the plate straight into the rack. Inset: the left wrist camera, parked beside the rack, watches the insertion.",
    "speed": "2.5x"
   }
  },
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "With the initial code’s 200 demos (100k training steps, 20 actions per chunk), the policy succeeded on 16 of 100 development scenes.",
    "dev": [
     16,
     100
    ],
    "devpct": 16.0,
    "test": 16.0
   },
   {
    "title": "40 actions per chunk",
    "property": "recipe",
    "what": "The same policy, executing 40 instead of 20 predicted actions before replanning. With 10 actions it succeeded on 0 of 50 scenes and with 30 on 22 of 50.",
    "dev": [
     27,
     50
    ],
    "devpct": 54.0,
    "test": null,
    "diff": {
     "file": "evals initial_dev → init_nas40: eval.json",
     "lang": "json",
     "lines": [
      [
       "-",
       "\"n_action_steps\": 20"
      ],
      [
       "+",
       "\"n_action_steps\": 40"
      ]
     ],
     "caption": "Actions executed per chunk, 20 to 40"
    }
   },
   {
    "title": "Fewer settle holds",
    "property": "observability",
    "what": "The code held the arm still and waited for the plate to settle, long holds that act as hidden timers the policy cannot see. The holds are now capped and the waits shortened. Same 200 demos, 50k-step checkpoint.",
    "dev": [
     59,
     100
    ],
    "devpct": 59.0,
    "test": null,
    "diff": {
     "file": "teachers base → v3a_tol: workflow/scripts/common/plib.py, place/insert_release.py",
     "lang": "python",
     "lines": [
      [
       "+",
       "MAX_SETTLE = 4   # arm settle holds capped"
      ],
      [
       "+",
       "max_steps = min(int(max_steps), MAX_SETTLE)"
      ],
      [
       "-",
       "Pp, _w = simstate.wait_plate_still(ctx, max_steps=16)"
      ],
      [
       "+",
       "Pp, _w = simstate.wait_plate_still(ctx, max_steps=6)"
      ]
     ],
     "caption": "Settle holds capped at 4 steps and plate waits shortened"
    }
   },
   {
    "title": "1,000 demonstrations",
    "property": "recipe",
    "what": "Five times the demonstrations from the same code, trained for 70k steps.",
    "dev": [
     183,
     200
    ],
    "devpct": 91.5,
    "test": 89.5,
    "diff": {
     "file": "jobs 0019_collect, 0036_collect",
     "lang": "json",
     "lines": [
      [
       " ",
       "\"graph\": \"v3a_tol\","
      ],
      [
       "-",
       "\"n\": 200"
      ],
      [
       "+",
       "\"n\": 500   (collected twice)"
      ]
     ],
     "caption": "1,000 demos from the same code"
    }
   },
   {
    "title": "Side view from the left wrist camera",
    "property": "observability",
    "what": "The right wrist camera cannot see the insertion while the right arm inserts the plate. A new step parks the left wrist camera beside the rack to watch it. Same 1,000 demos count, 50k-step checkpoint. This is the final policy.",
    "dev": [
     382,
     400
    ],
    "devpct": 95.5,
    "test": 95.0,
    "diff": {
     "file": "teachers v3a_tol → v4_side: workflow/workflow.json (place)",
     "lang": "json",
     "lines": [
      [
       "+",
       "\"side_view\": {"
      ],
      [
       "+",
       " \"type\": \"script\","
      ],
      [
       "+",
       " \"script\": \"scripts/place/side_view.py\","
      ],
      [
       "+",
       " \"arm_id\": 0"
      ],
      [
       "+",
       "}"
      ]
     ],
     "caption": "A side_view node added before the insertion"
    }
   }
  ]
 },
 "tape_drawer": {
  "summary": "Removing the code’s pauses, one push to close the drawer, an open-hand push with a centred release and 1,200 demonstrations take ACT from 6.5% to 97.5%.",
  "lead": "Removing the code’s pauses, one push to close the drawer, an open-hand push with a centred release and 1,200 demonstrations",
  "devn": 100,
  "media": {
   "before": {
    "file": "assets/media/fixes/tape_drawer_before_real.mp4?v=1201",
    "poster": "assets/media/fixes/tape_drawer_before_real.jpg?v=1201",
    "statnote": "(sim eval)",
    "badge": "Real world",
    "ar": "16 / 9",
    "what": "On the real robot, the policy trained on the initial code data pinches the edge of the tape, lifts it just off the table and then stops moving, never carrying it to the drawer. Inset: the right wrist camera.",
    "speed": "4x"
   },
   "after": {
    "file": "assets/media/fixes/tape_drawer_after_real.mp4?v=1201",
    "poster": "assets/media/fixes/tape_drawer_after_real.jpg?v=1201",
    "statnote": "(sim eval)",
    "badge": "Real world",
    "ar": "16 / 9",
    "what": "On the real robot, zero-shot, the policy trained on the final code data puts the tape in the drawer and pushes it shut. Inset: the right wrist camera.",
    "speed": "2.5x"
   }
  },
  "steps": [
   {
    "title": "Starting point",
    "property": "start",
    "what": "With the initial code’s 200 demos (100k training steps, 20 actions per chunk), the policy succeeded on 3 of 100 development scenes. Most of its failures ended frozen in place.",
    "dev": [
     3,
     100
    ],
    "devpct": 3.0,
    "test": 6.5
   },
   {
    "title": "No settle pauses",
    "property": "observability",
    "what": "After almost every move the code waited for the arm to settle and re-aimed, about 31 pauses per demo and half of all steps repeating the previous command, hidden timers the policy cannot see. The waits are removed, moves ease in and out, and a survey motion of both arms is dropped. 200 new demos, 20k-step checkpoint.",
    "dev": [
     25,
     50
    ],
    "devpct": 50.0,
    "test": null,
    "diff": {
     "file": "teachers base → v1: workflow/scripts/tapelib.py (move_line)",
     "lang": "python",
     "lines": [
      [
       "-",
       "if settle:"
      ],
      [
       "-",
       "    wait_still(ctx, (arm_id,))"
      ],
      [
       "-",
       "    correct(ctx, {arm_id: path[-1]})"
      ],
      [
       "+",
       "if precise:"
      ],
      [
       "+",
       "    ctx.tool(\"robot.wait_steps\", steps=4)"
      ],
      [
       "+",
       "    correct(ctx, {arm_id: path[-1]}, tol=0.004, rounds=1, steps=6)"
      ]
     ],
     "caption": "The settle wait and re-aim after every move kept only where precision matters"
    }
   },
   {
    "title": "One continuous descent over the drawer",
    "property": "observability",
    "what": "Over the drawer the code re-levelled the tape with tiny moves for about 40 steps before going down, and the policy froze holding the tape there. The hand now goes straight down to the release. This version also opens the jaws wider, retries after an empty close and carries the tape higher so it no longer hits the box. 200 demos, 20k-step checkpoint.",
    "dev": [
     36,
     50
    ],
    "devpct": 72.0,
    "test": null,
    "diff": {
     "file": "teachers v5 → v6: workflow/scripts/place.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "for k in range(1):"
      ],
      [
       "-",
       "    Ta2 = tl.level_pose(T_here, c2, n2, np.r_[tgt[:2], z_now], ex, yaw)"
      ],
      [
       "-",
       "    tl.move_line(ctx, kin1, ARM, Ta2, step_m=0.004, step_deg=1.0, precise=True)"
      ],
      [
       "+",
       "Tt2 = tl.level_pose(T_here, c2, n2, tgt, ex, yaw)"
      ],
      [
       "+",
       "if tl.solve(kin1, Tt2, tl.joints(ctx, ARM)) is not None:"
      ]
     ],
     "caption": "The re-level and settle over the drawer replaced by one move down to the release pose"
    }
   },
   {
    "title": "One push closes the drawer",
    "property": "consistency",
    "what": "The code misread how far the drawer was open, so its first push moved it only about 26 mm and every demo pushed again 2 to 6 times, and the policy looped between pushing and backing off. The push now uses the drawer’s remaining travel and aims 30 mm past the stop, so 9 in 10 demos close it in one push. 200 demos, 20k-step checkpoint.",
    "dev": [
     133,
     150
    ],
    "devpct": 88.7,
    "test": null,
    "diff": {
     "file": "teachers v6 → v8: workflow/scripts/tapelib.py, close_drawer.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "opening = float(max(0.0, -float(sl[\"position\"])))"
      ],
      [
       "+",
       "g = drawer_gap(ctx)   # remaining travel to the closed stop"
      ],
      [
       "+",
       "opening = float(max(0.0, g)) if g is not None else float(max(0.0, -float(sl[\"position\"])))"
      ],
      [
       "-",
       "over_m: float = 0.018"
      ],
      [
       "+",
       "over_m: float = 0.030"
      ]
     ],
     "caption": "The push length from the drawer’s remaining travel, aimed 30 mm past the stop"
    }
   },
   {
    "title": "No pause before the grasp",
    "property": "observability",
    "what": "The code stopped and re-aimed before closing on the tape, a pause where the policy hovered at the grasp pose. The gripper now closes on arrival. 600 demos from this and the two previous versions, 20k-step checkpoint.",
    "dev": [
     142,
     150
    ],
    "devpct": 94.7,
    "test": 96.0,
    "diff": {
     "file": "teachers v8 → v9: workflow/scripts/right_pick.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "tl.move_line(ctx, kin1, ARM, TG, step_m=0.005, precise=True)"
      ],
      [
       "+",
       "tl.move_line(ctx, kin1, ARM, TG, step_m=0.005)   # close on arrival"
      ]
     ],
     "caption": "No settle or re-aim before the grasp close"
    }
   },
   {
    "title": "No pause after the release, wider grasp",
    "property": "observability",
    "what": "After opening the jaws over the drawer the code waited for them to settle, and the policy froze there with the jaws open. The arm now retreats as soon as the jaws are open, and the grasp opening widens from 60 to 75 mm. 1,200 demos from this and the two previous versions, 40k-step checkpoint.",
    "dev": [
     246,
     250
    ],
    "devpct": 98.4,
    "test": 96.5,
    "diff": {
     "file": "teachers v9 → v11: workflow/scripts/place.py, right_pick.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "ctx.tool(\"robot.set_grip\", arm_id=ARM, width_m=float(min(0.08, w + 0.04)), settle_steps=10)"
      ],
      [
       "+",
       "ctx.tool(\"robot.set_grip\", arm_id=ARM, width_m=float(min(0.08, w + 0.04)), settle_steps=0)"
      ],
      [
       "-",
       "width = 0.060"
      ],
      [
       "+",
       "width = 0.075"
      ]
     ],
     "caption": "No settle after the release, and a wider grasp opening"
    }
   },
   {
    "title": "Open-hand push, release over the middle of the opening",
    "property": "robustness",
    "what": "Two requested changes. The drawer is now pushed with the hand open, fingers spread across the drawer front, at 15° (the flattest push the arm reaches in every scene; before, 40° with a closed fist). The tape is released over the middle of the opening instead of a fixed 110 mm behind the front panel, which on the real robot left it too far in. 1,200 demos from this code only, 20k-step checkpoint. This is the final policy.",
    "dev": [
     248,
     250
    ],
    "devpct": 99.2,
    "test": 97.5,
    "diff": {
     "file": "teachers v11 → v19: workflow/scripts/close_drawer.py, tapelib.py",
     "lang": "python",
     "lines": [
      [
       "-",
       "for pitch in (40.0, 30.0, 50.0, 60.0, 20.0):"
      ],
      [
       "+",
       "for pitch in (15.0,):"
      ],
      [
       "-",
       "ctx.tool(\"robot.set_grip\", arm_id=ARM, width_m=0.0, settle_steps=0)"
      ],
      [
       "+",
       "ctx.tool(\"robot.set_grip\", arm_id=ARM, width_m=0.08, settle_steps=0)"
      ],
      [
       "-",
       "u_t = drawer[\"u_df\"] + max(u_off, 0.012 + r_out + 0.025)"
      ],
      [
       "+",
       "u_t = drawer[\"u_df\"] + float(np.clip(0.5 * float(drawer.get(\"opening\", 0.18)) + (u_off - 0.11), lo, hi))"
      ]
     ],
     "caption": "A flatter push with the hand open, and the release target at the middle of the opening"
    }
   }
  ]
 }
};
