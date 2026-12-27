export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const PHYSICS = {
  GRAVITY_Y: 1180,
  PLAYER_SPEED: 300,
  PLAYER_ACCEL: 2100,
  PLAYER_DRAG: 1850,
  JUMP_VELOCITY: -545,
  JUMP_CUT_MULTIPLIER: 0.48,
  COYOTE_TIME_MS: 120,
  JUMP_BUFFER_MS: 130,
  GLIDE_FALL_SPEED: 98,
  GLIDE_HORIZONTAL_BONUS: 1.08,
  MAX_FALL_SPEED: 740,
  SEAL_SPEED: 620,
  SEAL_MAX_DISTANCE: 340,
  SEAL_COOLDOWN_MS: 240,
  BOUNCE_VELOCITY: -740,
  MAX_HEARTS: 4,
  INVULN_MS: 1300
} as const;

export const EVENTS = {
  HUD_UPDATE: 'hud:update',
  OPEN_LETTER: 'hud:open-letter',
  CLOSE_LETTER: 'hud:close-letter',
  SHOW_TOAST: 'hud:toast',
  SHOW_DIALOGUE: 'hud:dialogue',
  TOUCH_INPUT: 'hud:touch',
  TOGGLE_PAUSE: 'game:pause',
  REQUEST_RESTART: 'game:restart',
  REQUEST_TITLE: 'game:title',
  SHOW_GAME_OVER: 'hud:game-over',
  MUTE_CHANGED: 'audio:mute'
} as const;

export const REGISTRY = {
  CURRENT_DAY: 'currentDay',
  HEARTS: 'hearts',
  MAX_HEARTS: 'maxHearts',
  COLLECTED_LETTERS: 'collectedLetters',
  IS_SOUTH: 'isSouth',
  BOSS_HP: 'bossHp',
  BOSS_MAX_HP: 'bossMaxHp',
  OBJECTIVE: 'objective',
  MUTED: 'muted'
} as const;

export type ChapterId = 'day5' | 'day4' | 'day3' | 'day2' | 'castle1' | 'castle2' | 'day1';

export interface ChapterMeta {
  id: ChapterId;
  index: number;
  dayNumber: number; // display badge number
  dateLabel: string;
  stampCode: string;
  title: string;
  location: string;
  subtitle: string;
  sceneKey: 'GameScene' | 'SleighScene';
  isSouth: boolean;
  skyTop: number;
  skyMid: number;
  skyBottom: number;
  accentColor: number;
  ambientHex: number;
  letterIds: string[];
  postcardColor: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'day5',
    index: 0,
    dayNumber: 0,
    dateLabel: 'VILLAGE',
    stampCode: 'V-01',
    title: 'Storm Over Pinepost',
    location: 'Milo’s House → Pier',
    subtitle: 'Brave the broken rooftops & gales to meet Dasher and Tinsel!',
    sceneKey: 'GameScene',
    isSouth: false,
    skyTop: 0x0c1730,
    skyMid: 0x1c345a,
    skyBottom: 0x3b597d,
    accentColor: 0xffbe5c,
    ambientHex: 0x8096bd,
    letterIds: [],
    postcardColor: '#253f66'
  },
  {
    id: 'day4',
    index: 1,
    dayNumber: 1,
    dateLabel: 'LEVEL 1A',
    stampCode: 'N-01',
    title: 'Road to the North Pole',
    location: 'Whispering Auroras',
    subtitle: 'Follow Dasher north through cold gales & frozen post-bells.',
    sceneKey: 'GameScene',
    isSouth: false,
    skyTop: 0x071526,
    skyMid: 0x0e3346,
    skyBottom: 0x1d5664,
    accentColor: 0x4be3c1,
    ambientHex: 0x5c8aa0,
    letterIds: ['L04', 'L05', 'L06'],
    postcardColor: '#124652'
  },
  {
    id: 'day3',
    index: 2,
    dayNumber: 1,
    dateLabel: 'LEVEL 1B',
    stampCode: 'N-02',
    title: 'North Pole Workshop',
    location: 'Empty Toy Depot',
    subtitle: 'Free the tied elves & read Black Santa’s message!',
    sceneKey: 'GameScene',
    isSouth: false,
    skyTop: 0x221728,
    skyMid: 0x3f2433,
    skyBottom: 0x623741,
    accentColor: 0xf4a261,
    ambientHex: 0x997987,
    letterIds: ['L07', 'L08', 'L09'],
    postcardColor: '#562f3b'
  },
  {
    id: 'day2',
    index: 3,
    dayNumber: 2,
    dateLabel: 'LEVEL 2',
    stampCode: 'EQ-0',
    title: 'Flight to the South Pole',
    location: 'Night to Polar Storm',
    subtitle: 'Ride Dasher’s sleigh south & cross the Equator!',
    sceneKey: 'SleighScene',
    isSouth: false,
    skyTop: 0x0d1b38,
    skyMid: 0x2a4573,
    skyBottom: 0xffa67a,
    accentColor: 0xffd166,
    ambientHex: 0xffffff,
    letterIds: ['L10', 'L11', 'L12'],
    postcardColor: '#2d5a7b'
  },
  {
    id: 'castle1',
    index: 4,
    dayNumber: 3,
    dateLabel: 'CASTLE 1',
    stampCode: 'S-C1',
    title: 'Black Santa’s Gate',
    location: 'Outer Shadow Courtyard',
    subtitle: 'Breach the castle walls & dodge patrolling guards.',
    sceneKey: 'GameScene',
    isSouth: true,
    skyTop: 0x161228,
    skyMid: 0x2b2048,
    skyBottom: 0x52386e,
    accentColor: 0xbc82f2,
    ambientHex: 0x8072a6,
    letterIds: ['L01', 'L02', 'L03'],
    postcardColor: '#3a2954'
  },
  {
    id: 'castle2',
    index: 5,
    dayNumber: 3,
    dateLabel: 'CASTLE 2',
    stampCode: 'S-C2',
    title: 'Frozen Vault Hall',
    location: 'Stolen-Gift Conveyors',
    subtitle: 'Ride the vault belts, ring bells & reach the Throne Spire.',
    sceneKey: 'GameScene',
    isSouth: true,
    skyTop: 0x12152b,
    skyMid: 0x232d54,
    skyBottom: 0x424a78,
    accentColor: 0x7ec8f2,
    ambientHex: 0x7e8eb8,
    letterIds: ['L13', 'L14'],
    postcardColor: '#29375e'
  },
  {
    id: 'day1',
    index: 6,
    dayNumber: 3,
    dateLabel: 'BOSS',
    stampCode: 'S-99',
    title: 'Throne Spire Showdown',
    location: 'Black Santa’s Keep',
    subtitle: 'Defeat Black Santa, rescue Santa & reclaim the gifts!',
    sceneKey: 'GameScene',
    isSouth: true,
    skyTop: 0x1c1230,
    skyMid: 0x3b2152,
    skyBottom: 0x6e3a66,
    accentColor: 0xff8e72,
    ambientHex: 0x9b80b5,
    letterIds: ['L15'],
    postcardColor: '#5c2649'
  }
];

export const PALETTE = {
  CRIMSON: 0xc83546,
  CRIMSON_DARK: 0x8f1f2d,
  GOLD: 0xffcf70,
  PARCHMENT: 0xf7ebd2,
  PARCHMENT_DARK: 0xe3cfab,
  INK: 0x261d1d,
  SNOW: 0xf4f9ff,
  ICE: 0x99d9f2,
  ICE_DEEP: 0x5ea3c8,
  PINE: 0x1e4d40,
  PINE_LIGHT: 0x2e6f5b,
  WOOD: 0x72492c,
  WOOD_DARK: 0x4a2d1b,
  BRASS: 0xd9a441,
  AURORA: 0x4be3c1,
  CORAL: 0xff8e72,
  SLATE: 0x223044
} as const;
