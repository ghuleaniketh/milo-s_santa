import Phaser from 'phaser';
import { EVENTS, GAME_HEIGHT, GAME_WIDTH, PALETTE, REGISTRY } from '../config/constants';
import { DIALOGUE_SCRIPTS } from '../content/dialogue';
import { AudioSystem } from '../systems/AudioSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { safePointGlow } from '../systems/LightingHelper';

export class BedScene extends Phaser.Scene {
  private zzzTexts: Phaser.GameObjects.Text[] = [];
  private miloBed!: Phaser.GameObjects.Image;
  private dasher!: Phaser.GameObjects.Image;
  private miloAwake?: Phaser.GameObjects.Image;

  constructor() {
    super('BedScene');
  }

  create(): void {
    this.cameras.main.fadeIn(480, 10, 18, 34);
    AudioSystem.setMood('title');

    this.registry.set(REGISTRY.CURRENT_DAY, 'prologue');
    this.registry.set(REGISTRY.IS_SOUTH, false);
    this.registry.set(REGISTRY.BOSS_HP, 0);
    this.registry.set(REGISTRY.BOSS_MAX_HP, 0);
    this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);
    this.registry.set(REGISTRY.OBJECTIVE, 'Christmas Eve — Milo’s Bedroom');

    // Cozy warm wooden bedroom interior
    const bg = this.add.graphics();
    bg.fillStyle(0x2d1e2b, 1);
    bg.fillRect(0, 0, GAME_WIDTH, 490);
    // Subtle wallpaper vertical stripes
    bg.fillStyle(0x3a2636, 0.7);
    for (let x = 0; x < GAME_WIDTH; x += 64) {
      bg.fillRect(x, 0, 20, 490);
    }
    // Wood baseboard & floorboards
    bg.fillStyle(0x52311f, 1);
    bg.fillRect(0, 490, GAME_WIDTH, GAME_HEIGHT - 490);
    bg.fillStyle(0x6e432a, 1);
    bg.fillRect(0, 490, GAME_WIDTH, 16);
    bg.fillStyle(0x3c2216, 1);
    for (let y = 532; y < GAME_HEIGHT; y += 38) {
      bg.fillRect(0, y, GAME_WIDTH, 4);
    }

    // Cozy woven circular rug on floor
    this.add.ellipse(640, 588, 620, 96, 0x8f2433, 0.92).setStrokeStyle(6, PALETTE.GOLD, 0.7);

    // Big frosty night window showing snowy pine sky + crescent moon!
    const winX = 820;
    const winY = 235;
    this.add.rectangle(winX, winY, 340, 250, 0x0e1d3b).setStrokeStyle(14, 0x5c3624);
    this.add.image(winX + 95, winY - 58, 'moon_crescent').setScale(0.62);
    this.add.image(winX - 88, winY + 58, 'pine_tree').setScale(0.55);
    this.add.image(winX + 86, winY + 62, 'pine_tree').setScale(0.45);
    this.add.particles(winX - 150, winY - 110, 'p_snow', {
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, 300, 1) },
      speedY: { min: 28, max: 60 },
      speedX: { min: -12, max: 12 },
      scale: { min: 0.35, max: 0.7 },
      lifespan: 3800,
      frequency: 180,
      advance: 2000
    });
    // Window crossbars
    this.add.rectangle(winX, winY, 10, 240, 0x5c3624);
    this.add.rectangle(winX, winY, 330, 10, 0x5c3624);

    // Decorated Christmas Tree on far right (quiet waiting night mood!)
    this.add.image(1090, 448, 'gift_tree').setScale(1.45);
    safePointGlow(this, 1090, 430, 0xffcf70, 95, 0.18);

    // Warm nightstand lantern beside Milo's bed
    this.add.rectangle(195, 456, 76, 86, 0x4f2e1d).setStrokeStyle(4, 0x14101c);
    this.add.image(195, 392, 'lantern').setScale(0.75);
    safePointGlow(this, 195, 368, 0xffcf70, 120, 0.32);

    // Framed picture & hanging crimson stocking on wall
    this.add.rectangle(460, 210, 120, 88, 0x1e385c).setStrokeStyle(8, 0x8f5630);
    this.add.image(460, 210, 'letter_glow').setScale(1.4);

    // Milo sleeping peacefully inside bed!
    this.miloBed = this.add.image(410, 468, 'milo_sleep').setScale(2.15);

    // Floating pixel Zzz above Milo
    this.zzzTexts = ['Z', 'z', 'z'].map((ch, i) => {
      const t = this.add.text(390 + i * 26, 370 - i * 26, ch, {
        fontFamily: 'monospace',
        fontSize: `${26 - i * 4}px`,
        fontStyle: 'bold',
        color: '#b8e6ff'
      }).setOrigin(0.5);
      this.tweens.add({
        targets: t,
        y: t.y - 22,
        alpha: { from: 0.35, to: 1 },
        duration: 950 + i * 220,
        yoyo: true,
        repeat: -1
      });
      return t;
    });

    // Dasher waiting just outside the window / ready to bound in!
    this.dasher = this.add.image(winX, 462, 'dasher').setScale(1.75).setFlipX(true).setAlpha(0);

    // Launch HudScene cleanly to show our crisp portrait dialogue box & objective pill!
    if (!this.scene.isActive('HudScene')) {
      this.scene.launch('HudScene');
    } else {
      this.scene.bringToTop('HudScene');
    }
    this.time.delayedCall(120, () => {
      if (this.scene.isActive('HudScene')) this.game.events.emit(EVENTS.HUD_UPDATE);
    });

    const startPrologue = () => {
      if (!this.scene.isActive('HudScene')) {
        this.time.delayedCall(60, startPrologue);
        return;
      }
      // Subtle pause letting players admire sleeping Milo before Dasher arrives!
      this.time.delayedCall(750, () => {
        AudioSystem.play('bellChime');
        this.dasher.setAlpha(1).setX(GAME_WIDTH + 60);
        this.tweens.add({
          targets: this.dasher,
          x: 740,
          y: 462,
          duration: 620,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.zzzTexts.forEach((z) => z.setVisible(false));
            // Hide sleeping Milo and show cozy empty bed quilt while Milo stands up!
            this.miloBed.setVisible(false);
            this.add.rectangle(410, 505, 190, 44, 0x52311f).setStrokeStyle(4, 0x14101c);
            this.add.rectangle(328, 476, 30, 88, 0x8f5630).setStrokeStyle(4, 0x14101c);
            this.add.rectangle(496, 488, 24, 64, 0x8f5630).setStrokeStyle(4, 0x14101c);
            this.add.rectangle(365, 482, 46, 26, 0xf4f9ff).setStrokeStyle(3, 0x14101c);
            this.add.rectangle(430, 492, 118, 36, 0xc83546).setStrokeStyle(4, 0x14101c);
            this.miloAwake = this.add.image(565, 462, 'milo_idle').setScale(1.95);
            this.tweens.add({ targets: this.miloAwake, y: 448, duration: 220, yoyo: true });

            this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
              lines: DIALOGUE_SCRIPTS.prologue_sleep,
              onComplete: () => {
                AudioSystem.play('victory');
                this.cameras.main.fadeOut(480, 10, 18, 34);
                this.time.delayedCall(500, () => {
                  this.scene.start('GameScene', { chapterId: 'day5' });
                });
              }
            });
          }
        });
      });
    };
    startPrologue();
  }
}
