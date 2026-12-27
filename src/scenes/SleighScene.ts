import Phaser from 'phaser';
import { CHAPTERS, EVENTS, GAME_HEIGHT, GAME_WIDTH, PHYSICS, REGISTRY } from '../config/constants';
import { AudioSystem } from '../systems/AudioSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { DIALOGUE_SCRIPTS } from '../content/dialogue';
import { WISH_LETTERS } from '../content/letters';
import type { TouchInputState } from './HudScene';

interface SkyItem {
  sprite: Phaser.Physics.Arcade.Sprite;
  kind: 'cloud' | 'ring' | 'letter';
  letterId?: string;
  collected?: boolean;
}

export class SleighScene extends Phaser.Scene {
  private sleigh!: Phaser.Physics.Arcade.Sprite;
  private skyBg!: Phaser.GameObjects.Graphics;
  private horizonLayer!: Phaser.GameObjects.TileSprite;
  private sunOrb!: Phaser.GameObjects.Arc;
  private equatorLine?: Phaser.GameObjects.Container;
  private progressBar!: Phaser.GameObjects.Rectangle;
  private sealSprites: Phaser.Physics.Arcade.Sprite[] = [];
  private items: SkyItem[] = [];
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: { W: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; J: Phaser.Input.Keyboard.Key; Z: Phaser.Input.Keyboard.Key };
  private touch: TouchInputState = { left: false, right: false, up: false, down: false, jump: false, action: false };

  private progress = 0;
  private readonly flightDurationSec = 60;
  private spawnTimer = 850;
  private letterIdx = 0;
  private hearts: number = PHYSICS.MAX_HEARTS;
  private invulnMs = 0;
  private boostCooldown = 0;
  private sealCooldown = 0;
  private equatorCrossed = false;
  private uiLocked = false;
  private pausedByMenu = false;
  private finished = false;
  private ringsPassed = 0;
  private elapsed = 0;

  // End-of-level Storm Sentinel Sky Boss!
  private skyBossActive = false;
  private skyBossDefeated = false;
  private skyBossHp = 8;
  private readonly skyBossMaxHp = 8;
  private skyBossSprite?: Phaser.Physics.Arcade.Sprite;
  private skyBossFireTimer = 1100;
  private skyBossMovePhase = 0;
  private skyBossOrbs: Phaser.Physics.Arcade.Sprite[] = [];

  constructor() {
    super('SleighScene');
  }

  init(): void {
    this.progress = 0;
    this.spawnTimer = 900;
    this.letterIdx = 0;
    const carried = this.registry.get(REGISTRY.HEARTS) as number | undefined;
    this.hearts = carried && carried > 0 ? Math.min(PHYSICS.MAX_HEARTS, carried) : PHYSICS.MAX_HEARTS;
    this.invulnMs = 0;
    this.boostCooldown = 0;
    this.sealCooldown = 0;
    this.equatorCrossed = false;
    this.uiLocked = false;
    this.pausedByMenu = false;
    this.finished = false;
    this.ringsPassed = 0;
    this.elapsed = 0;
    this.items = [];
    this.sealSprites = [];
    this.skyBossActive = false;
    this.skyBossDefeated = false;
    this.skyBossHp = this.skyBossMaxHp;
    this.skyBossSprite = undefined;
    this.skyBossFireTimer = 1100;
    this.skyBossMovePhase = 0;
    this.skyBossOrbs = [];
  }

  create(): void {
    this.cameras.main.fadeIn(420, 10, 18, 34);
    AudioSystem.setMood('flight');

    const meta = CHAPTERS.find((c) => c.id === 'day2')!;
    this.registry.set(REGISTRY.CURRENT_DAY, 'day2');
    this.registry.set(REGISTRY.HEARTS, this.hearts);
    this.registry.set(REGISTRY.MAX_HEARTS, PHYSICS.MAX_HEARTS);
    this.registry.set(REGISTRY.IS_SOUTH, false);
    this.registry.set(REGISTRY.BOSS_HP, 0);
    this.registry.set(REGISTRY.BOSS_MAX_HP, 0);
    this.registry.set(REGISTRY.OBJECTIVE, 'Fly south to the Equator & through Airmail Rings!');
    this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);

    if (!this.scene.isActive('HudScene')) {
      this.scene.launch('HudScene');
    } else {
      this.scene.bringToTop('HudScene');
    }
    this.game.events.emit(EVENTS.HUD_UPDATE);
    this.time.delayedCall(260, () => {
      if (!this.scene.isActive('HudScene')) return;
      this.game.events.emit(EVENTS.HUD_UPDATE);
    });

    this.skyBg = this.add.graphics().setDepth(0);
    this.horizonLayer = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT - 105, GAME_WIDTH, 240, 'bg_day2_horizon').setDepth(2);
    this.sunOrb = this.add.circle(GAME_WIDTH + 80, 190, 56, 0xfff3c4, 0.94).setDepth(1);

    // Stars fading out as we approach Antarctic Midnight Sun
    for (let i = 0; i < 65; i++) {
      const s = this.add.circle(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(0, GAME_HEIGHT - 120),
        Phaser.Math.FloatBetween(1, 2.3),
        0xffffff,
        0.8
      ).setDepth(1);
      this.tweens.add({ targets: s, x: -20, duration: Phaser.Math.Between(3500, 7500), repeat: -1 });
    }

    // Reserve Sleigh + Dasher
    this.sleigh = this.physics.add.sprite(220, GAME_HEIGHT / 2, 'sleigh').setDepth(15);
    const body = this.sleigh.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(98, 44);
    body.setOffset(16, 12);
    this.sleigh.setCollideWorldBounds(true);

    // Spark trail behind sleigh runners
    const trail = this.add.particles(0, 0, 'p_spark', {
      speedX: { min: -220, max: -120 },
      speedY: { min: -30, max: 30 },
      scale: { start: 0.55, end: 0 },
      lifespan: 420,
      tint: [0xffcf70, 0xffffff, 0x4be3c1],
      frequency: 45
    }).setDepth(14);
    trail.startFollow(this.sleigh, -48, 18);

    this.sparkEmitter = this.add.particles(0, 0, 'p_spark', {
      emitting: false,
      speed: { min: 100, max: 280 },
      scale: { start: 0.9, end: 0 },
      lifespan: 500,
      tint: [0xffcf70, 0xffffff, 0xff8e72]
    }).setDepth(24);

    // Flight progress track bottom-center
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 34, 520, 14, 0x0c182e, 0.78).setRounded(7).setDepth(25);
    this.progressBar = this.add.rectangle(GAME_WIDTH / 2 - 256, GAME_HEIGHT - 34, 512, 8, 0xffcf70).setOrigin(0, 0.5).setRounded(4).setDepth(26);
    this.add.text(GAME_WIDTH / 2 - 270, GAME_HEIGHT - 34, 'N', { fontFamily: 'monospace', fontSize: '13px', color: '#99d9f2', fontStyle: 'bold' }).setOrigin(1, 0.5).setDepth(26);
    this.add.text(GAME_WIDTH / 2 + 270, GAME_HEIGHT - 34, 'S', { fontFamily: 'monospace', fontSize: '13px', color: '#ff8e72', fontStyle: 'bold' }).setOrigin(0, 0.5).setDepth(26);
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 56, meta.title.toUpperCase(), { fontFamily: 'monospace', fontSize: '12px', color: '#f7ebd2' }).setOrigin(0.5).setDepth(26);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('W,S,J,Z') as typeof this.keys;
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (!this.uiLocked && p.y > 100) this.fireSeal();
    });

    const onTouch = (st: TouchInputState) => {
      this.touch = st;
    };
    const onRestart = () => {
      this.registry.set(REGISTRY.HEARTS, PHYSICS.MAX_HEARTS);
      this.scene.restart();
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

    this.drawSky(0);
    this.setUiLocked(true);
    const waitHud = () => {
      if (!this.scene.isActive('HudScene')) {
        this.time.delayedCall(60, waitHud);
        return;
      }
      this.time.delayedCall(120, () => {
        this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
          lines: DIALOGUE_SCRIPTS.day2_intro,
          onComplete: () => {
            this.setUiLocked(false);
          }
        });
      });
    };
    waitHud();
  }

  private syncFreezeState(): void {
    const frozen = this.uiLocked || this.pausedByMenu || this.finished;
    const sBody = this.sleigh?.body as Phaser.Physics.Arcade.Body | undefined;
    if (frozen) {
      if (sBody) sBody.setVelocity(0, 0);
      this.physics?.world?.pause();
      this.input?.keyboard?.resetKeys();
      this.touch = { left: false, right: false, up: false, down: false, jump: false, action: false };
    } else {
      if (sBody) sBody.setVelocity(0, 0);
      this.input?.keyboard?.resetKeys();
      this.physics?.world?.resume();
    }
  }

  private setUiLocked(locked: boolean): void {
    this.uiLocked = locked;
    this.syncFreezeState();
  }

  private drawSky(t: number): void {
    const blend = (a: number, b: number, p: number) => {
      const ca = Phaser.Display.Color.IntegerToColor(a);
      const cb = Phaser.Display.Color.IntegerToColor(b);
      return Phaser.Display.Color.GetColor(
        Math.round(Phaser.Math.Linear(ca.red, cb.red, p)),
        Math.round(Phaser.Math.Linear(ca.green, cb.green, p)),
        Math.round(Phaser.Math.Linear(ca.blue, cb.blue, p))
      );
    };
    const top = blend(0x0c1b36, 0x4ba3d9, t);
    const mid = blend(0x1f3a66, 0x8ed6f2, t);
    const bot = blend(0x3a5c85, 0xffd2b5, t);
    this.skyBg.clear();
    this.skyBg.fillLinearGradient(0, 0, 0, GAME_HEIGHT, [
      { color: top, offset: 0 },
      { color: mid, offset: 0.58 },
      { color: bot, offset: 1 }
    ]);
    this.skyBg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.sunOrb.x = Phaser.Math.Linear(GAME_WIDTH + 90, 960, Math.max(0, (t - 0.35) / 0.65));
  }

  private fireSeal(): void {
    if (this.sealCooldown > 0) return;
    this.sealCooldown = 280;
    const seal = this.physics.add.sprite(this.sleigh.x + 56, this.sleigh.y, 'wax_seal').setDepth(16);
    const sb = seal.body as Phaser.Physics.Arcade.Body;
    sb.setAllowGravity(false);
    sb.setVelocity(680, 0);
    this.sealSprites.push(seal);
    AudioSystem.play('sealThrow');
  }

  update(_time: number, delta: number): void {
    this.drawSky(this.progress);
    this.horizonLayer.tilePositionX += delta * 0.08;
    this.progressBar.scaleX = Phaser.Math.Clamp(this.progress, 0.01, 1);

    if (this.uiLocked || this.pausedByMenu || this.finished) return;
    this.elapsed += delta * 0.001;
    this.progress = Math.min(1, this.progress + (delta * 0.001) / this.flightDurationSec);

    if (this.invulnMs > 0) {
      this.invulnMs = Math.max(0, this.invulnMs - delta);
      this.sleigh.setAlpha(Math.floor(this.invulnMs / 80) % 2 === 0 ? 0.45 : 1);
      if (this.invulnMs === 0) this.sleigh.setAlpha(1);
    }
    this.boostCooldown = Math.max(0, this.boostCooldown - delta);
    this.sealCooldown = Math.max(0, this.sealCooldown - delta);

    // Steering (W/UP to climb, S/DOWN to descend — both wired!)
    const up = this.cursors.up.isDown || this.keys.W.isDown || this.touch.up;
    const down = this.cursors.down.isDown || this.keys.S.isDown || this.touch.down;
    const body = this.sleigh.body as Phaser.Physics.Arcade.Body;
    const vy = (down ? 1 : 0) - (up ? 1 : 0);
    body.setVelocityY(Phaser.Math.Linear(body.velocity.y, vy * 380, 0.22));
    // Keep sleigh comfortably below the top HUD and above the bottom progress bar!
    const minY = 132;
    const maxY = GAME_HEIGHT - 104;
    if (this.sleigh.y < minY) {
      this.sleigh.y = minY;
      if (body.velocity.y < 0) body.setVelocityY(0);
    } else if (this.sleigh.y > maxY) {
      this.sleigh.y = maxY;
      if (body.velocity.y > 0) body.setVelocityY(0);
    }
    this.sleigh.setAngle(Phaser.Math.Clamp(body.velocity.y * 0.045, -16, 16));

    if ((Phaser.Input.Keyboard.JustDown(this.cursors.space) || this.touch.jump) && this.boostCooldown <= 0) {
      this.boostCooldown = 1400;
      this.progress = Math.min(0.99, this.progress + 0.03);
      AudioSystem.play('sleighBoost');
      this.sparkEmitter.explode(16, this.sleigh.x - 36, this.sleigh.y + 12);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.J) || Phaser.Input.Keyboard.JustDown(this.keys.Z) || this.touch.action) {
      this.fireSeal();
    }

    // EQUATOR 180° COMPASS FLIP MOMENT!
    if (!this.equatorCrossed && this.progress >= 0.5) {
      this.equatorCrossed = true;
      AudioSystem.play('compassFlip');
      AudioSystem.setMood('south');
      this.registry.set(REGISTRY.IS_SOUTH, true);
      this.registry.set(REGISTRY.OBJECTIVE, 'South Hemisphere! Reach the Antarctic Citadel!');
      this.game.events.emit(EVENTS.HUD_UPDATE);
    this.time.delayedCall(260, () => {
      if (!this.scene.isActive('HudScene')) return;
      this.game.events.emit(EVENTS.HUD_UPDATE);
    });

      const banner = this.add.container(GAME_WIDTH + 80, GAME_HEIGHT / 2).setDepth(22);
      const beam = this.add.rectangle(0, 0, 12, GAME_HEIGHT, 0xffcf70, 0.72);
      const tag = this.add.text(0, -190, 'LATITUDE 0° · EQUATOR\nCOMPASS FLIPPING SOUTH!', {
        fontFamily: 'Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffcf70',
        align: 'center',
        backgroundColor: 'rgba(12,24,46,0.86)',
        padding: { x: 16, y: 8 }
      }).setOrigin(0.5);
      banner.add([beam, tag]);
      this.equatorLine = banner;
      this.tweens.add({ targets: banner, x: -160, duration: 2400, onComplete: () => banner.destroy() });

      this.time.delayedCall(350, () => {
        this.setUiLocked(true);
        this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
          lines: DIALOGUE_SCRIPTS.day2_equator,
          onComplete: () => {
            this.setUiLocked(false);
          }
        });
      });
      return;
    }

    // Spawn clouds, airmail rings & 3 worldwide wish letters (tighter & faster after Equator!)
    this.spawnTimer -= delta;
    if (this.spawnTimer <= 0 && this.progress < 0.96 && !this.skyBossActive) {
      const hardMode = this.progress > 0.5;
      this.spawnTimer = hardMode ? Phaser.Math.Between(620, 920) : Phaser.Math.Between(880, 1220);
      const y = Phaser.Math.Between(140, GAME_HEIGHT - 135);
      const roll = Math.random();
      const targetLetters = ['L10', 'L11', 'L12'];
      if (this.letterIdx < targetLetters.length && this.progress > 0.16 + this.letterIdx * 0.25) {
        const lid = targetLetters[this.letterIdx++];
        const s = this.physics.add.sprite(GAME_WIDTH + 70, y, 'letter_glow').setDepth(13).setScale(1.18);
        (s.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setVelocityX(-310);
        this.items.push({ sprite: s, kind: 'letter', letterId: lid });
      } else if (roll < 0.36) {
        const s = this.physics.add.sprite(GAME_WIDTH + 70, y, 'mail_ring').setDepth(12);
        (s.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setVelocityX(hardMode ? -390 : -340);
        this.items.push({ sprite: s, kind: 'ring' });
      } else {
        const speedX = hardMode ? -445 : -370;
        const s = this.physics.add.sprite(GAME_WIDTH + 70, y, 'storm_cloud').setDepth(13);
        (s.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setVelocityX(speedX);
        this.items.push({ sprite: s, kind: 'cloud' });
        if (hardMode && Math.random() < 0.28) {
          const y2 = y > GAME_HEIGHT / 2 ? y - 145 : y + 145;
          const s2 = this.physics.add.sprite(GAME_WIDTH + 140, Phaser.Math.Clamp(y2, 145, GAME_HEIGHT - 135), 'storm_cloud').setDepth(13);
          (s2.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setVelocityX(speedX);
          this.items.push({ sprite: s2, kind: 'cloud' });
        }
      }
    }

    // Update seals vs clouds
    for (let i = this.sealSprites.length - 1; i >= 0; i--) {
      const sl = this.sealSprites[i];
      sl.angle += delta * 0.8;
      if (sl.x > GAME_WIDTH + 60) {
        sl.destroy();
        this.sealSprites.splice(i, 1);
      }
    }

    // Update spawned sky items
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (!it.sprite.active || it.sprite.x < -100) {
        it.sprite.destroy();
        this.items.splice(i, 1);
        continue;
      }

      if (it.kind === 'cloud') {
        // Check wax seal disperse
        let cleared = false;
        for (let j = this.sealSprites.length - 1; j >= 0; j--) {
          if (Phaser.Math.Distance.Between(this.sealSprites[j].x, this.sealSprites[j].y, it.sprite.x, it.sprite.y) < 52) {
            this.sealSprites[j].destroy();
            this.sealSprites.splice(j, 1);
            this.sparkEmitter.explode(14, it.sprite.x, it.sprite.y);
            AudioSystem.play('stampThud');
            cleared = true;
            break;
          }
        }
        if (cleared) {
          it.sprite.destroy();
          this.items.splice(i, 1);
          continue;
        }
        if (this.invulnMs <= 0 && Phaser.Math.Distance.Between(this.sleigh.x, this.sleigh.y, it.sprite.x, it.sprite.y) < 54) {
          this.invulnMs = 1300;
          this.hearts = Math.max(0, this.hearts - 1);
          this.cameras.main.shake(150, 0.008);
          AudioSystem.play('hurt');
          this.registry.set(REGISTRY.HEARTS, this.hearts);
          this.game.events.emit(EVENTS.HUD_UPDATE);
          it.sprite.destroy();
          this.items.splice(i, 1);
          if (this.hearts <= 0) {
            this.setUiLocked(true);
            this.game.events.emit(EVENTS.SHOW_GAME_OVER);
            return;
          }
        }
      } else if (it.kind === 'ring' && !it.collected) {
        if (Phaser.Math.Distance.Between(this.sleigh.x, this.sleigh.y, it.sprite.x, it.sprite.y) < 62) {
          it.collected = true;
          this.ringsPassed += 1;
          this.progress = Math.min(0.99, this.progress + 0.025);
          AudioSystem.play('ringPass');
          this.sparkEmitter.explode(18, it.sprite.x, it.sprite.y);
          this.game.events.emit(EVENTS.SHOW_TOAST, `AIRMAIL RING! (${this.ringsPassed})`);
          it.sprite.setTint(0x4be3c1).setTintMode(Phaser.TintModes.MULTIPLY);
        }
      } else if (it.kind === 'letter' && !it.collected && it.letterId) {
        if (Phaser.Math.Distance.Between(this.sleigh.x, this.sleigh.y, it.sprite.x, it.sprite.y) < 60) {
          it.collected = true;
          const entry = WISH_LETTERS[it.letterId];
          SaveSystem.collectLetter(it.letterId);
          this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);
          this.game.events.emit(EVENTS.HUD_UPDATE);
    this.time.delayedCall(260, () => {
      if (!this.scene.isActive('HudScene')) return;
      this.game.events.emit(EVENTS.HUD_UPDATE);
    });
          AudioSystem.play('letterCollect');
          this.sparkEmitter.explode(20, it.sprite.x, it.sprite.y);
          it.sprite.destroy();
          this.items.splice(i, 1);
          if (entry) {
            this.setUiLocked(true);
            this.game.events.emit(EVENTS.OPEN_LETTER, {
              entry,
              onComplete: () => {
                this.setUiLocked(false);
              }
            });
          }
        }
      }
    }

    // Trigger End-of-Level Storm Sentinel Boss at progress >= 1!
    if (this.progress >= 1 && !this.skyBossActive && !this.finished) {
      this.startSkyBoss();
      return;
    }

    if (this.skyBossActive && !this.skyBossDefeated) {
      this.updateSkyBoss(delta);
    }
  }

  private startSkyBoss(): void {
    this.skyBossActive = true;
    this.skyBossHp = this.skyBossMaxHp;
    this.registry.set(REGISTRY.BOSS_HP, this.skyBossHp);
    this.registry.set(REGISTRY.BOSS_MAX_HP, this.skyBossMaxHp);
    this.registry.set(REGISTRY.OBJECTIVE, 'Defeat the Storm Sentinel with Wax Seals (J / Click)!');
    this.game.events.emit(EVENTS.HUD_UPDATE);

    this.skyBossSprite = this.physics.add.sprite(GAME_WIDTH + 120, GAME_HEIGHT / 2, 'storm_cloud')
      .setScale(2.5)
      .setTint(0x9a5eff)
      .setTintMode(Phaser.TintModes.MULTIPLY)
      .setDepth(16);
    (this.skyBossSprite.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);

    this.setUiLocked(true);
    this.tweens.add({
      targets: this.skyBossSprite,
      x: 1040,
      duration: 700,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
          lines: DIALOGUE_SCRIPTS.day2_sky_boss_intro,
          onComplete: () => {
            this.setUiLocked(false);
          }
        });
      }
    });
  }

  private updateSkyBoss(delta: number): void {
    const boss = this.skyBossSprite;
    if (!boss || !boss.active) return;

    this.skyBossMovePhase += delta * 0.0024;
    boss.y = 355 + Math.sin(this.skyBossMovePhase) * 185;

    this.skyBossFireTimer -= delta;
    if (this.skyBossFireTimer <= 0) {
      this.skyBossFireTimer = this.skyBossHp <= 4 ? 1050 : 1450;
      const offsets = this.skyBossHp <= 4 ? [-65, 65] : [0];
      offsets.forEach((dy) => {
        const orb = this.physics.add.sprite(boss.x - 54, boss.y + dy, 'coal_stamp').setDepth(16);
        const ob = orb.body as Phaser.Physics.Arcade.Body;
        ob.setAllowGravity(false);
        ob.setVelocity(-410, dy * 0.45);
        this.skyBossOrbs.push(orb);
      });
      AudioSystem.play('stampThud');
    }

    // Player Wax Seals hitting Storm Sentinel!
    for (let j = this.sealSprites.length - 1; j >= 0; j--) {
      const sl = this.sealSprites[j];
      if (Phaser.Math.Distance.Between(sl.x, sl.y, boss.x, boss.y) < 84) {
        sl.destroy();
        this.sealSprites.splice(j, 1);
        this.skyBossHp = Math.max(0, this.skyBossHp - 1);
        this.registry.set(REGISTRY.BOSS_HP, this.skyBossHp);
        this.game.events.emit(EVENTS.HUD_UPDATE);
        AudioSystem.play('stampThud');
        this.sparkEmitter.explode(18, boss.x, boss.y);
        boss.setTint(0xffcf70).setTintMode(Phaser.TintModes.MULTIPLY);
        this.time.delayedCall(120, () => {
          if (boss.active) boss.setTint(0x9a5eff).setTintMode(Phaser.TintModes.MULTIPLY);
        });
        if (this.skyBossHp <= 0) {
          this.defeatSkyBoss();
          return;
        }
      }
    }

    // Incoming dark lightning orbs vs seals or sleigh
    for (let i = this.skyBossOrbs.length - 1; i >= 0; i--) {
      const orb = this.skyBossOrbs[i];
      if (!orb.active || orb.x < -80) {
        orb.destroy();
        this.skyBossOrbs.splice(i, 1);
        continue;
      }
      let shotDown = false;
      for (let j = this.sealSprites.length - 1; j >= 0; j--) {
        if (Phaser.Math.Distance.Between(this.sealSprites[j].x, this.sealSprites[j].y, orb.x, orb.y) < 42) {
          this.sealSprites[j].destroy();
          this.sealSprites.splice(j, 1);
          this.sparkEmitter.explode(12, orb.x, orb.y);
          orb.destroy();
          this.skyBossOrbs.splice(i, 1);
          shotDown = true;
          break;
        }
      }
      if (shotDown) continue;
      if (this.invulnMs <= 0 && Phaser.Math.Distance.Between(this.sleigh.x, this.sleigh.y, orb.x, orb.y) < 48) {
        this.invulnMs = 1200;
        this.hearts = Math.max(0, this.hearts - 1);
        this.cameras.main.shake(150, 0.008);
        AudioSystem.play('hurt');
        this.registry.set(REGISTRY.HEARTS, this.hearts);
        this.game.events.emit(EVENTS.HUD_UPDATE);
        orb.destroy();
        this.skyBossOrbs.splice(i, 1);
        if (this.hearts <= 0) {
          this.setUiLocked(true);
          this.game.events.emit(EVENTS.SHOW_GAME_OVER);
          return;
        }
      }
    }
  }

  private defeatSkyBoss(): void {
    if (this.skyBossDefeated) return;
    this.skyBossDefeated = true;
    this.finished = true;
    this.setUiLocked(true);
    this.skyBossOrbs.forEach((o) => o.destroy());
    this.skyBossOrbs = [];
    this.registry.set(REGISTRY.BOSS_HP, 0);
    this.registry.set(REGISTRY.BOSS_MAX_HP, 0);
    this.game.events.emit(EVENTS.HUD_UPDATE);

    if (this.skyBossSprite) {
      this.sparkEmitter.explode(42, this.skyBossSprite.x, this.skyBossSprite.y);
      this.cameras.main.shake(280, 0.009);
      this.tweens.add({ targets: this.skyBossSprite, alpha: 0, scale: 0.2, duration: 520, ease: 'Back.easeIn' });
    }
    AudioSystem.play('victory');
    this.hearts = Math.min(PHYSICS.MAX_HEARTS, this.hearts + 1);
    this.registry.set(REGISTRY.HEARTS, this.hearts);
    this.game.events.emit(EVENTS.HUD_UPDATE);
    this.game.events.emit(EVENTS.SHOW_TOAST, 'SKYWAY CLEARED! +1 ♥');
    SaveSystem.completeChapter('day2');
    SaveSystem.addTime(this.elapsed);

    this.time.delayedCall(580, () => {
      this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
        lines: DIALOGUE_SCRIPTS.day2_south_pole_arrival,
        onComplete: () => {
          this.cameras.main.fadeOut(480, 220, 242, 255);
          this.time.delayedCall(500, () => {
            this.scene.start('GameScene', { chapterId: 'castle1' });
          });
        }
      });
    });
  }
}
