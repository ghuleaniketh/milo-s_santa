import Phaser from 'phaser';
import { EVENTS, GAME_HEIGHT, GAME_WIDTH, REGISTRY } from '../config/constants';
import { DIALOGUE_SCRIPTS } from '../content/dialogue';
import { AudioSystem } from '../systems/AudioSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { safePointGlow } from '../systems/LightingHelper';

export class TravelToMiloScene extends Phaser.Scene {
  private auroraG!: Phaser.GameObjects.Graphics;
  private elapsed = 0;

  constructor() {
    super('TravelToMiloScene');
  }

  init(): void {
    this.elapsed = 0;
  }

  create(): void {
    this.cameras.main.fadeIn(460, 10, 18, 34);
    AudioSystem.setMood('urgent_flight');

    this.registry.set(REGISTRY.CURRENT_DAY, 'travel_milo');
    this.registry.set(REGISTRY.IS_SOUTH, false);
    this.registry.set(REGISTRY.BOSS_HP, 0);
    this.registry.set(REGISTRY.BOSS_MAX_HP, 0);
    this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);
    this.registry.set(REGISTRY.OBJECTIVE, 'Racing South · North Pole → Milo’s House');

    // Starlit winter night sky
    const sky = this.add.graphics().setDepth(0);
    sky.fillLinearGradient(0, 0, 0, GAME_HEIGHT, [
      { color: 0x091326, offset: 0 },
      { color: 0x152b4f, offset: 0.6 },
      { color: 0x2d4e78, offset: 1 }
    ]);
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const rng = new Phaser.Math.RandomDataGenerator(['travel-milo']);
    for (let i = 0; i < 75; i++) {
      const star = this.add.circle(
        rng.between(0, GAME_WIDTH),
        rng.between(0, 380),
        rng.realInRange(1, 2.3),
        0xfff8e6,
        rng.realInRange(0.35, 0.9)
      ).setDepth(1);
      this.tweens.add({ targets: star, x: star.x - 18, duration: 3600, repeat: -1 });
    }

    safePointGlow(this, 1080, 118, 0xffeeb0, 110, 0.25).setDepth(1);
    this.add.image(1080, 118, 'moon_crescent').setScale(0.9).setDepth(2);
    this.auroraG = this.add.graphics().setDepth(2);

    // Scrolling snow hills & distant pines (showing journey from North Pole to Pinepost Village!)
    const hills = this.add.graphics().setDepth(3);
    hills.fillStyle(0x18304d, 0.9);
    hills.fillEllipse(240, 660, 740, 260);
    hills.fillEllipse(840, 670, 820, 250);
    hills.fillStyle(0xdfeeff, 1);
    hills.fillEllipse(340, 710, 860, 180);
    hills.fillEllipse(1040, 705, 840, 190);

    // Distant pine silhouettes scrolling left to convey speed
    for (let i = 0; i < 6; i++) {
      const tree = this.add.image(120 + i * 240, 560, 'pine_tree').setScale(0.68).setAlpha(0.75).setDepth(4);
      this.tweens.add({ targets: tree, x: tree.x - 220, duration: 4800, ease: 'Linear' });
    }

    // Milo's cozy cottage + signpost gliding in from the right!
    const village = this.add.container(GAME_WIDTH + 220, 540).setDepth(8);
    const vGlow = safePointGlow(this, 0, 10, 0xffbe5c, 130, 0.35);
    const cottage = this.add.image(0, 0, 'cottage').setScale(1.15);
    const vTree = this.add.image(-130, 6, 'pine_tree').setScale(0.92);
    const vSign = this.add.image(-205, 22, 'signpost_pinepost').setScale(0.95);
    const vLantern = this.add.image(118, 12, 'lantern').setScale(0.85);
    village.add([vGlow, vTree, vSign, cottage, vLantern]);
    this.tweens.add({
      targets: village,
      x: 1020,
      duration: 3600,
      ease: 'Sine.easeOut'
    });

    // Dasher (galloping mid-air with trailing scarf!) & ribbon-tied Tinsel flying across the snowy sky!
    const duo = this.add.container(140, 290).setDepth(14);
    const dasher = this.add.image(0, 0, 'dasher_flight').setScale(1.32);
    const tinsel = this.add.image(-28, -28, 'elf_tied').setScale(1.0);
    duo.add([tinsel, dasher]);

    // Golden trail behind Dasher & Tinsel
    const trail = this.add.particles(0, 0, 'p_spark', {
      speedX: { min: -190, max: -90 },
      speedY: { min: -25, max: 25 },
      scale: { start: 0.65, end: 0 },
      lifespan: 460,
      tint: [0xffcf70, 0x4be3c1, 0xffffff],
      frequency: 50
    }).setDepth(13);
    trail.startFollow(duo, -36, 12);

    this.add.particles(0, -10, 'p_snow', {
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, GAME_WIDTH, 1) },
      speedY: { min: 55, max: 120 },
      speedX: { min: -180, max: -90 },
      scale: { min: 0.25, max: 0.72 },
      alpha: { min: 0.35, max: 0.85 },
      lifespan: 6500,
      frequency: 55,
      advance: 3500
    }).setDepth(18);

    // Smooth flying path across the sky toward Milo's cottage
    this.tweens.add({
      targets: duo,
      x: 780,
      y: 350,
      duration: 3600,
      ease: 'Sine.easeInOut'
    });
    this.tweens.add({
      targets: [dasher, tinsel],
      y: '-=12',
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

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
      this.time.delayedCall(900, () => {
        this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
          lines: DIALOGUE_SCRIPTS.travel_to_milo,
          onComplete: () => {
            AudioSystem.play('bellChime');
            this.tweens.add({
              targets: duo,
              x: 1020,
              y: 500,
              scale: 0.65,
              alpha: 0,
              duration: 620,
              ease: 'Quad.easeIn',
              onComplete: () => {
                this.cameras.main.fadeOut(420, 10, 18, 34);
                this.time.delayedCall(440, () => {
                  this.scene.start('BedScene');
                });
              }
            });
          }
        });
      });
    };
    waitHud();
  }

  update(_time: number, delta: number): void {
    this.elapsed += delta * 0.001;
    this.auroraG.clear();
    this.auroraG.lineStyle(38, 0x4be3c1, 0.12);
    this.auroraG.beginPath();
    for (let x = -40; x <= GAME_WIDTH + 40; x += 64) {
      const y = 120 + Math.sin(x * 0.005 + this.elapsed * 0.9) * 24;
      if (x === -40) this.auroraG.moveTo(x, y);
      else this.auroraG.lineTo(x, y);
    }
    this.auroraG.strokePath();
  }
}
