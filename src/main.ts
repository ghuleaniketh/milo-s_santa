import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PHYSICS } from './config/constants';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { BedScene } from './scenes/BedScene';
import { NorthPoleIntroScene } from './scenes/NorthPoleIntroScene';
import { TravelToMiloScene } from './scenes/TravelToMiloScene';
import { GameScene } from './scenes/GameScene';
import { SleighScene } from './scenes/SleighScene';
import { HudScene } from './scenes/HudScene';
import { EndingScene } from './scenes/EndingScene';
import { trackSessionStart } from './systems/Analytics';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#0f1b33',
  title: 'Postmark: South Pole',
  version: '1.0.0',
  banner: false,
  disableContextMenu: true,
  scale: {
    mode: Phaser.Scale.NONE,
    width: GAME_WIDTH,
    height: GAME_HEIGHT
  },
  render: {
    pixelArt: true,
    sdfShapes: true,
    maxLights: 14
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: PHYSICS.GRAVITY_Y },
      debug: false
    }
  },
  input: {
    activePointers: 4
  },
  scene: [BootScene, TitleScene, NorthPoleIntroScene, TravelToMiloScene, BedScene, GameScene, SleighScene, HudScene, EndingScene]
};

const game = new Phaser.Game(config);
trackSessionStart();

const onResize = () => game.scale.refresh();
window.addEventListener('resize', onResize);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('resize', onResize);
    game.destroy(true);
  });
}
