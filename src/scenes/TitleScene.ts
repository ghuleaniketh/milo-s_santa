import Phaser from 'phaser';
import { CHAPTERS, ChapterMeta, GAME_HEIGHT, GAME_WIDTH, PALETTE, PHYSICS, REGISTRY } from '../config/constants';
import { LEVELS } from '../config/levels';
import { SaveSystem } from '../systems/SaveSystem';
import { AudioSystem } from '../systems/AudioSystem';
import { WISH_LETTERS, ALL_WISH_IDS } from '../content/letters';
import { safeAddGlow, safePointGlow } from '../systems/LightingHelper';

export class TitleScene extends Phaser.Scene {
  private auroraG!: Phaser.GameObjects.Graphics;
  private chapterDrawer?: Phaser.GameObjects.Container;
  private albumDrawer?: Phaser.GameObjects.Container;
  private elapsed = 0;

  constructor() {
    super('TitleScene');
  }

  create(): void {
    this.cameras.main.fadeIn(420, 12, 20, 38);
    AudioSystem.setMood('title');

    // Layered polar sky gradient (midnight north → icy dawn edge)
    const sky = this.add.graphics();
    sky.fillLinearGradient(0, 0, 0, GAME_HEIGHT, [
      { color: 0x0b162c, offset: 0 },
      { color: 0x163156, offset: 0.56 },
      { color: 0x2e587d, offset: 0.85 },
      { color: 0x5f85a6, offset: 1 }
    ]);
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Stars
    const starRng = new Phaser.Math.RandomDataGenerator(['postmark-stars']);
    for (let i = 0; i < 95; i++) {
      const sx = starRng.between(0, GAME_WIDTH);
      const sy = starRng.between(0, 420);
      const sr = starRng.realInRange(1, 2.5);
      const star = this.add.circle(sx, sy, sr, 0xfff8e6, starRng.realInRange(0.4, 0.95));
      this.tweens.add({
        targets: star,
        alpha: { from: star.alpha, to: 0.15 },
        duration: starRng.between(1200, 3200),
        yoyo: true,
        repeat: -1,
        delay: starRng.between(0, 1400)
      });
    }

    // Real transparent-cutout crescent moon with subtle soft halo
    safePointGlow(this, 1086, 108, 0xffeeb0, 120, 0.28);
    this.add.image(1086, 108, 'moon_crescent').setScale(0.95);

    // Dynamic aurora ribbon layer + layered snowy mountain range
    this.auroraG = this.add.graphics();
    this.add.image(GAME_WIDTH / 2, 482, 'bg_title');

    // Cozy foreground snow bank (cleanly curved across bottom)
    const mound = this.add.graphics();
    mound.fillStyle(0x234264, 1);
    mound.fillEllipse(640, 735, 1650, 290);
    mound.fillStyle(0xeef6ff, 1);
    mound.fillEllipse(640, 750, 1620, 250);

    // Balanced Left (Pinepost Village) & Right (South Pole) scenery — zero overlap!
    this.add.image(145, 556, 'cottage').setScale(1.05);
    this.add.image(285, 542, 'pine_tree').setScale(0.95);
    this.add.image(358, 578, 'signpost_pinepost').setScale(0.92);
    this.add.image(990, 546, 'pine_tree').setScale(1.0);
    this.add.image(1070, 560, 'lantern').setScale(0.84);
    this.add.image(1145, 544, 'south_crystal').setScale(0.88);
    safePointGlow(this, 1070, 534, 0xffcf70, 82, 0.36);
    safePointGlow(this, 145, 570, 0xffbe5c, 96, 0.3);

    // Heroes (Left) vs Black Santa (Right) cleanly framed in center!
    const dasher = this.add.image(460, 594, 'dasher').setScale(1.22);
    const milo = this.add.image(542, 594, 'milo_idle').setScale(1.2);
    const tinsel = this.add.image(608, 598, 'elf').setScale(1.05).setFlipX(true);
    safePointGlow(this, 785, 580, 0x9a5eff, 110, 0.25);
    const villain = this.add.image(785, 582, 'black_santa').setScale(1.12);
    this.tweens.add({ targets: dasher, y: 588, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: milo, y: 589, duration: 1050, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: tinsel, y: 593, duration: 840, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: villain, y: 576, duration: 980, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Gentle snow fall
    this.add.particles(0, -10, 'p_snow', {
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, GAME_WIDTH, 1) },
      speedY: { min: 45, max: 115 },
      speedX: { min: -24, max: 24 },
      scale: { min: 0.3, max: 0.9 },
      alpha: { min: 0.35, max: 0.85 },
      lifespan: 8000,
      frequency: 60,
      advance: 5000
    });

    // Title Postcard Crest
    const crest = this.add.container(GAME_WIDTH / 2, 185);
    const stampBorder = this.add.rectangle(0, 0, 740, 178, 0x0c182e, 0.72).setRounded(16).setStrokeStyle(3, PALETTE.GOLD, 0.85);
    const innerDash = this.add.rectangle(0, 0, 720, 158, 0x0c182e, 0).setRounded(12).setStrokeStyle(1.5, PALETTE.CRIMSON, 0.9);
    const badge = this.add.text(0, -64, '✦   SAVE SANTA FROM BLACK SANTA  ·  NORTH TO SOUTH POLE   ✦', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#ffcf70',
      letterSpacing: 1
    }).setOrigin(0.5);

    const titleText = this.add.text(0, -8, 'POSTMARK: SOUTH POLE', {
      fontFamily: 'SuperPixel, Georgia, serif',
      fontSize: '36px',
      color: '#f7ebd2',
      stroke: '#3a151c',
      strokeThickness: 6
    }).setOrigin(0.5);
    safeAddGlow(this, titleText, 0xffcf70, 2);

    const subText = this.add.text(0, 46, 'Black Santa attacked the North Pole! Meet Dasher & Tinsel, cross the poles, and save Santa!', {
      fontFamily: 'Georgia, serif',
      fontSize: '16px',
      color: '#d4e8f8'
    }).setOrigin(0.5);

    crest.add([stampBorder, innerDash, badge, titleText, subText]);

    // Primary Buttons (generous width & balanced spacing)
    const save = SaveSystem.getState();
    this.makeButton(GAME_WIDTH / 2, 336, 330, 62, 'PLAY STORY MODE', 0xc83546, 0xffcf70, () => {
      AudioSystem.unlock();
      AudioSystem.play('uiClick');
      this.enterMobileFullscreen();
      this.registry.set(REGISTRY.HEARTS, PHYSICS.MAX_HEARTS);
      this.cameras.main.fadeOut(300, 10, 18, 34);
      this.time.delayedCall(310, () => {
        this.scene.start('NorthPoleIntroScene');
      });
    });

    this.makeButton(GAME_WIDTH / 2 - 170, 414, 316, 48, 'POSTCARD CHAPTER SELECT', 0x1e3b5f, 0x99d9f2, () => {
      AudioSystem.unlock();
      AudioSystem.play('uiClick');
      this.toggleChapterDrawer();
    });

    this.makeButton(GAME_WIDTH / 2 + 170, 414, 316, 48, `WISH ALBUM  (${save.collectedLetters.length}/15)`, 0x2f5c4e, 0xffcf70, () => {
      AudioSystem.unlock();
      AudioSystem.play('uiClick');
      this.toggleAlbumDrawer();
    });

    // Crisp Christmas-trimmed controls banner at bottom (high contrast & legible!)
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 28, 1060, 38, 0x102238, 0.96).setRounded(12).setStrokeStyle(2, PALETTE.GOLD, 0.85);
    this.add.image(GAME_WIDTH / 2 - 506, GAME_HEIGHT - 28, 'ui_holly').setScale(0.85);
    this.add.image(GAME_WIDTH / 2 + 506, GAME_HEIGHT - 28, 'ui_holly').setScale(0.85);
    const isTouch =
      this.sys.game.device.input.touch ||
      (typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0));
    this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT - 28,
      isTouch
        ? 'D-PAD: MOVE / STEER   •   JUMP / GLIDE: HOLD JUMP   •   THROW WAX SEAL: SEAL'
        : 'MOVE: A / D or LEFT / RIGHT   •   JUMP / GLIDE: SPACE (Hold)   •   WAX SEAL: J / Z / CLICK   •   READ: E',
      { fontFamily: 'Georgia, serif', fontSize: '14px', fontStyle: 'bold', color: '#fff8e6' }
    ).setOrigin(0.5);

    // Christmas bell mute button top-right + Fullscreen & Touch Pad Size buttons!
    const order: Array<'S' | 'M' | 'L' | 'XL'> = ['S', 'M', 'L', 'XL'];
    const curPad = ((typeof localStorage !== 'undefined' ? localStorage.getItem('postmark_touch_size') : null) as 'S' | 'M' | 'L' | 'XL' | null) ?? 'L';
    let padIdx = Math.max(0, order.indexOf(curPad));
    if (isTouch) {
      const padBtn = this.add.text(GAME_WIDTH - 160, 38, `PAD: ${order[padIdx]}`, {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffcf70',
        backgroundColor: '#102238',
        padding: { x: 10, y: 8 }
      }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
      padBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        AudioSystem.play('uiClick');
        padIdx = (padIdx + 1) % order.length;
        try {
          localStorage.setItem('postmark_touch_size', order[padIdx]);
        } catch {
          // Ignore storage errors.
        }
        padBtn.setText(`PAD: ${order[padIdx]}`);
      });
    }

    const fsBtn = this.add.text(GAME_WIDTH - 84, 38, '⛶ FULL', {
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffcf70',
      backgroundColor: '#102238',
      padding: { x: 10, y: 8 }
    }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
    fsBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      AudioSystem.play('uiClick');
      if (document.fullscreenElement) {
        void document.exitFullscreen?.().catch(() => {});
      } else {
        this.enterMobileFullscreen(true);
      }
    });

    const muteBtn = this.add.image(GAME_WIDTH - 42, 38, AudioSystem.isMuted() ? 'ui_sound_off' : 'ui_sound_on')
      .setInteractive({ useHandCursor: true });
    muteBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => muteBtn.setScale(1.08));
    muteBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => muteBtn.setScale(1));
    muteBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      AudioSystem.unlock();
      const muted = AudioSystem.toggleMute();
      this.registry.set(REGISTRY.MUTED, muted);
      muteBtn.setTexture(muted ? 'ui_sound_off' : 'ui_sound_on');
    });

    // Version stamp top-left
    this.add.text(24, 22, 'PHASER 4.3 · ROUND 2 EDITION', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: 'rgba(247,235,210,0.68)'
    });
  }

  private makeButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    borderColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, w, h, fillColor, 0.96).setRounded(12).setStrokeStyle(2.5, borderColor);
    const inner = this.add.rectangle(0, 0, w - 10, h - 10, fillColor, 0).setRounded(9).setStrokeStyle(1, 0xffcf70, 0.55);
    const hollyL = this.add.image(-w / 2 + 16, -h / 2 + 12, 'ui_holly').setScale(0.8);
    const txt = this.add.text(0, 1, label, {
      fontFamily: label.includes('15') ? 'Georgia, serif' : 'SuperPixel, Georgia, serif',
      fontSize: h > 52 ? '17px' : '12px',
      fontStyle: label.includes('15') ? 'bold' : 'normal',
      color: '#f7ebd2'
    }).setOrigin(0.5);
    c.add([bg, inner, hollyL, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });

    c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => {
      this.tweens.add({ targets: c, scale: 1.05, duration: 110, ease: 'Quad.easeOut' });
      bg.setStrokeStyle(3.5, 0xffffff);
    });
    c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => {
      this.tweens.add({ targets: c, scale: 1, duration: 110, ease: 'Quad.easeOut' });
      bg.setStrokeStyle(2.5, borderColor);
    });
    c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, onClick);
    return c;
  }

  private enterMobileFullscreen(force = false): void {
    const isTouch =
      this.sys.game.device.input.touch ||
      (typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0));
    if (!force && !isTouch) return;
    try {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        void el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions).then(() => {
          const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
          orient?.lock?.('landscape').catch(() => {});
        }).catch(() => {});
      }
    } catch {
      // Ignore browsers that disallow programmatic fullscreen.
    }
  }

  private startChapter(ch: ChapterMeta): void {
    this.enterMobileFullscreen();
    this.registry.set(REGISTRY.HEARTS, PHYSICS.MAX_HEARTS);
    this.cameras.main.fadeOut(300, 10, 18, 34);
    this.time.delayedCall(310, () => {
      this.scene.start(ch.sceneKey, { chapterId: ch.id });
    });
  }

  private toggleChapterDrawer(): void {
    if (this.albumDrawer) {
      this.albumDrawer.destroy();
      this.albumDrawer = undefined;
    }
    if (this.chapterDrawer) {
      this.chapterDrawer.destroy();
      this.chapterDrawer = undefined;
      return;
    }

    const save = SaveSystem.getState();
    const drawer = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 12).setDepth(60);
    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x050b18, 0.82).setInteractive();
    const panel = this.add.rectangle(0, 0, 1120, 548, 0xf7ebd2, 1).setRounded(18).setStrokeStyle(4, PALETTE.CRIMSON);
    const header = this.add.text(0, -230, 'POSTCARD CHAPTER SELECT', {
      fontFamily: 'SuperPixel, Georgia, serif',
      fontSize: '18px',
      color: '#261d1d'
    }).setOrigin(0.5);
    const close = this.add.text(520, -230, '✕ CLOSE', {
      fontFamily: 'monospace',
      fontSize: '15px',
      color: '#c83546',
      fontStyle: 'bold'
    }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
    close.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      AudioSystem.play('uiClick');
      this.chapterDrawer?.destroy();
      this.chapterDrawer = undefined;
    });

    const drawerInner = this.add.rectangle(0, 0, 1100, 528, 0xf7ebd2, 0).setRounded(14).setStrokeStyle(2, PALETTE.GOLD, 0.85);
    const hLeft = this.add.image(-235, -230, 'ui_holly').setScale(1.05);
    const hRight = this.add.image(235, -230, 'ui_holly').setScale(1.05);
    drawer.add([backdrop, panel, drawerInner, header, hLeft, hRight, close]);

    CHAPTERS.forEach((ch, idx) => {
      const isTopRow = idx < 4;
      const col = isTopRow ? idx : idx - 4;
      const rowCount = isTopRow ? 4 : 3;
      const spacing = 264;
      const cardX = -((rowCount - 1) * spacing) / 2 + col * spacing;
      const cardY = isTopRow ? -98 : 96;
      const cardW = 248;
      const cardH = 166;
      const card = this.add.container(cardX, cardY);
      const cardBg = this.add.rectangle(0, 0, cardW, cardH, Phaser.Display.Color.HexStringToColor(ch.postcardColor).color)
        .setRounded(12)
        .setStrokeStyle(3, 0x8a6542);
      const mapLayer = this.buildCardMiniMap(ch, cardW, cardH);
      const cardScrim = this.add.rectangle(0, 4, cardW - 12, cardH - 12, 0x081122, 0.36).setRounded(9);
      const cardTrim = this.add.rectangle(0, 0, cardW - 10, cardH - 10, 0x000000, 0)
        .setRounded(9)
        .setStrokeStyle(1, PALETTE.GOLD, 0.45);
      const cardHolly = this.add.image(-cardW / 2 + 16, -cardH / 2 + 10, 'ui_holly').setScale(0.75);
      const stamp = this.add.rectangle(82, -56, 62, 30, 0xf7ebd2).setRounded(4).setStrokeStyle(1.5, PALETTE.CRIMSON);
      const stampTxt = this.add.text(82, -56, ch.stampCode, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#c83546',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      const dateTxt = this.add.text(-96, -56, ch.dateLabel, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#ffcf70',
        fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      const titleTxt = this.add.text(0, -10, ch.title, {
        fontFamily: 'SuperPixel, Georgia, serif',
        fontSize: '13px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 4,
        wordWrap: { width: 224 }
      }).setOrigin(0.5);
      const locTxt = this.add.text(0, 24, ch.location, {
        fontFamily: 'Georgia, serif',
        fontSize: '12px',
        color: '#d9eeff'
      }).setOrigin(0.5);

      const found = ch.letterIds.filter((id) => save.collectedLetters.includes(id)).length;
      const done = save.completedChapters.includes(ch.id);
      const statusBg = this.add.rectangle(0, 56, ch.letterIds.length === 0 ? 196 : 112, 26, 0x0b162a, 0.72)
        .setRounded(6)
        .setStrokeStyle(1, done ? 0x7dffb3 : PALETTE.GOLD, 0.55);
      const badgeStr = ch.letterIds.length === 0
        ? `${done ? '✓ ' : ''}0 ENEMIES · GAUNTLET`
        : `${done ? '✓ ' : ''}${found}/${ch.letterIds.length}`;
      const statusTxt = this.add.text(ch.letterIds.length === 0 ? 0 : 12, 56, badgeStr, {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: done ? '#7dffb3' : '#ffcf70'
      }).setOrigin(0.5);

      const items: Phaser.GameObjects.GameObject[] = [cardBg, ...mapLayer, cardScrim, cardTrim, stamp, stampTxt, dateTxt, titleTxt, locTxt, statusBg, statusTxt, cardHolly];
      if (ch.letterIds.length > 0) {
        const letterIcon = this.add.image(-24, 56, 'ui_letter').setScale(0.68);
        items.push(letterIcon);
      }

      card.add(items);
      card.setSize(cardW, cardH).setInteractive({ useHandCursor: true });
      card.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => {
        this.tweens.add({ targets: card, y: cardY - 6, scale: 1.03, duration: 110 });
        cardBg.setStrokeStyle(3.5, PALETTE.GOLD);
      });
      card.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => {
        this.tweens.add({ targets: card, y: cardY, scale: 1, duration: 110 });
        cardBg.setStrokeStyle(3, 0x8a6542);
      });
      card.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        AudioSystem.play('uiClick');
        this.startChapter(ch);
      });
      drawer.add(card);
    });

    const makeCutsceneBtn = (bx: number, label: string, fillHex: number, sceneKey: string) => {
      const btn = this.add.container(bx, 224);
      const bg = this.add.rectangle(0, 0, 246, 38, fillHex, 1).setRounded(9).setStrokeStyle(2, PALETTE.GOLD);
      const txt = this.add.text(0, 0, label, {
        fontFamily: 'Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f7ebd2'
      }).setOrigin(0.5);
      btn.add([bg, txt]);
      btn.setSize(246, 38).setInteractive({ useHandCursor: true });
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => btn.setScale(1.04));
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => btn.setScale(1));
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        AudioSystem.play('uiClick');
        this.scene.start(sceneKey);
      });
      return btn;
    };

    drawer.add([
      makeCutsceneBtn(-276, '★ OPENING (NORTH POLE)', 0x7a2548, 'NorthPoleIntroScene'),
      makeCutsceneBtn(0, '▶ PROLOGUE (BEDROOM)', 0x2b517a, 'BedScene'),
      makeCutsceneBtn(276, '★ ENDING (MORNING)', 0x1f7a5c, 'EndingScene')
    ]);

    this.chapterDrawer = drawer;
  }

  private buildCardMiniMap(ch: ChapterMeta, cardW: number, cardH: number): Phaser.GameObjects.GameObject[] {
    const out: Phaser.GameObjects.GameObject[] = [];
    const bgKey = ch.id === 'day3'
      ? 'bg_day3_workshop'
      : ch.id === 'day2'
        ? 'bg_day2_horizon'
        : (ch.id === 'castle1' || ch.id === 'castle2' || ch.id === 'day1')
          ? 'bg_day1_citadel'
          : 'bg_day4_aurora';
    const art = this.add.image(0, 14, bgKey)
      .setDisplaySize(cardW - 14, cardH - 42)
      .setAlpha(0.38);
    out.push(art);

    const g = this.add.graphics();
    if (ch.id === 'day2') {
      // Sleigh flight wave path + Equator mark
      g.lineStyle(2, 0xffcf70, 0.55);
      g.beginPath();
      for (let x = -100; x <= 100; x += 10) {
        const y = 8 + Math.sin(x * 0.06) * 16;
        if (x === -100) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
      g.lineStyle(2, 0xc83546, 0.65);
      g.lineBetween(0, -30, 0, 52);
    } else {
      const lvl = LEVELS[ch.id];
      const mapW = cardW - 26;
      const mapH = 82;
      const ox = -mapW / 2;
      const oy = -14;
      g.fillStyle(0xe8f4ff, 0.34);
      lvl.platforms.forEach((p) => {
        const rx = ox + (p.x / lvl.worldWidth) * mapW;
        const rw = Math.max(4, (p.w / lvl.worldWidth) * mapW);
        const ry = oy + (p.y / lvl.worldHeight) * mapH;
        const rh = Math.max(3, (p.h / lvl.worldHeight) * mapH);
        g.fillRect(rx, ry, rw, rh);
      });
      // Tiny gold dots for letters & crimson beacon for goal/boss
      g.fillStyle(0xffcf70, 0.72);
      lvl.letters.forEach((lt) => {
        g.fillCircle(ox + (lt.x / lvl.worldWidth) * mapW, oy + (lt.y / lvl.worldHeight) * mapH, 2.2);
      });
      g.fillStyle(0xc83546, 0.85);
      g.fillCircle(ox + (lvl.goalX / lvl.worldWidth) * mapW, oy + (lvl.goalY / lvl.worldHeight) * mapH, 3.6);
    }
    out.push(g);
    return out;
  }

  private toggleAlbumDrawer(): void {
    if (this.chapterDrawer) {
      this.chapterDrawer.destroy();
      this.chapterDrawer = undefined;
    }
    if (this.albumDrawer) {
      this.albumDrawer.destroy();
      this.albumDrawer = undefined;
      return;
    }

    const save = SaveSystem.getState();
    const drawer = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 6).setDepth(60);
    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x050b18, 0.84).setInteractive();
    const panel = this.add.rectangle(0, 0, 1140, 560, 0xf7ebd2, 1).setRounded(18).setStrokeStyle(4, PALETTE.BRASS);
    const header = this.add.text(0, -238, `WORLDWIDE WISH ALBUM  (${save.collectedLetters.length} / 15 Letters Found)`, {
      fontFamily: 'Georgia, serif',
      fontSize: '23px',
      fontStyle: 'bold',
      color: '#261d1d'
    }).setOrigin(0.5);
    const close = this.add.text(530, -238, '✕ CLOSE', {
      fontFamily: 'monospace',
      fontSize: '15px',
      color: '#c83546',
      fontStyle: 'bold'
    }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
    close.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      AudioSystem.play('uiClick');
      this.albumDrawer?.destroy();
      this.albumDrawer = undefined;
    });
    drawer.add([backdrop, panel, header, close]);

    ALL_WISH_IDS.forEach((id, idx) => {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const x = -432 + col * 216;
      const y = -124 + row * 144;
      const entry = WISH_LETTERS[id];
      const unlocked = save.collectedLetters.includes(id);

      const tile = this.add.container(x, y);
      const bg = this.add.rectangle(0, 0, 198, 128, unlocked ? 0xfff8e8 : 0xdfd2b8)
        .setRounded(10)
        .setStrokeStyle(2, unlocked ? PALETTE.CRIMSON : 0xa59378);
      const city = this.add.text(0, -34, unlocked ? entry.city : `LETTER #${idx + 1}`, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: unlocked ? '#c83546' : '#7b6c58',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      const title = this.add.text(0, 0, unlocked ? entry.tradition : 'Undelivered', {
        fontFamily: 'Georgia, serif',
        fontSize: '14px',
        color: unlocked ? '#261d1d' : '#7b6c58',
        align: 'center',
        wordWrap: { width: 176 }
      }).setOrigin(0.5);
      const sub = this.add.text(0, 34, unlocked ? `— ${entry.sender}` : 'Find in story mode', {
        fontFamily: 'Georgia, serif',
        fontSize: '12px',
        color: '#6b5a46'
      }).setOrigin(0.5);

      tile.add([bg, city, title, sub]);
      drawer.add(tile);
    });

    this.albumDrawer = drawer;
  }

  update(_time: number, delta: number): void {
    this.elapsed += delta * 0.001;
    this.auroraG.clear();
    const bands = [
      { color: 0x4be3c1, y: 120, amp: 28, speed: 0.9, alpha: 0.14 },
      { color: 0x5cc3ff, y: 165, amp: 34, speed: 0.7, alpha: 0.11 },
      { color: 0x8ef5a8, y: 95, amp: 20, speed: 1.15, alpha: 0.09 }
    ];
    bands.forEach((b) => {
      this.auroraG.lineStyle(44, b.color, b.alpha);
      this.auroraG.beginPath();
      for (let x = -40; x <= GAME_WIDTH + 40; x += 64) {
        const py = b.y + Math.sin(x * 0.004 + this.elapsed * b.speed) * b.amp + Math.cos(x * 0.009 - this.elapsed * 0.5) * 14;
        if (x === -40) this.auroraG.moveTo(x, py);
        else this.auroraG.lineTo(x, py);
      }
      this.auroraG.strokePath();
    });
  }
}
