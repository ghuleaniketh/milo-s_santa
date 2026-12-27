import Phaser from 'phaser';
import { generateAllTextures } from '../systems/TextureGen';
import { SaveSystem } from '../systems/SaveSystem';
import { REGISTRY } from '../config/constants';

const PIXEL_ASSET_KEYS = [
  // Hero & Cast
  'milo_idle',
  'milo_run1',
  'milo_run2',
  'milo_jump',
  'milo_glide',
  'dasher',
  'dasher_flight',
  'elf',
  'elf_tied',
  'elf_helper',
  'santa',
  'pip',
  'black_santa',
  'coal_stamp',
  'dark_lightning',
  'coal_aura',
  'workshop_banner',
  'workshop_window',
  'milo_sleep',
  'gift_tree',
  'gift_box',
  'stolen_sack',
  // Enemies & Projectiles
  'snow_sprite',
  'penguin_clerk',
  'wax_seal',
  'stamp_red',
  // Props, Pickups & Checkpoints
  'letter_glow',
  'bell_off',
  'bell_on',
  'gate_snow',
  'gate_ribbon',
  'lantern',
  'mailbox',
  'spring_pad',
  'desk_clue',
  // Day 2 Sleigh Flight
  'sleigh',
  'storm_cloud',
  'mail_ring',
  // Landmarks
  'cottage',
  'signpost_pinepost',
  'pine_tree',
  'south_crystal',
  'moon_crescent',
  'cloud_puff',
  // Tilesets (body + cap + combined aliases)
  'tile_snow',
  'tile_snow_body',
  'tile_snow_cap',
  'tile_wood',
  'tile_wood_body',
  'tile_wood_cap',
  'tile_workshop',
  'tile_workshop_body',
  'tile_workshop_cap',
  'tile_ice',
  'tile_ice_body',
  'tile_ice_cap',
  'tile_brass',
  'tile_brass_body',
  'tile_brass_cap',
  'tile_castle',
  'tile_castle_body',
  'tile_castle_cap',
  // FX particles
  'p_snow',
  'p_spark',
  // High-Impact Pixel Parallax & UI Upgrades
  'bg_day4_aurora',
  'bg_day3_workshop',
  'bg_day2_horizon',
  'bg_day1_citadel',
  'bg_title',
  'bg_ending',
  'ui_heart',
  'ui_heart_empty',
  'ui_letter',
  'ui_holly',
  'ui_compass_ornament',
  'ui_sound_on',
  'ui_sound_off'
] as const;

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#0f1b33');

    this.add
      .text(width / 2, height / 2 - 44, 'POSTMARK: SOUTH POLE', {
        fontFamily: 'SuperPixel, Georgia, serif',
        fontSize: '30px',
        color: '#f7ebd2'
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 - 2, 'Loading 8-bit Crimson Mailbag assets…', {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#ffcf70'
      })
      .setOrigin(0.5);

    this.add.rectangle(width / 2, height / 2 + 34, 340, 18, 0x182b4c).setStrokeStyle(2, 0xffcf70);
    const bar = this.add.rectangle(width / 2 - 166, height / 2 + 34, 332, 12, 0xc83546).setOrigin(0, 0.5);
    bar.scaleX = 0;

    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => {
      bar.scaleX = value;
    });

    // Portable relative path so GitHub Pages subpath & Vercel/Netlify root both work seamlessly.
    PIXEL_ASSET_KEYS.forEach((key) => {
      this.load.image(key, `./assets/${key}.png`);
    });
  }

  create(): void {
    this.registry.set(REGISTRY.COLLECTED_LETTERS, SaveSystem.getState().collectedLetters);
    this.registry.set(REGISTRY.MUTED, SaveSystem.isMuted());

    // Generates glow_soft + acts as zero-crash fallback for any missing PNG key.
    generateAllTextures(this);

    const go = () => {
      this.time.delayedCall(220, () => {
        this.scene.start('TitleScene');
      });
    };
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(go);
    } else {
      go();
    }
  }
}
