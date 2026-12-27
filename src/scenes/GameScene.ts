import Phaser from 'phaser';
import {
  CHAPTERS,
  ChapterId,
  ChapterMeta,
  EVENTS,
  GAME_HEIGHT,
  GAME_WIDTH,
  PALETTE,
  PHYSICS,
  REGISTRY
} from '../config/constants';
import { LevelData, LEVELS } from '../config/levels';
import { Player } from '../entities/Player';
import { WaxSeal } from '../entities/WaxSeal';
import { AudioSystem } from '../systems/AudioSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { DIALOGUE_SCRIPTS } from '../content/dialogue';
import { RANSOM_LETTER, WISH_LETTERS } from '../content/letters';
import { safeAddGlow, safeAddVignette, safeEnableLighting, safePointGlow, safeSetLit } from '../systems/LightingHelper';
import type { TouchInputState } from './HudScene';

interface EnemyActor {
  sprite: Phaser.Physics.Arcade.Sprite;
  originX: number;
  range: number;
  speed: number;
  dir: number;
  stunTimer: number;
}

interface StampProjectile {
  sprite: Phaser.Physics.Arcade.Sprite;
  reflected: boolean;
}

export class GameScene extends Phaser.Scene {
  private chapterId: Exclude<ChapterId, 'day2'> = 'day4';
  private meta!: ChapterMeta;
  private level!: LevelData;

  private player!: Player;
  private waxSeal!: WaxSeal;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private conveyorZones: Array<{ x: number; y: number; w: number; h: number; speed: number }> = [];
  private gates = new Map<string, Phaser.Physics.Arcade.Image>();
  private bells: Array<{ sprite: Phaser.GameObjects.Image; opensGate: string; rung: boolean; hint?: Phaser.GameObjects.Text; tether?: Phaser.GameObjects.Graphics }> = [];
  private gateHintCooldown = 0;
  private letterPickups: Array<{ sprite: Phaser.GameObjects.Image; id: string; collected: boolean; baseY: number }> = [];
  private enemies: EnemyActor[] = [];
  private elves: Array<{ sprite: Phaser.GameObjects.Image; id: string; freed: boolean; hint?: Phaser.GameObjects.Text }> = [];
  private springs: Array<{ sprite: Phaser.GameObjects.Image; power: number }> = [];
  private checkpoints: Array<{ sprite: Phaser.GameObjects.Image; x: number; y: number; active: boolean }> = [];
  private lanternCoords: Array<{ x: number; y: number }> = [];

  private playerLight?: Phaser.GameObjects.Light;
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private auroraG?: Phaser.GameObjects.Graphics;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key; J: Phaser.Input.Keyboard.Key; Z: Phaser.Input.Keyboard.Key; E: Phaser.Input.Keyboard.Key };
  private touch: TouchInputState = { left: false, right: false, up: false, down: false, jump: false, action: false };
  private prevTouchJump = false;
  private prevTouchAction = false;

  private hearts: number = PHYSICS.MAX_HEARTS;
  private spawnX = 120;
  private spawnY = 500;
  private uiLocked = false;
  private pausedByMenu = false;
  private chapterDone = false;
  private elapsed = 0;
  private reunionElf?: Phaser.GameObjects.Image;
  private reunionDasher?: Phaser.GameObjects.Image;
  private deskElf?: Phaser.GameObjects.Image;
  private takeoffSleigh?: Phaser.GameObjects.Image;

  // Boss state (Day 1)
  private bossTriggered = false;
  private bossDefeated = false;
  private bossHp = 6;
  private readonly bossMaxHp = 6;
  private bossPhase = 1;
  private bossSprite?: Phaser.Physics.Arcade.Sprite;
  private santaSprite?: Phaser.GameObjects.Image;
  private bossFireTimer = 0;
  private bossMoveTimer = 0;
  private bossStamps: StampProjectile[] = [];
  private bossInvulnMs = 0;

  constructor() {
    super('GameScene');
  }

  init(data: { chapterId?: ChapterId }): void {
    const id = data?.chapterId && data.chapterId !== 'day2' ? data.chapterId : 'day4';
    this.chapterId = id;
    this.meta = CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0];
    this.level = LEVELS[id];

    const carried = this.registry.get(REGISTRY.HEARTS) as number | undefined;
    this.hearts = carried && carried > 0 ? Math.min(PHYSICS.MAX_HEARTS, carried) : PHYSICS.MAX_HEARTS;
    this.spawnX = this.level.spawnX;
    this.spawnY = this.level.spawnY;
    this.uiLocked = false;
    this.pausedByMenu = false;
    this.chapterDone = false;
    this.elapsed = 0;

    this.conveyorZones = [];
    this.gates.clear();
    this.bells = [];
    this.letterPickups = [];
    this.enemies = [];
    this.elves = [];
    this.springs = [];
    this.checkpoints = [];
    this.lanternCoords = [];
    this.bossStamps = [];
    this.bossTriggered = false;
    this.bossDefeated = false;
    this.bossHp = this.bossMaxHp;
    this.bossPhase = 1;
    this.bossFireTimer = 1400;
    this.bossMoveTimer = 2600;
    this.bossInvulnMs = 0;
    this.reunionElf = undefined;
    this.reunionDasher = undefined;
    this.deskElf = undefined;
    this.takeoffSleigh = undefined;
    this.touch = { left: false, right: false, up: false, down: false, jump: false, action: false };
    this.prevTouchJump = false;
    this.prevTouchAction = false;
  }

  create(): void {
    this.cameras.main.fadeIn(420, 10, 18, 34);
    this.physics.world.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight + 120);
    this.cameras.main.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);

    // Sync HUD registry & launch HudScene cleanly
    this.registry.set(REGISTRY.CURRENT_DAY, this.chapterId);
    this.registry.set(REGISTRY.HEARTS, this.hearts);
    this.registry.set(REGISTRY.MAX_HEARTS, PHYSICS.MAX_HEARTS);
    this.registry.set(REGISTRY.IS_SOUTH, this.meta.isSouth);
    this.registry.set(REGISTRY.OBJECTIVE, this.meta.subtitle);
    this.registry.set(REGISTRY.BOSS_HP, 0);
    this.registry.set(REGISTRY.BOSS_MAX_HP, 0);
    this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);

    if (!this.scene.isActive('HudScene')) {
      this.scene.launch('HudScene');
    } else {
      this.scene.bringToTop('HudScene');
    }
    this.game.events.emit(EVENTS.HUD_UPDATE);

    // Music mood per chapter
    const isCastle = this.chapterId === 'castle1' || this.chapterId === 'castle2' || this.chapterId === 'day1';
    AudioSystem.setMood(this.chapterId === 'day3' ? 'workshop' : this.chapterId === 'day1' ? 'boss' : isCastle ? 'south' : 'north');

    // WebGL lighting setup for night/twilight chapters
    const useLights = this.level.hasLighting && safeEnableLighting(this, this.meta.ambientHex);
    if (!this.meta.isSouth) {
      safeAddVignette(this, 0.78, this.chapterId === 'day4' ? 0.36 : 0.22);
    }

    // Parallax Sky & Scenery
    this.buildBackground();

    // Props behind platforms
    this.level.props.forEach((p) => {
      const prop = this.add.image(p.x, p.y, p.key).setScale(p.scale ?? 1).setDepth(3);
      if (useLights) safeSetLit(this, prop);
    });

    // Platforms (capless body + single top scalloped cap strip — zero repeated seams!)
    this.platforms = this.physics.add.staticGroup();
    this.level.platforms.forEach((p) => {
      const tile = this.add.tileSprite(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, `${p.tile}_body`).setDepth(5);
      this.physics.add.existing(tile, true);
      this.platforms.add(tile);
      if (useLights) safeSetLit(this, tile);

      // Single snow/brass top cap strip along surface edge
      const cap = this.add.tileSprite(p.x + p.w / 2, p.y + 11, p.w, 24, `${p.tile}_cap`).setDepth(6);
      if (useLights) safeSetLit(this, cap);

      if (p.conveyor) {
        this.conveyorZones.push({ x: p.x, y: p.y - 24, w: p.w, h: 30, speed: p.conveyor });
        const dir = p.conveyor > 0 ? '▸' : '◂';
        const arrows = dir.repeat(Math.max(4, Math.floor(p.w / 52))).split('').join('   ');
        this.add.text(p.x + p.w / 2, p.y + 24, arrows, {
          fontFamily: 'monospace',
          fontSize: '14px',
          color: '#ffcf70'
        }).setOrigin(0.5).setDepth(7);
      }
    });

    // Lanterns + warm gentle glows & subtle WebGL lights
    this.level.lanterns.forEach((l) => {
      this.lanternCoords.push(l);
      this.add.image(l.x, l.y + 55, 'lantern').setDepth(7);
      safePointGlow(this, l.x, l.y + 24, 0xffcf70, 82, 0.36).setDepth(4);
      if (useLights) {
        this.lights.addLight(l.x, l.y + 24, 240, 0xffcf70, 1.05);
      }
    });

    // Wind zone visuals (Day 4)
    this.level.windZones.forEach((wz) => {
      const g = this.add.rectangle(wz.x + wz.w / 2, wz.y + wz.h / 2, wz.w, wz.h, 0x99d9f2, 0.08).setDepth(4);
      this.tweens.add({ targets: g, alpha: { from: 0.05, to: 0.14 }, duration: 900, yoyo: true, repeat: -1 });
      this.add.text(wz.x + wz.w / 2, wz.y + 24, '«« COLD GALE ««', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#b8eeff'
      }).setOrigin(0.5).setDepth(6);
    });

    // Mail-springs
    this.level.springs.forEach((s) => {
      const sp = this.add.image(s.x, s.y, 'spring_pad').setDepth(8);
      this.springs.push({ sprite: sp, power: s.power ?? PHYSICS.BOUNCE_VELOCITY });
    });

    // Mailbox checkpoints
    this.level.checkpoints.forEach((cp) => {
      const mb = this.add.image(cp.x, cp.y + 32, 'mailbox').setDepth(8);
      this.checkpoints.push({ sprite: mb, x: cp.x, y: cp.y, active: false });
    });

    // Gates
    this.level.gates.forEach((g) => {
      const gate = this.physics.add.staticImage(g.x, g.y + g.h / 2, g.style === 'ribbon' ? 'gate_ribbon' : 'gate_snow');
      gate.setDisplaySize(36, g.h).refreshBody().setDepth(9);
      this.gates.set(g.id, gate);
    });

    // Postal Bells with clear visual hint & dotted gold link to the gate they open!
    this.level.bells.forEach((b) => {
      const gate = this.gates.get(b.opensGate);
      let tether: Phaser.GameObjects.Graphics | undefined;
      if (gate) {
        tether = this.add.graphics().setDepth(8);
        tether.lineStyle(3, 0xffcf70, 0.72);
        const steps = 8;
        for (let i = 0; i < steps; i += 2) {
          const t0 = i / steps;
          const t1 = (i + 1) / steps;
          tether.lineBetween(
            Phaser.Math.Linear(b.x, gate.x, t0),
            Phaser.Math.Linear(b.y, gate.y, t0),
            Phaser.Math.Linear(b.x, gate.x, t1),
            Phaser.Math.Linear(b.y, gate.y, t1)
          );
        }
      }
      const bell = this.add.image(b.x, b.y, 'bell_off').setDepth(10);
      this.tweens.add({ targets: bell, angle: { from: -6, to: 6 }, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const hint = this.add.text(b.x, b.y - 36, 'RING: J / CLICK', {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffcf70',
        backgroundColor: 'rgba(12,24,46,0.88)',
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5).setDepth(15);
      this.tweens.add({ targets: hint, y: b.y - 42, duration: 750, yoyo: true, repeat: -1 });
      this.bells.push({ sprite: bell, opensGate: b.opensGate, rung: false, hint, tether });
    });

    // Tied workshop elves (Day 3) with clear UNTIE hint & Black Santa clues!
    this.level.elves.forEach((e) => {
      const spr = this.add.image(e.x, e.y, 'elf_tied').setDepth(11);
      const hint = this.add.text(e.x, e.y - 44, 'UNTIE: J / E', {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffcf70',
        backgroundColor: 'rgba(12,24,46,0.88)',
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5).setDepth(15);
      this.tweens.add({ targets: hint, y: e.y - 50, duration: 750, yoyo: true, repeat: -1 });
      this.elves.push({ sprite: spr, id: e.id, freed: false, hint });
    });

    // Collectible Worldwide Wish Letters
    const savedLetters = SaveSystem.getState().collectedLetters;
    this.level.letters.forEach((lt) => {
      const already = savedLetters.includes(lt.id);
      const spr = this.add.image(lt.x, lt.y, 'letter_glow').setDepth(12);
      if (already) spr.setAlpha(0.38);
      safeAddGlow(this, spr, 0xffcf70, 2);
      this.letterPickups.push({ sprite: spr, id: lt.id, collected: already, baseY: lt.y });
    });

    // Enemies
    this.level.enemies.forEach((e) => {
      const spr = this.physics.add.sprite(e.x, e.y, e.type).setDepth(14);
      const body = spr.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setSize(32, 34);
      this.enemies.push({ sprite: spr, originX: e.x, range: e.range, speed: e.speed, dir: 1, stunTimer: 0 });
    });

    // Goal landmarks
    this.buildGoal();

    // Player & Wax Seal
    this.player = new Player(this, this.spawnX, this.spawnY);
    this.waxSeal = new WaxSeal(this, this.player);
    this.physics.add.collider(this.player, this.platforms);
    this.gates.forEach((gate) => {
      this.physics.add.collider(this.player, gate);
    });

    if (useLights) {
      this.playerLight = this.lights.addLight(this.player.x, this.player.y, 210, 0xffe09c, 1.15);
    }

    // Particle emitters (ambient snow + burst sparks)
    this.add.particles(0, -10, 'p_snow', {
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, GAME_WIDTH, 1) },
      speedY: { min: 45, max: 110 },
      speedX: (this.chapterId === 'day4' || this.chapterId === 'day5') ? { min: -140, max: -75 } : { min: -25, max: 25 },
      scale: { min: 0.25, max: 0.72 },
      alpha: { min: 0.3, max: 0.8 },
      lifespan: 7500,
      frequency: this.chapterId === 'day3' ? 170 : 65,
      advance: 4500
    }).setScrollFactor(0).setDepth(28);

    this.sparkEmitter = this.add.particles(0, 0, 'p_spark', {
      emitting: false,
      speed: { min: 80, max: 260 },
      scale: { start: 0.9, end: 0 },
      lifespan: 480,
      tint: [0xffcf70, 0xff6b7a, 0xffffff, 0x4be3c1]
    }).setDepth(32);

    // Camera follow
    this.cameras.main.startFollow(this.player, true, 0.1, 0.08);
    this.cameras.main.setDeadzone(110, 70);

    // Input setup
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,J,Z,E') as typeof this.keys;

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      if (this.uiLocked || pointer.y < 100) return;
      const inTouchZone = pointer.y > GAME_HEIGHT - 205 && (pointer.x < 245 || pointer.x > GAME_WIDTH - 245);
      if (inTouchZone && (this.sys.game.device.input.touch || navigator.maxTouchPoints > 0)) return;
      this.tryThrowSeal(pointer);
    });

    // Global HUD/menu events (cleaned up on SHUTDOWN!)
    const onTouch = (st: TouchInputState) => {
      this.touch = st;
    };
    const onRestart = () => {
      this.registry.set(REGISTRY.HEARTS, PHYSICS.MAX_HEARTS);
      this.scene.restart({ chapterId: this.chapterId });
    };
    const onTitle = () => {
      this.scene.stop('HudScene');
      this.scene.start('TitleScene');
    };
    const onTogglePause = (paused: boolean) => {
      if (!this.sys || !this.sys.isActive()) return;
      this.pausedByMenu = paused;
      this.syncFreezeState();
    };
    this.game.events.on(EVENTS.TOUCH_INPUT, onTouch);
    this.game.events.on(EVENTS.TOGGLE_PAUSE, onTogglePause);
    this.game.events.on(EVENTS.REQUEST_RESTART, onRestart);
    this.game.events.on(EVENTS.REQUEST_TITLE, onTitle);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(EVENTS.TOUCH_INPUT, onTouch);
      this.game.events.off(EVENTS.TOGGLE_PAUSE, onTogglePause);
      this.game.events.off(EVENTS.REQUEST_RESTART, onRestart);
      this.game.events.off(EVENTS.REQUEST_TITLE, onTitle);
      if (this.physics?.world) {
        this.physics.world.resume();
      }
    });

    // Intro dialogue for chapter (with cozy cottage doorway exit animation on Day 5!)
    const startIntro = () => {
      if (!this.scene.isActive('HudScene')) {
        this.time.delayedCall(60, startIntro);
        return;
      }
      if (this.level.doorExitProp) {
        const door = this.level.doorExitProp;
        safePointGlow(this, door.x, door.y + 24, 0xffcf70, 96, 0.36).setDepth(4);
        this.player.setPosition(door.x, this.level.spawnY).setAlpha(0);
        this.setUiLocked(true);
        this.tweens.add({
          targets: this.player,
          alpha: 1,
          x: door.x + 88,
          y: this.level.spawnY,
          duration: 540,
          ease: 'Quad.easeOut',
          onComplete: () => {
            AudioSystem.play('bellChime');
            this.sparkEmitter.explode(14, door.x + 88, this.level.spawnY);
            this.playDialogue(this.level.introDialogue);
          }
        });
      } else {
        this.time.delayedCall(120, () => {
          this.playDialogue(this.level.introDialogue);
        });
      }
    };
    startIntro();
  }

  private buildBackground(): void {
    const sky = this.add.graphics().setScrollFactor(0).setDepth(0);
    sky.fillLinearGradient(0, 0, 0, GAME_HEIGHT, [
      { color: this.meta.skyTop, offset: 0 },
      { color: this.meta.skyMid, offset: 0.6 },
      { color: this.meta.skyBottom, offset: 1 }
    ]);
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const isCastle = this.chapterId === 'castle1' || this.chapterId === 'castle2' || this.chapterId === 'day1';
    if (isCastle) {
      // Starry dark South Pole Castle sky with pale crescent moon & jagged castle spires!
      const rng = new Phaser.Math.RandomDataGenerator([this.chapterId]);
      for (let i = 0; i < 68; i++) {
        this.add.circle(rng.between(0, GAME_WIDTH), rng.between(0, 390), rng.realInRange(1, 2.3), 0xffeef8, rng.realInRange(0.35, 0.9)).setScrollFactor(0).setDepth(1);
      }
      safePointGlow(this, 1020, 145, 0xbc82f2, 130, 0.28).setScrollFactor(0).setDepth(1);
      this.add.image(1020, 145, 'moon_crescent').setScrollFactor(0).setDepth(1).setTint(0xd7c6ff).setTintMode(Phaser.TintModes.MULTIPLY);
      const spires = this.add.graphics().setScrollFactor(0.16).setDepth(2);
      spires.fillStyle(0x1b132b, 0.92);
      for (let x = 0; x <= 2000; x += 260) {
        spires.fillRect(x, 300, 92, 420);
        spires.fillTriangle(x - 16, 300, x + 46, 195, x + 108, 300);
        spires.fillStyle(0xffcf54, 0.72);
        spires.fillRect(x + 36, 340, 20, 28);
        spires.fillStyle(0x1b132b, 0.92);
      }
    } else if (this.chapterId !== 'day3') {
      // Starry sky + aurora
      const rng = new Phaser.Math.RandomDataGenerator([this.chapterId]);
      for (let i = 0; i < 60; i++) {
        this.add.circle(rng.between(0, GAME_WIDTH), rng.between(0, 360), rng.realInRange(1, 2.2), 0xfff8e6, rng.realInRange(0.35, 0.9)).setScrollFactor(0).setDepth(1);
      }
      this.auroraG = this.add.graphics().setScrollFactor(0).setDepth(1);
    } else {
      // Workshop rafters / warm arches
      const rafters = this.add.graphics().setScrollFactor(0.25).setDepth(1);
      rafters.fillStyle(0x2a1822, 0.65);
      for (let x = 0; x < 1800; x += 220) {
        rafters.fillRect(x, 0, 34, GAME_HEIGHT);
      }
      rafters.fillStyle(0xd9a441, 0.25);
      rafters.fillRect(0, 120, 1800, 12);
    }

    // Crisp 8-bit pixel parallax backdrop per region
    const bgKey = isCastle ? 'bg_day1_citadel' : this.chapterId === 'day3' ? 'bg_day3_workshop' : 'bg_day4_aurora';
    this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT - 180, GAME_WIDTH, 360, bgKey).setScrollFactor(0.18).setDepth(2);

    // Parallax mountain / iceberg range
    const mt = this.add.graphics().setScrollFactor(0.2).setDepth(2);
    mt.fillStyle(isCastle ? 0x2a1f3f : 0x18304d, 0.85);
    mt.beginPath();
    mt.moveTo(0, GAME_HEIGHT);
    for (let x = 0; x <= 2000; x += 180) {
      const peak = 380 + ((x * 7) % 130);
      mt.lineTo(x, peak);
    }
    mt.lineTo(2000, GAME_HEIGHT);
    mt.closePath();
    mt.fillPath();
  }

  private buildGoal(): void {
    if (this.level.goalType === 'pier') {
      const dasher = this.add.image(this.level.goalX, this.level.goalY + 58, 'dasher').setDepth(12);
      safeAddGlow(this, dasher, 0xffcf70, 2);
      this.tweens.add({ targets: dasher, y: dasher.y - 8, duration: 850, yoyo: true, repeat: -1 });
      this.add.text(this.level.goalX, this.level.goalY - 12, 'DASHER · ONWARD ▸', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#ffcf70',
        backgroundColor: 'rgba(12,24,46,0.8)',
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5).setDepth(15);
    } else if (this.level.goalType === 'pier_reunion') {
      const dasher = this.add.image(this.level.goalX - 18, this.level.goalY + 18, 'dasher').setDepth(12).setFlipX(true);
      const elf = this.add.image(this.level.goalX + 48, this.level.goalY + 24, 'elf_tied').setDepth(12).setFlipX(true);
      safeAddGlow(this, dasher, 0xffcf70, 2);
      safeAddGlow(this, elf, 0x57b887, 2);
      safePointGlow(this, this.level.goalX + 12, this.level.goalY + 16, 0xffcf70, 120, 0.25).setDepth(4);
      this.tweens.add({ targets: dasher, y: dasher.y - 7, duration: 850, yoyo: true, repeat: -1 });
      this.tweens.add({ targets: elf, y: elf.y - 5, duration: 680, yoyo: true, repeat: -1 });
      this.reunionDasher = dasher;
      this.reunionElf = elf;
      this.add.text(this.level.goalX + 15, this.level.goalY - 46, 'DASHER & TINSEL · ONWARD ▸', {
        fontFamily: 'monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffcf70',
        backgroundColor: 'rgba(12,24,46,0.86)',
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setDepth(15);
    } else if (this.level.goalType === 'ransom_desk') {
      const desk = this.add.image(this.level.goalX, this.level.goalY + 32, 'desk_clue').setDepth(12);
      this.deskElf = this.add.image(this.level.goalX - 88, this.level.goalY + 28, 'elf_tied').setDepth(12);
      this.takeoffSleigh = this.add.image(this.level.goalX + 128, this.level.goalY + 28, 'sleigh').setDepth(12).setScale(0.94);
      safeAddGlow(this, desk, 0xffcf70, 3);
      safeAddGlow(this, this.deskElf, 0x57b887, 2);
      this.add.text(this.level.goalX, this.level.goalY - 28, '★ SANTA’S DESK · TINSEL & SLEIGH ★', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#ffcf70',
        backgroundColor: 'rgba(12,24,46,0.85)',
        padding: { x: 10, y: 5 }
      }).setOrigin(0.5).setDepth(15);
    } else if (this.level.bossArena) {
      const arena = this.level.bossArena;
      this.santaSprite = this.add.image(arena.santaX, arena.santaY, 'santa').setDepth(12);
      this.bossSprite = this.physics.add.sprite(arena.pipX, arena.pipY, 'black_santa').setDepth(15);
      const bBody = this.bossSprite.body as Phaser.Physics.Arcade.Body;
      bBody.setAllowGravity(false);
      bBody.setSize(68, 84);
      this.tweens.add({ targets: this.santaSprite, y: arena.santaY - 4, duration: 1200, yoyo: true, repeat: -1 });
    }
  }

  private syncFreezeState(): void {
    const frozen = this.uiLocked || this.pausedByMenu || this.chapterDone;
    const pBody = this.player?.body as Phaser.Physics.Arcade.Body | undefined;
    if (frozen) {
      if (pBody) {
        pBody.setVelocity(0, 0);
      }
      this.physics?.world?.pause();
      this.input?.keyboard?.resetKeys();
      this.touch = { left: false, right: false, up: false, down: false, jump: false, action: false };
      this.prevTouchJump = false;
      this.prevTouchAction = false;
      if (pBody?.blocked.down) {
        this.player.setTexture('milo_idle');
      }
    } else {
      if (pBody) {
        pBody.setVelocityX(0);
      }
      this.input?.keyboard?.resetKeys();
      this.physics?.world?.resume();
    }
  }

  private setUiLocked(locked: boolean): void {
    this.uiLocked = locked;
    this.syncFreezeState();
  }

  private playDialogue(key: string, onComplete?: () => void): void {
    const lines = DIALOGUE_SCRIPTS[key];
    if (!lines) {
      onComplete?.();
      return;
    }
    this.setUiLocked(true);
    this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
      lines,
      onComplete: () => {
        this.setUiLocked(false);
        onComplete?.();
      }
    });
  }

  private tryThrowSeal(pointer?: Phaser.Input.Pointer): void {
    if (!this.player.canThrowSeal() || this.waxSeal.active) return;
    let dirX = this.player.getFacing();
    let dirY = 0;
    if (pointer) {
      const worldPt = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      dirX = worldPt.x - this.player.x;
      dirY = worldPt.y - this.player.y;
      if (Math.hypot(dirX, dirY) < 8) {
        dirX = this.player.getFacing();
        dirY = 0;
      }
    }
    this.waxSeal.fire(dirX, dirY);
    this.player.markSealThrown();
    AudioSystem.play('sealThrow');
  }

  update(time: number, delta: number): void {
    this.elapsed += delta * 0.001;

    // Animated northern aurora
    if (this.auroraG) {
      this.auroraG.clear();
      this.auroraG.lineStyle(46, this.meta.accentColor, 0.12);
      this.auroraG.beginPath();
      for (let x = -40; x <= GAME_WIDTH + 40; x += 64) {
        const y = 135 + Math.sin(x * 0.0045 + this.elapsed * 0.85) * 32;
        if (x === -40) this.auroraG.moveTo(x, y);
        else this.auroraG.lineTo(x, y);
      }
      this.auroraG.strokePath();
    }

    // Float collectible letters gently
    this.letterPickups.forEach((lt, i) => {
      if (!lt.sprite.visible) return;
      lt.sprite.y = lt.baseY + Math.sin(time * 0.003 + i) * 7;
    });

    if (this.playerLight) {
      this.playerLight.setPosition(this.player.x, this.player.y - 8);
    }

    if (this.uiLocked || this.pausedByMenu || this.chapterDone) return;

    // Wind & Conveyor external forces
    let windX = 0;
    const sheltered = this.lanternCoords.some((l) => Phaser.Math.Distance.Between(l.x, l.y + 40, this.player.x, this.player.y) < 165);
    this.level.windZones.forEach((wz) => {
      if (
        this.player.x >= wz.x &&
        this.player.x <= wz.x + wz.w &&
        this.player.y >= wz.y &&
        this.player.y <= wz.y + wz.h
      ) {
        windX = sheltered ? wz.forceX * 0.25 : wz.forceX;
      }
    });

    let conveyorX = 0;
    this.conveyorZones.forEach((cz) => {
      if (
        this.player.x >= cz.x &&
        this.player.x <= cz.x + cz.w &&
        this.player.y + 26 >= cz.y &&
        this.player.y + 26 <= cz.y + cz.h + 14
      ) {
        conveyorX = cz.speed;
      }
    });
    this.player.setExternalForces(windX, conveyorX);

    // Build unified input state
    const left = this.cursors.left.isDown || this.keys.A.isDown || this.touch.left;
    const right = this.cursors.right.isDown || this.keys.D.isDown || this.touch.right;
    const jumpDown = this.cursors.space.isDown || this.cursors.up.isDown || this.keys.W.isDown || this.touch.jump;
    const jumpJustPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      (this.touch.jump && !this.prevTouchJump);
    const throwJustPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.J) ||
      Phaser.Input.Keyboard.JustDown(this.keys.Z) ||
      (this.touch.action && !this.prevTouchAction);
    this.prevTouchJump = this.touch.jump;
    this.prevTouchAction = this.touch.action;

    this.player.updateMovement(delta, { left, right, jumpDown, jumpJustPressed, throwJustPressed });
    if (throwJustPressed) this.tryThrowSeal();
    this.waxSeal.updateSeal(delta);

    // Pit recovery
    if (this.player.y > this.level.worldHeight + 65) {
      this.hurtPlayer(this.player.x, true);
    }

    // Mail-spring bounce pads
    this.springs.forEach((sp) => {
      if (
        (this.player.body as Phaser.Physics.Arcade.Body).velocity.y >= 0 &&
        Phaser.Math.Distance.Between(this.player.x, this.player.y + 20, sp.sprite.x, sp.sprite.y) < 38
      ) {
        this.player.bounce(sp.power);
        this.tweens.add({ targets: sp.sprite, scaleY: { from: 0.55, to: 1 }, duration: 220, ease: 'Back.easeOut' });
        this.sparkEmitter.explode(10, sp.sprite.x, sp.sprite.y);
      }
    });

    // Checkpoints
    this.checkpoints.forEach((cp) => {
      if (!cp.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, cp.x, cp.y + 30) < 54) {
        cp.active = true;
        this.spawnX = cp.x;
        this.spawnY = cp.y;
        AudioSystem.play('checkpoint');
        this.sparkEmitter.explode(16, cp.x, cp.y + 10);
        this.game.events.emit(EVENTS.SHOW_TOAST, 'MAILBOX CHECKPOINT SAVED');
      }
    });

    // Ring Bell by Wax Seal (generous 66px hit radius) OR jumping directly into it!
    this.gateHintCooldown = Math.max(0, this.gateHintCooldown - delta);
    this.bells.forEach((b) => {
      if (b.rung) return;
      const sealHit = this.waxSeal.active && Phaser.Math.Distance.Between(this.waxSeal.x, this.waxSeal.y, b.sprite.x, b.sprite.y) < 66;
      const touchHit = Phaser.Math.Distance.Between(this.player.x, this.player.y - 6, b.sprite.x, b.sprite.y) < 52;
      if (sealHit || touchHit) {
        b.rung = true;
        b.sprite.setTexture('bell_on');
        b.hint?.destroy();
        b.tether?.destroy();
        if (sealHit) this.waxSeal.bounceBack();
        AudioSystem.play('bellChime');
        this.sparkEmitter.explode(22, b.sprite.x, b.sprite.y);
        const gate = this.gates.get(b.opensGate);
        if (gate) {
          this.game.events.emit(EVENTS.SHOW_TOAST, 'POST-BELL RUNG — GATE OPEN!');
          this.tweens.add({
            targets: gate,
            y: gate.y - 170,
            alpha: 0,
            duration: 550,
            ease: 'Back.easeIn',
            onComplete: () => {
              gate.disableBody(true, true);
            }
          });
        }
      } else if (this.gateHintCooldown <= 0) {
        const gate = this.gates.get(b.opensGate);
        if (gate && gate.active && Math.abs(this.player.x - gate.x) < 62 && Math.abs(this.player.y - gate.y) < 110) {
          this.gateHintCooldown = 3200;
          this.game.events.emit(EVENTS.SHOW_TOAST, 'RING THE BELL (J / CLICK OR JUMP) TO OPEN!');
        }
      }
    });

    // Rescue tied Workshop Elves (Wax Seal hit OR walk close & press E!) -> +1 Heart + Black Santa Clue!
    const elfClues: Record<string, string> = {
      E1: 'Whew! Thanks, Milo! Black Santa had glowing golden eyes and a cloak as dark as midnight!',
      E2: 'He crammed ALL the wish letters into one giant chained sack and swept Santa away!',
      E3: 'He tossed a dark warning scroll onto Santa’s desk just ahead! Read it and save him!'
    };
    const eJustPressed = Phaser.Input.Keyboard.JustDown(this.keys.E);
    this.elves.forEach((elf) => {
      if (elf.freed) return;
      const sealHit = this.waxSeal.active && Phaser.Math.Distance.Between(this.waxSeal.x, this.waxSeal.y, elf.sprite.x, elf.sprite.y) < 52;
      const closeTouch = Phaser.Math.Distance.Between(this.player.x, this.player.y, elf.sprite.x, elf.sprite.y) < 52 && eJustPressed;
      if (sealHit || closeTouch) {
        elf.freed = true;
        elf.sprite.setTexture('elf');
        elf.hint?.destroy();
        if (sealHit) this.waxSeal.bounceBack();
        AudioSystem.play('ribbonSnip');
        this.sparkEmitter.explode(22, elf.sprite.x, elf.sprite.y);
        // Cheerful permanent happy bounce!
        this.tweens.add({ targets: elf.sprite, y: elf.sprite.y - 12, duration: 360, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        // Restore +1 Heart reward
        this.hearts = Math.min(PHYSICS.MAX_HEARTS, this.hearts + 1);
        this.registry.set(REGISTRY.HEARTS, this.hearts);
        this.game.events.emit(EVENTS.HUD_UPDATE);
        const saved = this.elves.filter((x) => x.freed).length;
        this.game.events.emit(EVENTS.SHOW_TOAST, `ELF RESCUED (${saved}/${this.elves.length})  ·  +1 ♥`);
        // Share clue dialogue!
        this.setUiLocked(true);
        this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
          lines: [
            {
              speaker: 'Tinsel Elf',
              role: `Workshop Clue ${saved}/${this.elves.length}`,
              portrait: 'elf',
              text: elfClues[elf.id] ?? 'Thank you for untying me, Milo! Hurry to Santa’s desk ahead!',
              accent: '#57b887'
            }
          ],
          onComplete: () => {
            this.setUiLocked(false);
          }
        });
      }
    });

    // Collect Wish Letters
    this.letterPickups.forEach((lt) => {
      if (lt.sprite.visible && Phaser.Math.Distance.Between(this.player.x, this.player.y, lt.sprite.x, lt.sprite.y) < 46) {
        lt.sprite.setVisible(false);
        const entry = WISH_LETTERS[lt.id];
        if (!lt.collected) {
          lt.collected = true;
          SaveSystem.collectLetter(lt.id);
          this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);
          this.game.events.emit(EVENTS.HUD_UPDATE);
          AudioSystem.play('letterCollect');
          this.sparkEmitter.explode(22, lt.sprite.x, lt.sprite.y);
          if (entry) {
            this.setUiLocked(true);
            this.game.events.emit(EVENTS.OPEN_LETTER, {
              entry,
              onComplete: () => {
                this.setUiLocked(false);
              }
            });
          }
        } else {
          AudioSystem.play('letterOpen');
          this.game.events.emit(EVENTS.SHOW_TOAST, `ALREADY IN ALBUM: ${entry?.city ?? lt.id}`);
        }
      }
    });

    // Patrolling Enemies
    this.enemies.forEach((e) => {
      if (e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - delta);
        e.sprite.setAlpha(0.55);
        if (e.stunTimer === 0) {
          e.sprite.setAlpha(1);
          e.sprite.clearTint();
        }
      } else {
        e.sprite.x += e.dir * e.speed * (delta * 0.001);
        if (e.sprite.x > e.originX + e.range) {
          e.dir = -1;
          e.sprite.setFlipX(true);
        } else if (e.sprite.x < e.originX - e.range) {
          e.dir = 1;
          e.sprite.setFlipX(false);
        }
      }

      if (this.waxSeal.active && e.stunTimer <= 0 && Phaser.Math.Distance.Between(this.waxSeal.x, this.waxSeal.y, e.sprite.x, e.sprite.y) < 38) {
        e.stunTimer = 2600;
        e.sprite.setTint(0xffcf70).setTintMode(Phaser.TintModes.MULTIPLY);
        this.waxSeal.bounceBack();
        AudioSystem.play('stampThud');
        this.sparkEmitter.explode(12, e.sprite.x, e.sprite.y);
        this.showPopText(e.sprite.x, e.sprite.y - 30, 'RETURNED!', '#ffcf70');
      }

      if (e.stunTimer <= 0 && Phaser.Math.Distance.Between(this.player.x, this.player.y, e.sprite.x, e.sprite.y) < 36) {
        this.hurtPlayer(e.sprite.x, false);
      }
    });

    // Goal checks (Days 5, 4, 3)
    if (this.level.goalType === 'pier' && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.level.goalX, this.level.goalY + 52) < 68) {
      this.finishChapter();
    } else if (this.level.goalType === 'pier_reunion' && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.level.goalX, this.level.goalY + 24) < 92) {
      this.triggerPierReunion();
    } else if (this.level.goalType === 'ransom_desk' && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.level.goalX, this.level.goalY + 30) < 76) {
      this.triggerRansomReveal();
    } else if (this.level.goalType === 'boss_arena' && this.level.bossArena) {
      this.updateBoss(delta);
    }
  }

  private updateBoss(delta: number): void {
    const arena = this.level.bossArena!;
    if (!this.bossTriggered && this.player.x >= arena.triggerX) {
      this.bossTriggered = true;
      this.spawnX = arena.leftWall + 80;
      this.spawnY = arena.floorY - 60;
      this.cameras.main.stopFollow();
      this.cameras.main.pan(840, GAME_HEIGHT / 2, 500);
      this.physics.world.setBounds(arena.leftWall, 0, arena.rightWall - arena.leftWall, this.level.worldHeight + 120);
      AudioSystem.setMood('boss');
      this.registry.set(REGISTRY.BOSS_HP, this.bossHp);
      this.registry.set(REGISTRY.BOSS_MAX_HP, this.bossMaxHp);
      this.registry.set(REGISTRY.OBJECTIVE, 'Hit Black Santa or deflect his dark coal orbs with Wax Seal!');
      this.game.events.emit(EVENTS.HUD_UPDATE);
      this.playDialogue('boss_intro');
      return;
    }

    if (!this.bossTriggered || this.bossDefeated || !this.bossSprite) return;

    if (this.bossInvulnMs > 0) {
      this.bossInvulnMs = Math.max(0, this.bossInvulnMs - delta);
      this.bossSprite.setAlpha(Math.floor(this.bossInvulnMs / 70) % 2 === 0 ? 0.5 : 1);
      if (this.bossInvulnMs === 0) {
        this.bossSprite.clearTint();
        this.bossSprite.setAlpha(1);
      }
    }

    // Black Santa hops rhythmically across the open arena (never inside the right Throne Dais!)
    this.bossMoveTimer -= delta;
    if (this.bossMoveTimer <= 0 && !this.bossDefeated && this.bossHp > 0) {
      this.bossMoveTimer = this.bossPhase === 1 ? 2600 : 1850;
      const targetX = this.bossSprite.x > 660 ? 340 : 1040;
      const targetY = this.bossPhase === 2 && Math.random() > 0.4 ? 396 : arena.pipY;
      this.tweens.killTweensOf(this.bossSprite);
      this.tweens.add({
        targets: this.bossSprite,
        x: targetX,
        y: targetY,
        duration: 620,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.bossSprite?.setFlipX(this.player.x > this.bossSprite.x);
        }
      });
    }

    // Fire bouncing dark coal magic orbs
    this.bossFireTimer -= delta;
    if (this.bossFireTimer <= 0) {
      this.bossFireTimer = this.bossPhase === 1 ? 1900 : 1350;
      const dir = this.player.x < this.bossSprite.x ? -1 : 1;
      const count = this.bossPhase === 2 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const s = this.physics.add.sprite(this.bossSprite.x + dir * 32, this.bossSprite.y - 10, 'coal_stamp').setDepth(16);
        const sb = s.body as Phaser.Physics.Arcade.Body;
        sb.setAllowGravity(false);
        sb.setVelocity(dir * (275 + i * 75), i === 0 ? 0 : -110);
        this.bossStamps.push({ sprite: s, reflected: false });
      }
      AudioSystem.play('stampThud');
    }

    // Wax Seal hitting Black Santa directly
    if (this.waxSeal.active && this.bossInvulnMs <= 0 && Phaser.Math.Distance.Between(this.waxSeal.x, this.waxSeal.y, this.bossSprite.x, this.bossSprite.y) < 56) {
      this.waxSeal.bounceBack();
      this.damageBoss(1, 'SEALED!');
    }

    // Update stamps & deflections
    for (let i = this.bossStamps.length - 1; i >= 0; i--) {
      const st = this.bossStamps[i];
      if (!st || !st.sprite?.active) {
        this.bossStamps.splice(i, 1);
        continue;
      }
      if (st.sprite.y < 140) (st.sprite.body as Phaser.Physics.Arcade.Body).setVelocityY(120);
      if (st.sprite.y > arena.floorY - 18) (st.sprite.body as Phaser.Physics.Arcade.Body).setVelocityY(-120);

      // Deflect with Wax Seal!
      if (!st.reflected && this.waxSeal.active && Phaser.Math.Distance.Between(this.waxSeal.x, this.waxSeal.y, st.sprite.x, st.sprite.y) < 46) {
        st.reflected = true;
        st.sprite.setTint(0xffcf70).setTintMode(Phaser.TintModes.MULTIPLY);
        const dx = this.bossSprite.x - st.sprite.x;
        const dy = this.bossSprite.y - st.sprite.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        (st.sprite.body as Phaser.Physics.Arcade.Body).setVelocity((dx / d) * 520, (dy / d) * 520);
        this.waxSeal.bounceBack();
        AudioSystem.play('bellChime');
        this.showPopText(st.sprite.x, st.sprite.y - 24, 'RETURNED!', '#4be3c1');
      }

      if (st.reflected && Phaser.Math.Distance.Between(st.sprite.x, st.sprite.y, this.bossSprite.x, this.bossSprite.y) < 58) {
        st.sprite.destroy();
        this.bossStamps.splice(i, 1);
        this.damageBoss(1, 'STAMPED!');
        if (this.bossDefeated) return;
        continue;
      }

      if (!st.reflected && Phaser.Math.Distance.Between(st.sprite.x, st.sprite.y, this.player.x, this.player.y) < 36) {
        st.sprite.destroy();
        this.bossStamps.splice(i, 1);
        this.hurtPlayer(this.bossSprite?.x ?? st.sprite.x, false);
        continue;
      }

      if (st.sprite.x < arena.leftWall - 120 || st.sprite.x > arena.rightWall + 120) {
        st.sprite.destroy();
        this.bossStamps.splice(i, 1);
      }
    }
  }

  private damageBoss(dmg: number, callout: string): void {
    if (!this.bossSprite || this.bossInvulnMs > 0 || this.bossDefeated) return;
    this.bossHp = Math.max(0, this.bossHp - dmg);
    this.bossInvulnMs = 520;
    this.bossSprite.setTint(0xffcf70).setTintMode(Phaser.TintModes.MULTIPLY);
    this.cameras.main.shake(140, 0.006);
    this.sparkEmitter.explode(22, this.bossSprite.x, this.bossSprite.y);
    AudioSystem.play('stampThud');
    this.showPopText(this.bossSprite.x, this.bossSprite.y - 54, callout, '#ffcf70');
    this.registry.set(REGISTRY.BOSS_HP, this.bossHp);
    this.game.events.emit(EVENTS.HUD_UPDATE);

    if (this.bossHp === 3 && this.bossPhase === 1) {
      this.bossPhase = 2;
      this.playDialogue('boss_phase2');
    } else if (this.bossHp <= 0) {
      this.bossDefeated = true;
      this.bossStamps.forEach((s) => s.sprite.destroy());
      this.bossStamps = [];
      this.setUiLocked(true);
      SaveSystem.completeChapter('day1');
      SaveSystem.collectLetter('L15');
      this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);
      this.game.events.emit(EVENTS.HUD_UPDATE);

      // Cinematic Boss Defeat Sequence!
      if (this.bossSprite) {
        this.tweens.killTweensOf(this.bossSprite);
        this.cameras.main.pan(this.bossSprite.x, this.bossSprite.y - 20, 420);
        this.cameras.main.zoomTo(1.14, 420);
        this.cameras.main.shake(480, 0.008);
        this.bossSprite.setTint(0xbc82f2).setTintMode(Phaser.TintModes.MULTIPLY);
        this.sparkEmitter.explode(36, this.bossSprite.x, this.bossSprite.y);
      }
      AudioSystem.play('stampThud');

      this.playDialogue('boss_death_cinematic', () => {
        this.setUiLocked(true);
        AudioSystem.play('victory');
        if (this.bossSprite) {
          this.sparkEmitter.explode(48, this.bossSprite.x, this.bossSprite.y);
          this.tweens.add({
            targets: this.bossSprite,
            y: this.bossSprite.y - 120,
            angle: 360,
            scale: 0.12,
            alpha: 0,
            duration: 1050,
            ease: 'Quad.easeIn'
          });
        }
        this.cameras.main.zoomTo(1, 500);
        this.time.delayedCall(1080, () => {
          this.setUiLocked(true);
          this.game.events.emit(EVENTS.OPEN_LETTER, {
            entry: WISH_LETTERS.L15,
            stampOverride: 'RECOVERED!',
            onComplete: () => {
              SaveSystem.addTime(this.elapsed);
              // Everything slowly turns pure white before Santa thanks Milo!
              this.cameras.main.fadeOut(1500, 255, 255, 255);
              this.time.delayedCall(1540, () => {
                this.scene.start('EndingScene');
              });
            }
          });
        });
      });
    }
  }

  private triggerPierReunion(): void {
    if (this.chapterDone) return;
    this.chapterDone = true;
    this.setUiLocked(true);
    AudioSystem.play('bellChime');
    this.sparkEmitter.explode(20, this.level.goalX, this.level.goalY + 20);
    this.playDialogue('day5_outro', () => {
      if (this.reunionElf) {
        this.reunionElf.setTexture('elf');
        AudioSystem.play('ribbonSnip');
        this.sparkEmitter.explode(26, this.reunionElf.x, this.reunionElf.y);
        this.tweens.add({ targets: this.reunionElf, y: this.reunionElf.y - 18, duration: 240, yoyo: true, repeat: 1 });
      }
      if (this.reunionDasher) {
        this.tweens.add({ targets: this.reunionDasher, y: this.reunionDasher.y - 14, duration: 260, yoyo: true, repeat: 1 });
      }
      this.hearts = Math.min(PHYSICS.MAX_HEARTS, this.hearts + 1);
      this.registry.set(REGISTRY.HEARTS, this.hearts);
      this.game.events.emit(EVENTS.HUD_UPDATE);
      this.game.events.emit(EVENTS.SHOW_TOAST, 'TINSEL FREED · +1 ♥ · OFF TO THE NORTH POLE!');
      SaveSystem.completeChapter(this.chapterId);
      SaveSystem.addTime(this.elapsed);
      AudioSystem.play('victory');
      const next = CHAPTERS[this.meta.index + 1];
      this.time.delayedCall(650, () => {
        this.cameras.main.fadeOut(420, 12, 20, 38);
        this.time.delayedCall(440, () => {
          if (next) {
            this.scene.start(next.sceneKey, { chapterId: next.id });
          } else {
            this.scene.stop('HudScene');
            this.scene.start('EndingScene');
          }
        });
      });
    });
  }

  private triggerRansomReveal(): void {
    if (this.chapterDone) return;
    this.chapterDone = true;
    this.setUiLocked(true);

    // Step 1: Tinsel beside Santa's desk gives Milo the Starlight Wax Seal & explains how to fight Black Santa!
    this.playDialogue('day3_weapon_handoff', () => {
      if (this.deskElf) {
        this.deskElf.setTexture('elf');
        AudioSystem.play('ribbonSnip');
        this.sparkEmitter.explode(24, this.deskElf.x, this.deskElf.y);
      }
      AudioSystem.play('letterCollect');
      this.game.events.emit(EVENTS.SHOW_TOAST, '★ STARLIGHT WAX SEAL EQUIPPED! (J / CLICK) ★');
      this.sparkEmitter.explode(28, this.level.goalX, this.level.goalY);

      // Step 2: Open Black Santa's Warning Scroll on Santa's desk
      this.game.events.emit(EVENTS.OPEN_LETTER, {
        entry: RANSOM_LETTER,
        onComplete: () => {
          // Step 3: Dasher calls Milo to the sleigh
          this.playDialogue('day3_twist', () => {
            SaveSystem.completeChapter('day3');
            SaveSystem.addTime(this.elapsed);
            this.hearts = Math.min(PHYSICS.MAX_HEARTS, this.hearts + 1);
            this.registry.set(REGISTRY.HEARTS, this.hearts);
            this.game.events.emit(EVENTS.HUD_UPDATE);

            // Step 4: Animated Sleigh Takeoff into the night sky!
            const sleigh = this.takeoffSleigh;
            if (sleigh) {
              this.tweens.add({
                targets: this.player,
                x: sleigh.x - 10,
                y: sleigh.y - 16,
                alpha: 0,
                duration: 360,
                ease: 'Quad.easeIn',
                onComplete: () => {
                  AudioSystem.play('sleighBoost');
                  this.sparkEmitter.explode(32, sleigh.x, sleigh.y + 10);
                  this.tweens.add({
                    targets: sleigh,
                    x: sleigh.x + 520,
                    y: sleigh.y - 360,
                    angle: -14,
                    duration: 1050,
                    ease: 'Cubic.easeIn',
                    onComplete: () => {
                      this.cameras.main.fadeOut(400, 12, 20, 38);
                      this.time.delayedCall(410, () => {
                        this.scene.start('SleighScene', { chapterId: 'day2' });
                      });
                    }
                  });
                }
              });
            } else {
              this.cameras.main.fadeOut(400, 12, 20, 38);
              this.time.delayedCall(410, () => {
                this.scene.start('SleighScene', { chapterId: 'day2' });
              });
            }
          });
        }
      });
    });
  }

  private finishChapter(): void {
    if (this.chapterDone) return;
    this.chapterDone = true;
    this.setUiLocked(true);
    SaveSystem.completeChapter(this.chapterId);
    SaveSystem.addTime(this.elapsed);
    this.hearts = Math.min(PHYSICS.MAX_HEARTS, this.hearts + 1);
    this.registry.set(REGISTRY.HEARTS, this.hearts);
    this.game.events.emit(EVENTS.HUD_UPDATE);
    AudioSystem.play('victory');
    const nextIdx = this.meta.index + 1;
    const next = CHAPTERS[nextIdx];
    this.game.events.emit(EVENTS.SHOW_TOAST, `${this.meta.dateLabel} COMPLETE! +1 ♥`);
    this.cameras.main.fadeOut(420, 12, 20, 38);
    this.time.delayedCall(440, () => {
      if (next) {
        this.scene.start(next.sceneKey, { chapterId: next.id });
      } else {
        this.scene.stop('HudScene');
        this.scene.start('EndingScene');
      }
    });
  }

  private hurtPlayer(fromX: number, fellInPit: boolean): void {
    if (!fellInPit && !this.player.takeDamage(fromX)) return;
    this.hearts -= 1;
    this.cameras.main.shake(150, 0.008);
    this.registry.set(REGISTRY.HEARTS, Math.max(0, this.hearts));
    this.game.events.emit(EVENTS.HUD_UPDATE);

    if (this.hearts <= 0) {
      this.hearts = 0;
      this.registry.set(REGISTRY.HEARTS, 0);
      this.game.events.emit(EVENTS.HUD_UPDATE);
      AudioSystem.play('hurt');
      this.setUiLocked(true);
      this.game.events.emit(EVENTS.SHOW_GAME_OVER);
    } else if (fellInPit) {
      AudioSystem.play('hurt');
      this.player.setPosition(this.spawnX, this.spawnY);
      (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }
  }

  private showPopText(x: number, y: number, label: string, color: string): void {
    const t = this.add.text(x, y, label, {
      fontFamily: 'SuperPixel, monospace',
      fontSize: '14px',
      color,
      stroke: '#161b29',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(34);
    this.tweens.add({
      targets: t,
      y: y - 42,
      alpha: 0,
      duration: 750,
      ease: 'Quad.easeOut',
      onComplete: () => t.destroy()
    });
  }
}
