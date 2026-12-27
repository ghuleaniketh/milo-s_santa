import { ChapterId } from '../config/constants';

export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  tile: string;
  conveyor?: number; // speedX carried while standing
}

export interface LetterSpot {
  id: string;
  x: number;
  y: number;
}

export interface BellDef {
  id: string;
  x: number;
  y: number;
  opensGate: string;
}

export interface GateDef {
  id: string;
  x: number;
  y: number;
  h: number;
  style: 'snow' | 'ribbon';
}

export interface EnemyDef {
  type: 'snow_sprite' | 'penguin_clerk';
  x: number;
  y: number;
  range: number;
  speed: number;
}

export interface WindZoneDef {
  x: number;
  y: number;
  w: number;
  h: number;
  forceX: number;
}

export interface ElfDef {
  x: number;
  y: number;
  id: string;
}

export interface SpringDef {
  x: number;
  y: number;
  power?: number;
}

export interface CheckpointDef {
  x: number;
  y: number;
}

export interface LevelData {
  id: ChapterId;
  worldWidth: number;
  worldHeight: number;
  spawnX: number;
  spawnY: number;
  tileKey: string;
  hasLighting: boolean;
  goalX: number;
  goalY: number;
  goalType: 'pier' | 'pier_reunion' | 'ransom_desk' | 'boss_arena';
  doorExitProp?: { x: number; y: number };
  introDialogue: string;
  platforms: PlatformDef[];
  letters: LetterSpot[];
  bells: BellDef[];
  gates: GateDef[];
  enemies: EnemyDef[];
  windZones: WindZoneDef[];
  lanterns: Array<{ x: number; y: number }>;
  checkpoints: CheckpointDef[];
  springs: SpringDef[];
  elves: ElfDef[];
  props: Array<{ key: string; x: number; y: number; scale?: number }>;
  bossArena?: {
    triggerX: number;
    leftWall: number;
    rightWall: number;
    floorY: number;
    pipX: number;
    pipY: number;
    santaX: number;
    santaY: number;
  };
}

export const LEVELS: Record<Exclude<ChapterId, 'day2'>, LevelData> = {
  // VILLAGE OBSTACLE RUN — Milo exits his house → challenging ZERO-ENEMY obstacle course → meets Dasher & elf_tied!
  // Physics verified: max jump = 126px up / 277px across; glide adds ~300px; spring = 232px up.
  day5: {
    id: 'day5',
    worldWidth: 4400,
    worldHeight: 720,
    spawnX: 340,
    spawnY: 546,
    tileKey: 'tile_snow',
    hasLighting: true,
    goalX: 4120,
    goalY: 462,
    goalType: 'pier_reunion',
    doorExitProp: { x: 210, y: 538 },
    introDialogue: 'day5_intro',
    platforms: [
      // 1. Milo's cozy doorstep & porch
      { x: 0, y: 600, w: 540, h: 120, tile: 'tile_snow' },
      // 2. Broken rooftop stepping stones (tight width, crisp 165–195px gaps!)
      { x: 705, y: 530, w: 128, h: 42, tile: 'tile_wood' },
      { x: 1005, y: 455, w: 124, h: 42, tile: 'tile_wood' },
      { x: 1300, y: 390, w: 130, h: 42, tile: 'tile_ice' },
      // 3. Long Paper-Plane Glide gap (290px across dropping 160px cleanly!)
      { x: 1720, y: 550, w: 340, h: 170, tile: 'tile_snow' },
      // 4. Cold Gale Canyon — narrow pillars battered by strong headwinds!
      { x: 2225, y: 495, w: 130, h: 42, tile: 'tile_wood' },
      { x: 2500, y: 455, w: 130, h: 42, tile: 'tile_ice' },
      { x: 2805, y: 560, w: 330, h: 160, tile: 'tile_snow' },
      // 5. High Spring Vault + Dual Bell-Gate Lock!
      { x: 3260, y: 410, w: 170, h: 42, tile: 'tile_wood' },
      { x: 3550, y: 560, w: 280, h: 160, tile: 'tile_snow' },
      // 6. Grand Polar Pier Reunion with Dasher & elf_tied!
      { x: 3930, y: 520, w: 470, h: 200, tile: 'tile_wood' }
    ],
    letters: [],
    bells: [
      { id: 'BV_1', x: 3325, y: 340, opensGate: 'GV_1' },
      { id: 'BV_2', x: 3630, y: 480, opensGate: 'GV_2' }
    ],
    gates: [
      { id: 'GV_1', x: 3395, y: 270, h: 140, style: 'snow' },
      { id: 'GV_2', x: 3755, y: 420, h: 140, style: 'ribbon' }
    ],
    // Strictly ZERO enemies in this level — pure obstacle mastery!
    enemies: [],
    windZones: [
      { x: 2150, y: 220, w: 560, h: 380, forceX: -80 },
      { x: 3440, y: 220, w: 260, h: 340, forceX: -75 }
    ],
    lanterns: [
      { x: 370, y: 492 },
      { x: 1890, y: 442 },
      { x: 2940, y: 452 },
      { x: 4000, y: 412 },
      { x: 4280, y: 412 }
    ],
    checkpoints: [
      { x: 1810, y: 484 },
      { x: 2880, y: 494 }
    ],
    springs: [
      { x: 3060, y: 548, power: -780 }
    ],
    elves: [],
    props: [
      { key: 'cottage', x: 210, y: 535, scale: 1.08 },
      { key: 'pine_tree', x: 80, y: 536, scale: 0.92 },
      { key: 'signpost_pinepost', x: 425, y: 560, scale: 1.0 },
      { key: 'pine_tree', x: 475, y: 537, scale: 0.9 },
      { key: 'cottage', x: 1945, y: 510, scale: 0.65 },
      { key: 'pine_tree', x: 1995, y: 484, scale: 0.95 },
      { key: 'pine_tree', x: 3010, y: 500, scale: 0.85 },
      { key: 'pine_tree', x: 4320, y: 450, scale: 1.0 }
    ]
  },

  // DAY 4 — Dec 21: Whispering Auroras (Dynamic lighting, cold wind, bell-chain gates, snow sprites)
  day4: {
    id: 'day4',
    worldWidth: 3600,
    worldHeight: 720,
    spawnX: 330,
    spawnY: 500,
    tileKey: 'tile_ice',
    hasLighting: true,
    goalX: 3420,
    goalY: 420,
    goalType: 'pier',
    introDialogue: 'day4_intro',
    platforms: [
      { x: 0, y: 590, w: 560, h: 130, tile: 'tile_snow' },
      { x: 640, y: 540, w: 360, h: 180, tile: 'tile_ice' },
      { x: 740, y: 430, w: 150, h: 28, tile: 'tile_wood' },
      { x: 1090, y: 590, w: 560, h: 130, tile: 'tile_snow' },
      { x: 1220, y: 465, w: 190, h: 28, tile: 'tile_ice' },
      { x: 1700, y: 520, w: 460, h: 200, tile: 'tile_ice' },
      { x: 2240, y: 590, w: 480, h: 130, tile: 'tile_snow' },
      { x: 2370, y: 450, w: 180, h: 28, tile: 'tile_ice' },
      { x: 2810, y: 540, w: 310, h: 180, tile: 'tile_ice' },
      { x: 3190, y: 520, w: 410, h: 200, tile: 'tile_snow' }
    ],
    letters: [
      { id: 'L04', x: 815, y: 365 },
      { id: 'L05', x: 1315, y: 400 },
      { id: 'L06', x: 2460, y: 380 }
    ],
    bells: [
      { id: 'B4_1', x: 1470, y: 495, opensGate: 'G4_1' },
      { id: 'B4_2', x: 2920, y: 465, opensGate: 'G4_2' }
    ],
    gates: [
      { id: 'G4_1', x: 1560, y: 450, h: 140, style: 'snow' },
      { id: 'G4_2', x: 3060, y: 400, h: 140, style: 'snow' }
    ],
    enemies: [
      { type: 'snow_sprite', x: 820, y: 495, range: 110, speed: 92 },
      { type: 'snow_sprite', x: 1930, y: 470, range: 140, speed: 105 },
      { type: 'snow_sprite', x: 2890, y: 490, range: 55, speed: 95 }
    ],
    windZones: [
      { x: 1110, y: 260, w: 360, h: 330, forceX: -120 },
      { x: 2260, y: 260, w: 360, h: 330, forceX: -135 }
    ],
    lanterns: [
      { x: 200, y: 482 },
      { x: 1030, y: 482 },
      { x: 1760, y: 412 },
      { x: 2280, y: 482 },
      { x: 3300, y: 412 }
    ],
    checkpoints: [
      { x: 1760, y: 454 },
      { x: 2640, y: 524 }
    ],
    springs: [
      { x: 1620, y: 578, power: -700 }
    ],
    elves: [],
    props: [
      { key: 'pine_tree', x: 280, y: 522 },
      { key: 'pine_tree', x: 690, y: 472, scale: 0.9 },
      { key: 'pine_tree', x: 2090, y: 452 },
      { key: 'pine_tree', x: 3490, y: 452 }
    ]
  },

  // DAY 3 — Dec 22: The Silent Workshop (Conveyors, ribbon-tied elves, Ransom Note TWIST!)
  day3: {
    id: 'day3',
    worldWidth: 3700,
    worldHeight: 720,
    spawnX: 310,
    spawnY: 500,
    tileKey: 'tile_workshop',
    hasLighting: true,
    goalX: 3460,
    goalY: 480,
    goalType: 'ransom_desk',
    introDialogue: 'day3_intro',
    platforms: [
      { x: 0, y: 590, w: 620, h: 130, tile: 'tile_workshop' },
      { x: 680, y: 540, w: 420, h: 48, tile: 'tile_brass', conveyor: 115 },
      { x: 1170, y: 590, w: 520, h: 130, tile: 'tile_workshop' },
      { x: 1260, y: 465, w: 210, h: 28, tile: 'tile_wood' },
      { x: 1770, y: 520, w: 380, h: 44, tile: 'tile_brass', conveyor: -105 },
      { x: 2220, y: 590, w: 540, h: 130, tile: 'tile_workshop' },
      { x: 2370, y: 460, w: 220, h: 28, tile: 'tile_wood' },
      { x: 2830, y: 540, w: 280, h: 44, tile: 'tile_brass', conveyor: 95 },
      { x: 3170, y: 540, w: 530, h: 180, tile: 'tile_workshop' }
    ],
    letters: [
      { id: 'L07', x: 890, y: 445 },
      { id: 'L08', x: 1365, y: 400 },
      { id: 'L09', x: 2480, y: 390 }
    ],
    bells: [
      { id: 'B3_1', x: 1510, y: 495, opensGate: 'G3_1' },
      { id: 'B3_2', x: 2630, y: 495, opensGate: 'G3_2' }
    ],
    gates: [
      { id: 'G3_1', x: 1620, y: 450, h: 140, style: 'ribbon' },
      { id: 'G3_2', x: 2710, y: 450, h: 140, style: 'ribbon' }
    ],
    enemies: [
      { type: 'snow_sprite', x: 1380, y: 540, range: 120, speed: 95 },
      { type: 'snow_sprite', x: 2460, y: 540, range: 140, speed: 105 }
    ],
    windZones: [],
    lanterns: [
      { x: 250, y: 482 },
      { x: 1210, y: 482 },
      { x: 2270, y: 482 },
      { x: 3340, y: 432 }
    ],
    checkpoints: [
      { x: 1650, y: 524 },
      { x: 2260, y: 524 }
    ],
    springs: [
      { x: 1205, y: 578, power: -690 }
    ],
    elves: [
      { id: 'E1', x: 380, y: 558 },
      { id: 'E2', x: 1320, y: 558 },
      { id: 'E3', x: 2330, y: 558 }
    ],
    props: [
      { key: 'cottage', x: 3490, y: 478, scale: 0.9 }
    ]
  },

  // CASTLE STAGE 1 — Black Santa's Outer Shadow Gate & Courtyard
  castle1: {
    id: 'castle1',
    worldWidth: 3600,
    worldHeight: 720,
    spawnX: 330,
    spawnY: 500,
    tileKey: 'tile_castle',
    hasLighting: true,
    goalX: 3420,
    goalY: 420,
    goalType: 'pier',
    introDialogue: 'castle1_intro',
    platforms: [
      { x: 0, y: 590, w: 560, h: 130, tile: 'tile_castle' },
      { x: 640, y: 540, w: 420, h: 180, tile: 'tile_castle' },
      { x: 760, y: 400, w: 190, h: 36, tile: 'tile_ice' },
      { x: 1140, y: 590, w: 520, h: 130, tile: 'tile_castle' },
      { x: 1280, y: 420, w: 200, h: 36, tile: 'tile_castle' },
      { x: 1740, y: 540, w: 480, h: 180, tile: 'tile_castle' },
      { x: 1870, y: 400, w: 200, h: 36, tile: 'tile_ice' },
      { x: 2300, y: 590, w: 520, h: 130, tile: 'tile_castle' },
      { x: 2900, y: 520, w: 700, h: 200, tile: 'tile_castle' }
    ],
    letters: [
      { id: 'L01', x: 855, y: 330 },
      { id: 'L02', x: 1380, y: 350 },
      { id: 'L03', x: 1970, y: 330 }
    ],
    bells: [
      { id: 'BC1_1', x: 1520, y: 495, opensGate: 'GC1_1' },
      { id: 'BC1_2', x: 2640, y: 495, opensGate: 'GC1_2' }
    ],
    gates: [
      { id: 'GC1_1', x: 1620, y: 450, h: 140, style: 'snow' },
      { id: 'GC1_2', x: 2770, y: 450, h: 140, style: 'ribbon' }
    ],
    enemies: [
      { type: 'snow_sprite', x: 840, y: 495, range: 120, speed: 105 },
      { type: 'penguin_clerk', x: 1380, y: 562, range: 140, speed: 120 },
      { type: 'penguin_clerk', x: 1980, y: 512, range: 130, speed: 125 }
    ],
    windZones: [],
    lanterns: [
      { x: 220, y: 482 },
      { x: 1180, y: 482 },
      { x: 2340, y: 482 },
      { x: 3250, y: 412 }
    ],
    checkpoints: [
      { x: 1790, y: 474 },
      { x: 2960, y: 454 }
    ],
    springs: [
      { x: 690, y: 528, power: -730 },
      { x: 1200, y: 578, power: -740 },
      { x: 1800, y: 528, power: -740 }
    ],
    elves: [],
    props: [
      { key: 'south_crystal', x: 320, y: 530 },
      { key: 'south_crystal', x: 1010, y: 480, scale: 0.85 },
      { key: 'south_crystal', x: 2480, y: 530 }
    ]
  },

  // CASTLE STAGE 2 — Frozen Vault & Stolen-Gift Conveyor Hall
  castle2: {
    id: 'castle2',
    worldWidth: 3600,
    worldHeight: 720,
    spawnX: 330,
    spawnY: 500,
    tileKey: 'tile_castle',
    hasLighting: true,
    goalX: 3420,
    goalY: 420,
    goalType: 'pier',
    introDialogue: 'castle2_intro',
    platforms: [
      { x: 0, y: 590, w: 540, h: 130, tile: 'tile_castle' },
      { x: 620, y: 540, w: 420, h: 48, tile: 'tile_brass', conveyor: 120 },
      { x: 1120, y: 590, w: 520, h: 130, tile: 'tile_castle' },
      { x: 1240, y: 430, w: 200, h: 36, tile: 'tile_ice' },
      { x: 1720, y: 540, w: 420, h: 48, tile: 'tile_brass', conveyor: -115 },
      { x: 2220, y: 590, w: 540, h: 130, tile: 'tile_castle' },
      { x: 2380, y: 420, w: 210, h: 36, tile: 'tile_ice' },
      { x: 2840, y: 520, w: 760, h: 200, tile: 'tile_castle' }
    ],
    letters: [
      { id: 'L13', x: 1340, y: 360 },
      { id: 'L14', x: 2485, y: 350 }
    ],
    bells: [
      { id: 'BC2_1', x: 1490, y: 495, opensGate: 'GC2_1' },
      { id: 'BC2_2', x: 2630, y: 495, opensGate: 'GC2_2' }
    ],
    gates: [
      { id: 'GC2_1', x: 1590, y: 450, h: 140, style: 'ribbon' },
      { id: 'GC2_2', x: 2710, y: 450, h: 140, style: 'snow' }
    ],
    enemies: [
      { type: 'snow_sprite', x: 1360, y: 540, range: 130, speed: 115 },
      { type: 'penguin_clerk', x: 2460, y: 562, range: 145, speed: 130 },
      { type: 'snow_sprite', x: 3120, y: 470, range: 130, speed: 115 }
    ],
    windZones: [],
    lanterns: [
      { x: 240, y: 482 },
      { x: 1180, y: 482 },
      { x: 2260, y: 482 },
      { x: 3320, y: 412 }
    ],
    checkpoints: [
      { x: 1160, y: 524 },
      { x: 2890, y: 454 }
    ],
    springs: [
      { x: 1190, y: 578, power: -730 },
      { x: 2300, y: 578, power: -740 }
    ],
    elves: [],
    props: [
      { key: 'stolen_sack', x: 840, y: 512, scale: 0.9 },
      { key: 'stolen_sack', x: 1940, y: 512, scale: 0.9 },
      { key: 'south_crystal', x: 3000, y: 460 }
    ]
  },

  // FINAL STAGE — Black Santa's Throne Spire (Multi-Tier Boss Arena!)
  day1: {
    id: 'day1',
    worldWidth: 1680,
    worldHeight: 720,
    spawnX: 330,
    spawnY: 500,
    tileKey: 'tile_castle',
    hasLighting: false,
    goalX: 1430,
    goalY: 420,
    goalType: 'boss_arena',
    introDialogue: 'day1_intro',
    platforms: [
      { x: 0, y: 590, w: 1680, h: 130, tile: 'tile_castle' },
      { x: 240, y: 445, w: 220, h: 32, tile: 'tile_ice' },
      { x: 840, y: 445, w: 220, h: 32, tile: 'tile_ice' },
      { x: 520, y: 345, w: 260, h: 28, tile: 'tile_brass' },
      { x: 1220, y: 500, w: 380, h: 90, tile: 'tile_castle' }
    ],
    letters: [],
    bells: [],
    gates: [],
    enemies: [],
    windZones: [],
    lanterns: [
      { x: 110, y: 482 },
      { x: 650, y: 235 },
      { x: 1520, y: 392 }
    ],
    checkpoints: [],
    springs: [
      { x: 235, y: 578, power: -730 },
      { x: 650, y: 578, power: -760 },
      { x: 1130, y: 578, power: -730 }
    ],
    elves: [],
    props: [
      { key: 'south_crystal', x: 75, y: 530 },
      { key: 'south_crystal', x: 650, y: 530, scale: 0.9 },
      { key: 'south_crystal', x: 1560, y: 440 },
      { key: 'stolen_sack', x: 1350, y: 470, scale: 1.15 }
    ],
    bossArena: {
      triggerX: 250,
      leftWall: 210,
      rightWall: 1620,
      floorY: 590,
      pipX: 1020,
      pipY: 536,
      santaX: 1440,
      santaY: 454
    }
  }
};
