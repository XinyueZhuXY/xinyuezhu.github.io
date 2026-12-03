/* Numbers from the paper: Table 2 (main results) and Table 3 (multi-task results per task). */
window.RESULTS = {
 "single": {
  "rows": [
   {
    "id": "square",
    "name": "Square",
    "bench": "robomimic",
    "policy": "BC-RNN",
    "input": "state",
    "expert": 100.0,
    "bm": 69.0,
    "ini": 0.0,
    "fin": 100.0
   },
   {
    "id": "three_piece_assembly",
    "name": "Three Piece Assembly",
    "bench": "MimicGen",
    "policy": "BC-Transformer",
    "input": "state",
    "expert": 97.0,
    "bm": 11.5,
    "ini": 15.5,
    "fin": 97.0
   },
   {
    "id": "pick_dual_bottles",
    "name": "Pick Dual Bottles",
    "bench": "RoboTwin 2.0",
    "policy": "Diffusion Policy",
    "input": "image",
    "expert": 99.2,
    "bm": 41.5,
    "ini": 85.5,
    "fin": 100.0
   },
   {
    "id": "kitchen",
    "name": "Kitchen",
    "bench": "MimicGen",
    "policy": "Diffusion Policy",
    "input": "image",
    "expert": 98.2,
    "bm": 61.0,
    "ini": 33.5,
    "fin": 98.0
   },
   {
    "id": "put_pot",
    "name": "Put Pot on Cooktop",
    "bench": "SimScale",
    "policy": "Diffusion Policy",
    "input": "image",
    "expert": 100.0,
    "bm": 42.0,
    "ini": 2.5,
    "fin": 97.5
   },
   {
    "id": "insertion",
    "name": "Insertion",
    "bench": "ALOHA sim",
    "policy": "ACT",
    "input": "image",
    "expert": 100.0,
    "bm": 22.5,
    "ini": 37.0,
    "fin": 99.5
   },
   {
    "id": "coffee",
    "name": "Coffee",
    "bench": "MimicGen",
    "policy": "ACT",
    "input": "image",
    "expert": 98.6,
    "bm": 45.0,
    "ini": 42.5,
    "fin": 98.5
   },
   {
    "id": "scissor",
    "name": "Scissor Hanging",
    "bench": "VABAR",
    "policy": "ACT",
    "input": "image",
    "expert": 100.0,
    "bm": 13.5,
    "ini": 8.5,
    "fin": 97.0
   },
   {
    "id": "liftpeg",
    "name": "LiftPegUpright",
    "bench": "ManiSkill3",
    "policy": "ACT",
    "input": "image",
    "expert": 99.4,
    "bm": 51.5,
    "ini": 97.0,
    "fin": 98.0
   },
   {
    "id": "insert_plate",
    "name": "Insert Plate",
    "bench": "RoboSimStudio",
    "policy": "ACT",
    "input": "image",
    "expert": 99.4,
    "bm": 16.0,
    "ini": 16.0,
    "fin": 95.0,
    "ddag": true
   },
   {
    "id": "tape_drawer",
    "name": "Tape in Drawer",
    "bench": "RoboSimStudio",
    "policy": "ACT",
    "input": "image",
    "expert": 98.2,
    "bm": 6.5,
    "ini": 6.5,
    "fin": 97.5,
    "ddag": true
   }
  ],
  "mean": {
   "name": "Single-task mean",
   "expert": 99.1,
   "bm": 34.5,
   "ini": 31.4,
   "fin": 98.0
  }
 },
 "libero": {
  "rows": [
   {
    "id": "libero0",
    "name": "Soup and Sauce in Basket",
    "expert": 100.0,
    "bm": 62,
    "ini": 14,
    "fin": 92
   },
   {
    "id": "libero1",
    "name": "Cheese and Butter in Basket",
    "expert": 98.4,
    "bm": 78,
    "ini": 62,
    "fin": 84
   },
   {
    "id": "libero2",
    "name": "Moka Pot on Stove",
    "expert": 100.0,
    "bm": 80,
    "ini": 52,
    "fin": 94
   },
   {
    "id": "libero3",
    "name": "Bowl in Drawer",
    "expert": 99.6,
    "bm": 92,
    "ini": 60,
    "fin": 96
   },
   {
    "id": "libero4",
    "name": "Two Mugs on Plates",
    "expert": 100.0,
    "bm": 72,
    "ini": 42,
    "fin": 98
   },
   {
    "id": "libero5",
    "name": "Book in Caddy",
    "expert": 100.0,
    "bm": 92,
    "ini": 36,
    "fin": 100
   },
   {
    "id": "libero6",
    "name": "Mug on Plate, Pudding",
    "expert": 98.4,
    "bm": 42,
    "ini": 28,
    "fin": 98
   },
   {
    "id": "libero7",
    "name": "Soup and Cheese in Basket",
    "expert": 99.8,
    "bm": 66,
    "ini": 14,
    "fin": 90
   },
   {
    "id": "libero8",
    "name": "Both Moka Pots on Stove",
    "expert": 100.0,
    "bm": 54,
    "ini": 0,
    "fin": 94
   },
   {
    "id": "libero9",
    "name": "Mug in Microwave",
    "expert": 99.4,
    "bm": 76,
    "ini": 26,
    "fin": 90
   }
  ],
  "mean": {
   "name": "SmolVLA on LIBERO-Long",
   "meta": "10 tasks (mean), 500 held-out scenes",
   "expert": 99.6,
   "bm": 71.4,
   "ini": 33.4,
   "fin": 93.6
  }
 },
 "robotwin": {
  "rows": [
   {
    "id": "rt_bell",
    "name": "Click Bell",
    "expert": 100.0,
    "bm": 48,
    "ini": 100,
    "fin": 100
   },
   {
    "id": "rt_switch",
    "name": "Turn Switch",
    "expert": 98.6,
    "bm": 50,
    "ini": 22,
    "fin": 92
   },
   {
    "id": "rt_canpot",
    "name": "Move Can to Pot",
    "expert": 100.0,
    "bm": 66,
    "ini": 100,
    "fin": 100
   },
   {
    "id": "rt_bottles",
    "name": "Pick Dual Bottles",
    "expert": 99.2,
    "bm": 60,
    "ini": 96,
    "fin": 100
   },
   {
    "id": "rt_blocks",
    "name": "Blocks Ranking by Size",
    "expert": 99.6,
    "bm": 14,
    "ini": 96,
    "fin": 92
   }
  ],
  "mean": {
   "name": "π0.5 on RoboTwin 2.0",
   "meta": "5 tasks (mean), 250 held-out scenes",
   "expert": 99.5,
   "bm": 47.6,
   "ini": 82.8,
   "fin": 96.8
  }
 }
};
