import Phaser from 'phaser';
import { EVENTS, GAME_HEIGHT, GAME_WIDTH, PALETTE, REGISTRY } from '../config/constants';
import { DIALOGUE_SCRIPTS } from '../content/dialogue';
import { GIFT_TAG_LETTER } from '../content/letters';
import { SaveSystem } from '../systems/SaveSystem';
import { AudioSystem } from '../systems/AudioSystem';
import { safePointGlow } from '../systems/LightingHelper';

export class EndingScene extends Phaser.Scene {
  private giftPanel?: Phaser.GameObjects.Container;

  constructor() {
    super('EndingScene');
  }

  create(): void {
    this.cameras.main.fadeIn(680, 255, 244, 214);
    AudioSystem.setMood('ending');

    // Clear any leftover Boss HP bar / objective from previous chapter
    this.registry.set(REGISTRY.CURRENT_DAY, 'ending');
    this.registry.set(REGISTRY.BOSS_HP, 0);
    this.registry.set(REGISTRY.BOSS_MAX_HP, 0);
    this.registry.set(REGISTRY.IS_SOUTH, false);
    this.registry.set(REGISTRY.OBJECTIVE, 'Christmas Morning — Milo’s Bedroom');
    this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);

    // Warm golden CHRISTMAS MORNING bedroom!
    const bg = this.add.graphics();
    bg.fillStyle(0x4b2f35, 1);
    bg.fillRect(0, 0, GAME_WIDTH, 490);
    bg.fillStyle(0x5e3b40, 0.72);
    for (let x = 0; x < GAME_WIDTH; x += 64) {
      bg.fillRect(x, 0, 20, 490);
    }
    bg.fillStyle(0x70452b, 1);
    bg.fillRect(0, 490, GAME_WIDTH, GAME_HEIGHT - 490);
    bg.fillStyle(0x945c38, 1);
    bg.fillRect(0, 490, GAME_WIDTH, 16);

    // Bright morning sunlit window!
    const winX = 820;
    const winY = 235;
    this.add.rectangle(winX, winY, 340, 250, 0x8ed6f2).setStrokeStyle(14, 0x5c3624);
    this.add.circle(winX + 90, winY - 56, 36, 0xfff3c4, 0.96);
    this.add.image(winX - 88, winY + 58, 'pine_tree').setScale(0.55);
    this.add.image(winX + 86, winY + 62, 'pine_tree').setScale(0.45);
    this.add.particles(winX - 150, winY - 110, 'p_snow', {
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, 300, 1) },
      speedY: { min: 22, max: 48 },
      scale: { min: 0.35, max: 0.65 },
      lifespan: 3800,
      frequency: 190
    });
    this.add.rectangle(winX, winY, 10, 240, 0x5c3624);
    this.add.rectangle(winX, winY, 330, 10, 0x5c3624);

    // Golden sunbeam across the bedroom floor!
    const beam = this.add.triangle(780, 440, 0, -140, 380, -140, 520, 200, 0xfff3c4, 0.14);
    beam.setOrigin(0.5);

    // Cozy rug
    this.add.ellipse(640, 588, 620, 96, 0xc83546, 0.92).setStrokeStyle(6, PALETTE.GOLD, 0.85);

    // Glowing Christmas Tree WITH Milo's crimson-and-gold gift underneath!
    const tree = this.add.image(1065, 442, 'gift_tree').setScale(1.62);
    safePointGlow(this, 1065, 420, 0xffcf70, 165, 0.36);
    this.tweens.add({ targets: tree, scale: 1.65, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Nightstand + empty bed
    this.add.rectangle(195, 456, 76, 86, 0x4f2e1d).setStrokeStyle(4, 0x14101c);
    this.add.image(195, 392, 'lantern').setScale(0.75);
    const bed = this.add.image(400, 468, 'milo_sleep').setScale(2.1);

    // Milo stands up beside the empty bed on Christmas morning!
    const milo = this.add.image(565, 462, 'milo_idle').setScale(1.95).setAlpha(0);

    // Festive confetti sparkles
    this.add.particles(0, -10, 'p_spark', {
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, GAME_WIDTH, 1) },
      speedY: { min: 45, max: 110 },
      scale: { min: 0.35, max: 0.85 },
      tint: [0xffcf70, 0xc83546, 0x4be3c1, 0xffffff],
      lifespan: 6000,
      frequency: 110
    });

    if (!this.scene.isActive('HudScene')) {
      this.scene.launch('HudScene');
    } else {
      this.scene.bringToTop('HudScene');
    }
    this.time.delayedCall(120, () => {
      if (this.scene.isActive('HudScene')) this.game.events.emit(EVENTS.HUD_UPDATE);
    });

    const startEnding = () => {
      if (!this.scene.isActive('HudScene')) {
        this.time.delayedCall(60, startEnding);
        return;
      }
      // Beat 1: Quick golden North Pole farewell shimmer from Santa, Dasher & Tinsel!
      const farewell = this.add.container(0, 0).setDepth(75);
      const fwBg = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x102242, 0.96);
      const fwTree = this.add.image(GAME_WIDTH / 2, 360, 'gift_tree').setScale(1.65);
      const fwSanta = this.add.image(GAME_WIDTH / 2 - 140, 412, 'santa').setScale(1.45);
      const fwDasher = this.add.image(GAME_WIDTH / 2 + 120, 418, 'dasher').setScale(1.3);
      const fwElf = this.add.image(GAME_WIDTH / 2 + 215, 424, 'elf').setScale(1.2);
      farewell.add([fwBg, fwTree, fwSanta, fwDasher, fwElf]);

      this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
        lines: DIALOGUE_SCRIPTS.ending_farewell,
        onComplete: () => {
          this.tweens.add({
            targets: farewell,
            alpha: 0,
            duration: 520,
            onComplete: () => {
              farewell.destroy();
              bed.setVisible(false);
              this.add.rectangle(400, 505, 190, 44, 0x52311f).setStrokeStyle(4, 0x14101c);
              this.add.rectangle(318, 476, 30, 88, 0x8f5630).setStrokeStyle(4, 0x14101c);
              this.add.rectangle(486, 488, 24, 64, 0x8f5630).setStrokeStyle(4, 0x14101c);
              this.add.rectangle(355, 482, 46, 26, 0xf4f9ff).setStrokeStyle(3, 0x14101c);
              this.add.rectangle(420, 492, 118, 36, 0xc83546).setStrokeStyle(4, 0x14101c);
              milo.setAlpha(1);
              this.tweens.add({ targets: milo, y: 446, duration: 240, yoyo: true, ease: 'Back.easeOut' });
              this.game.events.emit(EVENTS.SHOW_DIALOGUE, {
                lines: DIALOGUE_SCRIPTS.ending_wakeup,
                onComplete: () => {
                  // Milo runs happily over to the Christmas tree gift!
                  milo.setTexture('milo_run1');
                  this.tweens.add({
                    targets: milo,
                    x: 910,
                    duration: 950,
                    ease: 'Sine.easeInOut',
                    onComplete: () => {
                      milo.setTexture('milo_idle');
                      AudioSystem.play('letterCollect');
                      this.game.events.emit(EVENTS.OPEN_LETTER, {
                        entry: GIFT_TAG_LETTER,
                        stampOverride: 'APPROVED!',
                        onComplete: () => {
                          this.showSummaryCard();
                        }
                      });
                    }
                  });
                }
              });
            }
          });
        }
      });
    };
    startEnding();
  }

  private showSummaryCard(): void {
    if (this.giftPanel) return;
    // Close HUD overlay cleanly so the sunlit Christmas morning room shines unobstructed!
    if (this.scene.isActive('HudScene')) {
      this.scene.stop('HudScene');
    }
    const save = SaveSystem.getState();
    const mins = Math.floor(save.totalTimeSec / 60);
    const secs = Math.floor(save.totalTimeSec % 60);

    const c = this.add.container(GAME_WIDTH / 2, 260).setDepth(60);
    const card = this.add.rectangle(0, 0, 680, 236, 0xf7ebd2, 1).setRounded(18).setStrokeStyle(4, PALETTE.CRIMSON);
    const head = this.add.text(0, -76, 'MERRY CHRISTMAS — IT WAS… OR WASN’T A DREAM!', {
      fontFamily: 'Georgia, serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#c83546'
    }).setOrigin(0.5);
    const body = this.add.text(
      0,
      -26,
      'Santa & all the gifts are safe, the morning snow glows bright,\nand Milo’s gift carries a tiny golden postmark from the North Pole.',
      { fontFamily: 'Georgia, serif', fontSize: '17px', color: '#261d1d', align: 'center', lineSpacing: 5 }
    ).setOrigin(0.5);
    const stats = this.add.text(
      0,
      32,
      `STOLEN WISH LETTERS RECOVERED: ${save.collectedLetters.length} / 15    ·    TIME: ${mins}m ${secs}s`,
      { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#1f7a5c' }
    ).setOrigin(0.5);

    const titleBtn = this.add.text(-130, 82, 'TITLE & WISH ALBUM', {
      fontFamily: 'monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#f7ebd2',
      backgroundColor: '#223044',
      padding: { x: 18, y: 9 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    titleBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      AudioSystem.play('uiClick');
      this.scene.stop('HudScene');
      this.scene.start('TitleScene');
    });

    const replayBtn = this.add.text(130, 82, 'REPLAY STORY MODE', {
      fontFamily: 'monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#f7ebd2',
      backgroundColor: '#c83546',
      padding: { x: 18, y: 9 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    replayBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      AudioSystem.play('uiClick');
      this.scene.stop('HudScene');
      this.scene.start('NorthPoleIntroScene');
    });

    c.add([card, head, body, stats, titleBtn, replayBtn]);
    c.setScale(0.88);
    this.tweens.add({ targets: c, scale: 1, duration: 240, ease: 'Back.easeOut' });
    this.giftPanel = c;
  }
}
