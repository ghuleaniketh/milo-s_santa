import Phaser from 'phaser';
import { PHYSICS } from '../config/constants';

export class WaxSeal extends Phaser.Physics.Arcade.Sprite {
  private startX = 0;
  private startY = 0;
  private returning = false;
  private ageMs = 0;
  private owner: Phaser.Physics.Arcade.Sprite;

  constructor(scene: Phaser.Scene, owner: Phaser.Physics.Arcade.Sprite) {
    super(scene, -100, -100, 'wax_seal');
    this.owner = owner;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setCircle(11, 3, 3);
    this.setActive(false);
    this.setVisible(false);
    body.enable = false;
    this.setDepth(22);
  }

  fire(dirX: number, dirY = 0): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const vec = new Phaser.Math.Vector2(dirX, dirY);
    if (vec.lengthSq() < 0.0001) {
      vec.set(1, 0);
    } else {
      vec.normalize();
    }
    this.startX = this.owner.x + vec.x * 18;
    this.startY = this.owner.y - 4 + vec.y * 10;
    this.setPosition(this.startX, this.startY);
    this.returning = false;
    this.ageMs = 0;
    this.setActive(true);
    this.setVisible(true);
    body.enable = true;
    body.setVelocity(vec.x * PHYSICS.SEAL_SPEED, vec.y * PHYSICS.SEAL_SPEED);
  }

  bounceBack(): void {
    this.returning = true;
  }

  deactivate(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    this.setActive(false);
    this.setVisible(false);
    body.enable = false;
    body.setVelocity(0, 0);
  }

  updateSeal(deltaMs: number): void {
    if (!this.active) return;
    this.angle += deltaMs * 0.72;
    this.ageMs += deltaMs;

    const body = this.body as Phaser.Physics.Arcade.Body;
    const distFromStart = Phaser.Math.Distance.Between(this.startX, this.startY, this.x, this.y);
    if (!this.returning && (distFromStart >= PHYSICS.SEAL_MAX_DISTANCE || this.ageMs > 460)) {
      this.returning = true;
    }

    if (this.returning) {
      const dx = this.owner.x - this.x;
      const dy = this.owner.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d < 28 || this.ageMs > 1250) {
        this.deactivate();
        return;
      }
      body.setVelocity((dx / d) * PHYSICS.SEAL_SPEED * 1.18, (dy / d) * PHYSICS.SEAL_SPEED * 1.18);
    }
  }
}
