import Phaser from 'phaser';
import { PHYSICS } from '../config/constants';
import { AudioSystem } from '../systems/AudioSystem';

export interface PlayerInputState {
  left: boolean;
  right: boolean;
  jumpDown: boolean;
  jumpJustPressed: boolean;
  throwJustPressed: boolean;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private runFrameTimer = 0;
  private runFrame = 0;
  private wasOnFloor = false;
  private airTimeMs = 0;
  private invulnTimer = 0;
  private isGliding = false;
  private facing = 1;
  private windPushX = 0;
  private conveyorX = 0;
  private sealCooldown = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'milo_idle');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(28, 52);
    // All 5 Milo frames share an identical 84x68 canvas with Milo's head locked at x=42, feet at y=66.
    body.setOffset(28, 14);
    body.setMaxVelocity(PHYSICS.PLAYER_SPEED * 1.45, PHYSICS.MAX_FALL_SPEED);
    this.setCollideWorldBounds(true);
    this.setDepth(20);
  }

  getFacing(): number {
    return this.facing;
  }

  isInvulnerable(): boolean {
    return this.invulnTimer > 0;
  }

  setExternalForces(windX: number, conveyorX: number): void {
    this.windPushX = windX;
    this.conveyorX = conveyorX;
  }

  canThrowSeal(): boolean {
    return this.sealCooldown <= 0;
  }

  markSealThrown(): void {
    this.sealCooldown = PHYSICS.SEAL_COOLDOWN_MS;
  }

  takeDamage(fromX: number): boolean {
    if (this.invulnTimer > 0) return false;
    this.invulnTimer = PHYSICS.INVULN_MS;
    const body = this.body as Phaser.Physics.Arcade.Body;
    const knockDir = this.x < fromX ? -1 : 1;
    body.setVelocity(knockDir * 240, -340);
    this.setTint(0xff6b7a).setTintMode(Phaser.TintModes.MULTIPLY);
    AudioSystem.play('hurt');
    return true;
  }

  bounce(power: number = PHYSICS.BOUNCE_VELOCITY): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(power);
    this.coyoteTimer = 0;
    AudioSystem.play('bounce');
  }

  updateMovement(deltaMs: number, input: PlayerInputState): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const onFloor = body.blocked.down;

    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - deltaMs);
      this.setAlpha(Math.floor(this.invulnTimer / 80) % 2 === 0 ? 0.45 : 1);
      if (this.invulnTimer === 0) {
        this.clearTint();
        this.setAlpha(1);
      }
    }

    if (this.sealCooldown > 0) {
      this.sealCooldown = Math.max(0, this.sealCooldown - deltaMs);
    }

    if (onFloor) {
      if (!this.wasOnFloor && this.airTimeMs > 110) {
        AudioSystem.play('land');
      }
      this.airTimeMs = 0;
      this.coyoteTimer = PHYSICS.COYOTE_TIME_MS;
      this.isGliding = false;
    } else {
      this.airTimeMs += deltaMs;
      this.coyoteTimer = Math.max(0, this.coyoteTimer - deltaMs);
    }
    this.wasOnFloor = onFloor;

    if (input.jumpJustPressed) {
      this.jumpBufferTimer = PHYSICS.JUMP_BUFFER_MS;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - deltaMs);
    }

    // Horizontal control
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0) {
      this.facing = moveDir;
      this.setFlipX(moveDir < 0);
    }
    const maxSpeed = PHYSICS.PLAYER_SPEED * (this.isGliding ? PHYSICS.GLIDE_HORIZONTAL_BONUS : 1);
    const targetVx = moveDir * maxSpeed + this.windPushX + (onFloor ? this.conveyorX : 0);
    const lerpRate = onFloor ? 0.28 : 0.16;
    const nextVx = Phaser.Math.Linear(body.velocity.x, targetVx, lerpRate);
    body.setVelocityX(Math.abs(nextVx) < 4 && moveDir === 0 && this.windPushX === 0 && this.conveyorX === 0 ? 0 : nextVx);

    // Jump with coyote time & jump buffer
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      body.setVelocityY(PHYSICS.JUMP_VELOCITY);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      AudioSystem.play('jump');
    }

    // Variable jump height cut when releasing jump early
    if (!input.jumpDown && body.velocity.y < -140) {
      body.setVelocityY(body.velocity.y * PHYSICS.JUMP_CUT_MULTIPLIER);
    }

    // Paper-Plane Glide when falling & holding Jump!
    const wasGliding = this.isGliding;
    if (!onFloor && input.jumpDown && body.velocity.y > 40) {
      this.isGliding = true;
      body.setVelocityY(Math.min(body.velocity.y, PHYSICS.GLIDE_FALL_SPEED));
      if (!wasGliding) {
        AudioSystem.play('glide');
      }
    } else if (!input.jumpDown || onFloor) {
      this.isGliding = false;
    }

    // Keep crisp 1:1 integer scale so Arcade Physics body height never shrinks on landing (prevents blocked.down flicker!).
    if (this.scaleX !== 1 || this.scaleY !== 1) {
      this.setScale(1, 1);
    }

    // Pose & texture selection (only swap when frame actually changes; shared 84x68 aligned frames!)
    let nextKey = 'milo_idle';
    if (this.isGliding) {
      nextKey = 'milo_glide';
    } else if (!onFloor) {
      nextKey = 'milo_jump';
    } else if (Math.abs(moveDir) > 0) {
      this.runFrameTimer += deltaMs;
      if (this.runFrameTimer >= 140) {
        this.runFrameTimer -= 140;
        this.runFrame = 1 - this.runFrame;
      }
      nextKey = this.runFrame === 0 ? 'milo_run1' : 'milo_run2';
    } else {
      this.runFrame = 0;
      this.runFrameTimer = 0;
    }

    if (this.texture.key !== nextKey) {
      this.setTexture(nextKey);
    }
  }

  getIsGliding(): boolean {
    return this.isGliding;
  }
}
