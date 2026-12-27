import Phaser from 'phaser';
import { EVENTS, GAME_HEIGHT, GAME_WIDTH, PHYSICS, REGISTRY } from '../config/constants';
import { DIALOGUE_SCRIPTS } from '../content/dialogue';
import { AudioSystem } from '../systems/AudioSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { safePointGlow } from '../systems/LightingHelper';

export class NorthPoleIntroScene extends Phaser.Scene {
  private santa!: Phaser.GameObjects.Image;
  private dasher!: Phaser.GameObjects.Image;
  private tinsel!: Phaser.GameObjects.Image;
  private helper!: Phaser.GameObjects.Image;
  private banner!: Phaser.GameObjects.Image;
  private blackSanta!: Phaser.GameObjects.Image;
  private coalAura!: Phaser.GameObjects.Image;
  private lightning!: Phaser.GameObjects.Image;
  private stolenSack!: Phaser.GameObjects.Image;
  private darkOverlay!: Phaser.GameObjects.Rectangle;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('NorthPoleIntroScene');
  }

  create(): void {
    this.cameras.main.fadeIn(480, 10, 18, 34);
    AudioSystem.setMood('north_calm');

    this.registry.set(REGISTRY.CURRENT_DAY, 'north_intro');
    this.registry.set(REGISTRY.HEARTS, PHYSICS.MAX_HEARTS);
    this.registry.set(REGISTRY.IS_SOUTH, false);
    this.registry.set(REGISTRY.BOSS_HP, 0);
    this.registry.set(REGISTRY.BOSS_MAX_HP, 0);
    this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);
    this.registry.set(REGISTRY.OBJECTIVE, 'North Pole Workshop — 5 Days Before Christmas');

    // Warm wooden North Pole Workshop interior
    const bg = this.add.graphics();
    bg.fillStyle(0x2b1822, 1);
    bg.fillRect(0, 0, GAME_WIDTH, 540);
    bg.fillStyle(0x3a202b, 0.72);
    for (let x = 0; x < GAME_WIDTH; x += 72) {
      bg.fillRect(x, 0, 22, 540);
    }
    // Workshop tiled floor
    this.add.tileSprite(GAME_WIDTH / 2, 630, GAME_WIDTH, 180, 'tile_workshop_body').setDepth(4);
    this.add.tileSprite(GAME_WIDTH / 2, 551, GAME_WIDTH, 24, 'tile_workshop_cap').setDepth(5);

    // Tall snowy workshop windows & festive banner
    this.add.image(280, 235, 'workshop_window').setScale(1.15).setDepth(2);
    this.add.image(1000, 235, 'workshop_window').setScale(1.15).setDepth(2);
    this.banner = this.add.image(GAME_WIDTH / 2, 155, 'workshop_banner').setScale(1.7).setDepth(3);

    // Tree, desk & warm lanterns
    this.add.image(125, 456, 'gift_tree').setScale(1.32).setDepth(6);
    safePointGlow(this, 125, 430, 0xffcf70, 120, 0.25).setDepth(3);

    this.add.image(505, 514, 'desk_clue').setScale(1.05).setDepth(6);
    this.add.image(505, 476, 'letter_glow').setScale(1.15).setDepth(7);

    this.add.image(385, 485, 'lantern').setDepth(6);
    safePointGlow(this, 385, 452, 0xffcf70, 110, 0.34).setDepth(3);
    this.add.image(895, 485, 'lantern').setDepth(6);
    safePointGlow(this, 895, 452, 0xffcf70, 110, 0.34).setDepth(3);

    // Cast: Santa, Tinsel (untied at first!), Helper Elf, and Dasher
    this.santa = this.add.image(615, 496, 'santa').setScale(1.45).setDepth(10);
    this.tinsel = this.add.image(435, 510, 'elf').setScale(1.2).setDepth(10);
    this.helper = this.add.image(225, 510, 'elf_helper').setScale(1.18).setDepth(9);
    this.dasher = this.add.image(345, 502, 'dasher').setScale(1.25).setDepth(10);

    // Villain & invasion FX (initially hidden)
    this.darkOverlay = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x160828, 0).setDepth(20);
    this.coalAura = this.add.image(980, 486, 'coal_aura').setScale(1.5).setAlpha(0).setDepth(9);
    this.blackSanta = this.add.image(GAME_WIDTH + 110, 486, 'black_santa').setScale(1.45).setAlpha(0).setDepth(12);
    this.lightning = this.add.image(980, 260, 'dark_lightning').setScale(1.6).setAlpha(0).setDepth(18);
    this.stolenSack = this.add.image(760, 508, 'stolen_sack').setScale(1.2).setAlpha(0).setDepth(8);

    // Ambient workshop snow outside + spark bursts
    this.add.particles(0, -10, 'p_snow', {
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, GAME_WIDTH, 1) },
      speedY: { min: 35, max: 80 },
      speedX: { min: -25, max: 25 },
      scale: { min: 0.25, max: 0.6 },
      alpha: { min: 0.2, max: 0.55 },
      lifespan: 7000,
      frequency: 110
    }).setDepth(1);

    this.sparks = this.add.particles(0, 0, 'p_spark', {
      emitting: false,
      speed: { min: 90, max: 290 },
      scale: { start: 1, end: 0 },
      lifespan: 520,
      tint: [0xbc82f2, 0xffcf70, 0xc83546, 0xffffff]
    }).setDepth(22);

    if (!this.scene.isActive('HudScene')) {
      this.scene.launch('HudScene');
    } else {
      this.scene.bringToTop('HudScene');
    }
    this.time.delayedCall(120, () => {
      if (this.scene.isActive('HudScene')) this.game.events.emit(EVENTS.HUD_UPDATE);
    });

    const waitHud = () => {
      if (!this.scene.isActive('HudScene')) {
        this.time.delayedCall(60, waitHud);
        return;
      }
      // Beat 1: Calm North Pole Workshop
      this.time.delayedCall(550, () => {
        this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
          lines: DIALOGUE_SCRIPTS.north_pole_calm,
          onComplete: () => this.triggerBlackSantaAttack()
        });
      });
    };
    waitHud();
  }

  private triggerBlackSantaAttack(): void {
    AudioSystem.setMood('invasion');
    AudioSystem.play('thunderCrack');
    this.cameras.main.shake(380, 0.01);

    // Purple lightning strike + workshop darkens
    this.tweens.add({ targets: this.darkOverlay, alpha: 0.28, duration: 300 });
    this.lightning.setAlpha(1);
    this.tweens.add({ targets: this.lightning, alpha: 0, duration: 520, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.banner, angle: -8, y: 162, duration: 280, ease: 'Back.easeOut' });

    // Black Santa sweeps in from the right!
    this.blackSanta.setAlpha(1);
    this.tweens.add({
      targets: this.blackSanta,
      x: 960,
      duration: 580,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.coalAura.setPosition(960, 486).setAlpha(0.85);
        this.tweens.add({ targets: this.coalAura, angle: 360, duration: 3200, repeat: -1 });
        this.sparks.explode(30, 960, 486);

        this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
          lines: DIALOGUE_SCRIPTS.north_pole_attack,
          onComplete: () => this.triggerBindAndEscape()
        });
      }
    });
  }

  private triggerBindAndEscape(): void {
    // Black Santa fires a dark coal bolt that ties Tinsel in ribbon & chains the gift sack!
    const bolt = this.add.image(910, 480, 'coal_stamp').setScale(1.3).setDepth(16);
    AudioSystem.play('magicBind');
    this.tweens.add({
      targets: bolt,
      x: this.tinsel.x,
      y: this.tinsel.y,
      duration: 360,
      onComplete: () => {
        bolt.destroy();
        this.sparks.explode(26, this.tinsel.x, this.tinsel.y);
        this.tinsel.setTexture('elf_tied');
        this.stolenSack.setAlpha(1);
        this.sparks.explode(20, this.stolenSack.x, this.stolenSack.y);
        this.cameras.main.shake(220, 0.008);

        // Santa steps bravely forward to shield Dasher & Tinsel!
        this.tweens.add({
          targets: this.santa,
          x: 740,
          duration: 320,
          onComplete: () => {
            AudioSystem.setMood('urgent_flight');
            this.registry.set(REGISTRY.OBJECTIVE, 'Santa sends Dasher & Tinsel to call Milo!');
            this.game.events.emit(EVENTS.HUD_UPDATE);

            this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
              lines: DIALOGUE_SCRIPTS.north_pole_escape,
              onComplete: () => {
                // Dasher & tied Tinsel leap out through the snowy window toward Milo!
                AudioSystem.play('sleighBoost');
                this.sparks.explode(24, this.dasher.x, this.dasher.y);
                this.tweens.add({
                  targets: [this.dasher, this.tinsel],
                  x: 220,
                  y: 230,
                  alpha: 0,
                  duration: 780,
                  ease: 'Cubic.easeIn',
                  onComplete: () => {
                    this.cameras.main.fadeOut(480, 10, 18, 34);
                    this.time.delayedCall(500, () => {
                      this.scene.start('TravelToMiloScene');
                    });
                  }
                });
              }
            });
          }
        });
      }
    });
  }
}
