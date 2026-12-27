import Phaser from 'phaser';
import { CHAPTERS, ChapterId, EVENTS, GAME_HEIGHT, GAME_WIDTH, PALETTE, PHYSICS, REGISTRY } from '../config/constants';
import { AudioSystem } from '../systems/AudioSystem';
import { DialogueLine } from '../content/dialogue';
import { LetterEntry } from '../content/letters';

export interface TouchInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  action: boolean;
}

export class HudScene extends Phaser.Scene {
  private heartIcons: Phaser.GameObjects.Image[] = [];
  private dayBadge!: Phaser.GameObjects.Text;
  private letterText!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private compassNeedle!: Phaser.GameObjects.Container;
  private compassLabel!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Image;
  private bossBarGroup!: Phaser.GameObjects.Container;
  private bossBarFill!: Phaser.GameObjects.Rectangle;
  private bossTitleText!: Phaser.GameObjects.Text;
  private toastText!: Phaser.GameObjects.Text;
  private toastTween?: Phaser.Tweens.Tween;

  private dialogueBox?: Phaser.GameObjects.Container;
  private dialogueQueue: DialogueLine[] = [];
  private dialogueIdx = 0;
  private dialogueDone?: () => void;

  private letterCard?: Phaser.GameObjects.Container;
  private letterFlipped = false;
  private activeLetter?: LetterEntry;
  private letterDone?: () => void;

  private pauseOverlay?: Phaser.GameObjects.Container;
  private touchGroup?: Phaser.GameObjects.Container;
  private touchSizeKey: 'S' | 'M' | 'L' | 'XL' = 'L';
  private currentIsSouth = false;
  private touchState: TouchInputState = { left: false, right: false, up: false, down: false, jump: false, action: false };

  constructor() {
    super('HudScene');
  }

  init(): void {
    this.heartIcons = [];
    this.currentIsSouth = false;
    this.dialogueQueue = [];
    this.dialogueIdx = 0;
    this.dialogueDone = undefined;
    this.dialogueBox = undefined;
    this.letterCard = undefined;
    this.activeLetter = undefined;
    this.letterDone = undefined;
    this.pauseOverlay = undefined;
    this.touchGroup = undefined;
    const savedSize = typeof localStorage !== 'undefined' ? localStorage.getItem('postmark_touch_size') : null;
    this.touchSizeKey = (savedSize === 'S' || savedSize === 'M' || savedSize === 'L' || savedSize === 'XL') ? savedSize : 'L';
    this.toastTween = undefined;
    this.touchState = { left: false, right: false, up: false, down: false, jump: false, action: false };
  }

  create(): void {
    // Top-left Christmas HUD card: Pixel Hearts + Day Postmark + Gift-Tag Letters
    this.add.rectangle(18, 14, 386, 70, 0x102238, 0.9).setOrigin(0, 0).setRounded(12).setStrokeStyle(2.5, PALETTE.GOLD, 0.9);
    this.add.rectangle(22, 18, 378, 62, 0x102238, 0).setOrigin(0, 0).setRounded(9).setStrokeStyle(1.5, PALETTE.CRIMSON, 0.75);
    this.add.image(22, 16, 'ui_holly').setDepth(5);

    for (let i = 0; i < 4; i++) {
      const h = this.add.image(48 + i * 34, 35, 'ui_heart').setScale(0.95);
      this.heartIcons.push(h);
    }

    this.dayBadge = this.add.text(36, 59, 'DEC 20 · N-05', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#ffcf70',
      fontStyle: 'bold'
    });

    // Festive crimson-and-gold Wish Letter pill
    this.add.rectangle(332, 39, 114, 32, 0xc83546, 0.95).setRounded(8).setStrokeStyle(2, PALETTE.GOLD, 0.9);
    this.add.image(296, 39, 'ui_letter').setScale(0.9);
    this.letterText = this.add.text(344, 39, '0/15', {
      fontFamily: 'monospace',
      fontSize: '15px',
      color: '#f7ebd2',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Objective pill center-top with Christmas trim
    this.add.rectangle(GAME_WIDTH / 2, 42, 510, 42, 0x102238, 0.88).setRounded(20).setStrokeStyle(2, PALETTE.GOLD, 0.55);
    this.add.image(GAME_WIDTH / 2 - 236, 42, 'ui_holly').setScale(0.85);
    this.objectiveText = this.add.text(GAME_WIDTH / 2 + 8, 42, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#f7ebd2',
      align: 'center'
    }).setOrigin(0.5);

    // Top-right: Christmas Ornament Compass + Bell Sound Icon + Holly Menu Button
    const compX = GAME_WIDTH - 224;
    const compY = 48;
    this.add.image(compX, compY - 5, 'ui_compass_ornament');
    this.compassNeedle = this.add.container(compX, compY);
    const northTri = this.add.triangle(0, -10, 0, -12, -5, 2, 5, 2, 0xc83546);
    const southTri = this.add.triangle(0, 10, 0, 12, -5, -2, 5, -2, 0x8ed6f2);
    const pin = this.add.circle(0, 0, 3, PALETTE.GOLD);
    this.compassNeedle.add([northTri, southTri, pin]);
    this.compassLabel = this.add.text(compX, compY + 37, 'N', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#ffcf70',
      fontStyle: 'bold',
      stroke: '#0c182e',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.muteBtn = this.add
      .image(GAME_WIDTH - 148, 48, AudioSystem.isMuted() ? 'ui_sound_off' : 'ui_sound_on')
      .setInteractive({ useHandCursor: true });
    this.muteBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => this.muteBtn.setScale(1.08));
    this.muteBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => this.muteBtn.setScale(1));
    this.muteBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      AudioSystem.unlock();
      const muted = AudioSystem.toggleMute();
      this.registry.set(REGISTRY.MUTED, muted);
      this.muteBtn.setTexture(muted ? 'ui_sound_off' : 'ui_sound_on');
    });

    const pauseBtn = this.add.container(GAME_WIDTH - 68, 48);
    const pauseBg = this.add.rectangle(0, 0, 96, 40, 0xc83546, 0.96).setRounded(10).setStrokeStyle(2.5, PALETTE.GOLD);
    const pauseTxt = this.add.text(2, 1, 'MENU', {
      fontFamily: 'SuperPixel, monospace',
      fontSize: '12px',
      color: '#f7ebd2'
    }).setOrigin(0.5);
    const pauseHolly = this.add.image(-38, -14, 'ui_holly').setScale(0.75);
    pauseBtn.add([pauseBg, pauseTxt, pauseHolly]);
    pauseBtn.setSize(96, 40).setInteractive({ useHandCursor: true });
    pauseBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => pauseBtn.setScale(1.06));
    pauseBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => pauseBtn.setScale(1));
    pauseBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      AudioSystem.play('uiClick');
      this.togglePauseMenu();
    });

    // Boss HP bar (hidden until boss starts)
    this.bossBarGroup = this.add.container(GAME_WIDTH / 2, 108).setVisible(false);
    const bossBg = this.add.rectangle(0, 0, 480, 26, 0x162238, 0.9).setRounded(10).setStrokeStyle(2.5, PALETTE.GOLD);
    this.bossBarFill = this.add.rectangle(-234, 0, 468, 16, 0xc83546).setOrigin(0, 0.5).setRounded(6);
    this.bossTitleText = this.add.text(0, -24, 'BLACK SANTA — DARK CHRISTMAS MAGIC', {
      fontFamily: 'SuperPixel, Georgia, serif',
      fontSize: '12px',
      color: '#ffcf70',
      stroke: '#14101c',
      strokeThickness: 4
    }).setOrigin(0.5);
    this.bossBarGroup.add([bossBg, this.bossBarFill, this.bossTitleText]);

    // Toast banner
    this.toastText = this.add.text(GAME_WIDTH / 2, 150, '', {
      fontFamily: 'SuperPixel, Georgia, serif',
      fontSize: '14px',
      color: '#f7ebd2',
      backgroundColor: 'rgba(200,53,70,0.92)',
      padding: { x: 18, y: 9 }
    }).setOrigin(0.5).setAlpha(0).setDepth(45);

    // Mobile touch controls (detected via Phaser touch, coarse pointer, or maxTouchPoints)
    const isTouch =
      this.sys.game.device.input.touch ||
      (typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0));
    if (isTouch) {
      this.createTouchControls();
    }

    // Bind registry & custom game events with proper SHUTDOWN cleanup
    const onHudSync = () => this.refreshFromRegistry();
    const onToast = (msg: string) => this.showToast(msg);
    const onDialogue = (payload: { lines: DialogueLine[]; onComplete?: () => void }) => {
      this.showDialogue(payload.lines, payload.onComplete);
    };
    const onLetter = (payload: { entry: LetterEntry; stampOverride?: string; onComplete?: () => void }) => {
      this.showLetter(payload.entry, payload.stampOverride, payload.onComplete);
    };
    const onGameOver = () => this.showGameOverMenu();

    this.game.events.on(EVENTS.HUD_UPDATE, onHudSync);
    this.game.events.on(EVENTS.SHOW_TOAST, onToast);
    this.game.events.on(EVENTS.SHOW_DIALOGUE, onDialogue);
    this.game.events.on(EVENTS.OPEN_LETTER, onLetter);
    this.game.events.on(EVENTS.SHOW_GAME_OVER, onGameOver);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Escape' && !this.dialogueBox && !this.letterCard) {
        this.togglePauseMenu();
      } else if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && this.dialogueBox) {
        this.advanceDialogue();
      } else if (e.code === 'KeyE' && this.letterCard) {
        this.closeLetter();
      } else if (e.code === 'KeyF' && this.letterCard && this.activeLetter?.backNote) {
        this.flipLetter();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(EVENTS.HUD_UPDATE, onHudSync);
      this.game.events.off(EVENTS.SHOW_TOAST, onToast);
      this.game.events.off(EVENTS.SHOW_DIALOGUE, onDialogue);
      this.game.events.off(EVENTS.OPEN_LETTER, onLetter);
      this.game.events.off(EVENTS.SHOW_GAME_OVER, onGameOver);
      window.removeEventListener('keydown', onKeyDown);
    });

    this.refreshFromRegistry();
  }

  private refreshFromRegistry(): void {
    const hearts = (this.registry.get(REGISTRY.HEARTS) as number) ?? 4;
    this.heartIcons.forEach((h, idx) => {
      h.setTexture(idx < hearts ? 'ui_heart' : 'ui_heart_empty');
    });

    const dayId = (this.registry.get(REGISTRY.CURRENT_DAY) as string) ?? 'day5';
    const meta = CHAPTERS.find((c) => c.id === dayId) ?? CHAPTERS[0];
    if (this.touchGroup) {
      const gameplayActive = dayId !== 'north_intro' && dayId !== 'travel_milo' && dayId !== 'prologue' && dayId !== 'ending';
      this.touchGroup.setVisible(gameplayActive);
    }

    if (dayId === 'north_intro') {
      this.dayBadge.setText('OPENING · North Pole Workshop');
    } else if (dayId === 'travel_milo') {
      this.dayBadge.setText('JOURNEY · North Pole → Pinepost');
    } else if (dayId === 'prologue') {
      this.dayBadge.setText('PROLOGUE · Christmas Eve · Milo’s Room');
    } else if (dayId === 'ending') {
      this.dayBadge.setText('EPILOGUE · Dec 25 · Christmas Morning');
    } else {
      this.dayBadge.setText(`${meta.dateLabel} · ${meta.stampCode} · ${meta.location}`);
    }

    const letters = (this.registry.get(REGISTRY.COLLECTED_LETTERS) as string[]) ?? [];
    this.letterText.setText(`${letters.length}/15`);

    const obj = (this.registry.get(REGISTRY.OBJECTIVE) as string) ?? meta.subtitle;
    this.objectiveText.setText(obj);

    const isSouth = Boolean(this.registry.get(REGISTRY.IS_SOUTH));
    if (isSouth !== this.currentIsSouth) {
      this.currentIsSouth = isSouth;
      this.tweens.add({
        targets: this.compassNeedle,
        angle: isSouth ? 180 : 0,
        duration: 720,
        ease: 'Back.easeOut'
      });
    }
    this.compassLabel.setText(isSouth ? 'S' : 'N');
    this.compassLabel.setColor(isSouth ? '#ff8e72' : '#ffcf70');
    if (isSouth && Math.abs(this.compassNeedle.angle - 180) > 1 && !this.tweens.isTweening(this.compassNeedle)) {
      this.compassNeedle.setAngle(180);
    }

    const bossHp = (this.registry.get(REGISTRY.BOSS_HP) as number) ?? 0;
    const bossMax = (this.registry.get(REGISTRY.BOSS_MAX_HP) as number) ?? 0;
    if (bossMax > 0 && bossHp > 0) {
      this.bossTitleText.setText(dayId === 'day2' ? 'STORM SENTINEL — SOUTH POLE SKYWAY' : 'BLACK SANTA — DARK CHRISTMAS MAGIC');
      this.bossBarGroup.setVisible(true);
      this.bossBarFill.scaleX = Phaser.Math.Clamp(bossHp / bossMax, 0, 1);
    } else {
      this.bossBarGroup.setVisible(false);
    }
  }

  private showToast(msg: string): void {
    this.toastText.setText(msg).setAlpha(1).setY(144);
    this.toastTween?.stop();
    this.toastTween = this.tweens.add({
      targets: this.toastText,
      y: 128,
      alpha: 0,
      duration: 900,
      delay: 1500,
      ease: 'Quad.easeIn'
    });
  }

  private showDialogue(lines: DialogueLine[], onComplete?: () => void): void {
    this.dialogueBox?.destroy();
    this.dialogueQueue = lines;
    this.dialogueIdx = 0;
    this.dialogueDone = onComplete;
    this.renderDialogueStep();
  }

  private renderDialogueStep(): void {
    this.dialogueBox?.destroy();
    const line = this.dialogueQueue[this.dialogueIdx];
    if (!line) {
      const done = this.dialogueDone;
      this.dialogueBox = undefined;
      this.dialogueDone = undefined;
      this.game.events.emit(EVENTS.CLOSE_LETTER);
      done?.();
      return;
    }

    const c = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT - 122).setDepth(70);
    const clickCatch = this.add.rectangle(0, -(GAME_HEIGHT / 2 - 122), GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.25).setInteractive();
    const box = this.add.rectangle(0, 0, 960, 148, 0xf7ebd2, 0.98).setRounded(16).setStrokeStyle(4, Phaser.Display.Color.HexStringToColor(line.accent).color);
    const inner = this.add.rectangle(0, 0, 942, 130, 0xf7ebd2, 0).setRounded(12).setStrokeStyle(1.5, 0x8a6542, 0.45);

    const portraitBg = this.add.circle(-404, 0, 50, 0x162a48).setStrokeStyle(3, Phaser.Display.Color.HexStringToColor(line.accent).color);
    const pKey = line.portrait === 'narrator' ? 'letter_glow' : line.portrait === 'milo' ? 'milo_idle' : line.portrait;
    const portrait = this.add.image(-404, line.portrait === 'dasher' ? 2 : 0, pKey).setScale(pKey === 'letter_glow' ? 1.35 : 0.92);

    const name = this.add.text(-334, -44, `${line.speaker.toUpperCase()}`, {
      fontFamily: 'SuperPixel, Georgia, serif',
      fontSize: '16px',
      color: '#c83546'
    });
    const role = this.add.text(-334 + name.width + 14, -40, `·  ${line.role}`, {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#6b5a46'
    });
    const body = this.add.text(-334, -14, line.text, {
      fontFamily: 'Georgia, serif',
      fontSize: '19px',
      color: '#261d1d',
      wordWrap: { width: 760 },
      lineSpacing: 5
    });
    const nextHint = this.add.text(452, 46, this.dialogueIdx < this.dialogueQueue.length - 1 ? 'NEXT  SPACE / CLICK ▸' : 'CLOSE  SPACE / CLICK ✓', {
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#c83546'
    }).setOrigin(1, 0.5);

    c.add([clickCatch, box, inner, portraitBg, portrait, name, role, body, nextHint]);
    clickCatch.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.advanceDialogue());
    box.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.advanceDialogue());
    this.dialogueBox = c;
    AudioSystem.play('letterOpen');
  }

  private advanceDialogue(): void {
    if (!this.dialogueBox) return;
    AudioSystem.play('uiClick');
    this.dialogueIdx += 1;
    this.renderDialogueStep();
  }

  private showLetter(entry: LetterEntry, stampOverride?: string, onComplete?: () => void): void {
    this.letterCard?.destroy();
    this.activeLetter = entry;
    this.letterFlipped = false;
    this.letterDone = onComplete;
    this.renderLetterCard(stampOverride);
    AudioSystem.play('letterOpen');
  }

  private renderLetterCard(stampOverride?: string): void {
    if (!this.activeLetter) return;
    this.letterCard?.destroy();
    const entry = this.activeLetter;
    const c = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(80);
    const dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x050b18, 0.68).setInteractive();
    const paper = this.add.rectangle(0, 0, 680, 434, 0xf7ebd2, 1).setRounded(14).setStrokeStyle(4, 0x8a6542);
    const trim = this.add.rectangle(0, 0, 654, 408, 0xf7ebd2, 0).setRounded(10).setStrokeStyle(2, PALETTE.CRIMSON, 0.5);

    const stampStr = stampOverride ?? entry.stampText;
    const stampCol = stampOverride === 'APPROVED!' ? '#1f7a5c' : entry.stampColor;
    const stampBox = this.add.rectangle(210, -135, 195, 52, 0xf7ebd2, 0.1).setRounded(6).setStrokeStyle(3, Phaser.Display.Color.HexStringToColor(stampCol).color).setAngle(-7);
    const stampTxt = this.add.text(210, -135, stampStr, {
      fontFamily: 'monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: stampCol
    }).setOrigin(0.5).setAngle(-7);

    const meta = this.add.text(-302, -172, `${entry.city.toUpperCase()}  ·  ${entry.tradition}`, {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#8a6542',
      fontStyle: 'bold'
    });
    const title = this.add.text(-302, -136, this.letterFlipped ? 'BACK OF ENVELOPE — SEAL INSPECTION' : entry.title, {
      fontFamily: 'SuperPixel, Georgia, serif',
      fontSize: '18px',
      color: '#261d1d'
    });
    const contentText = this.add.text(-302, -84, this.letterFlipped && entry.backNote ? entry.backNote : entry.body, {
      fontFamily: 'Georgia, serif',
      fontSize: '19px',
      color: '#2d211d',
      wordWrap: { width: 604 },
      lineSpacing: 7
    });

    const buttons: Phaser.GameObjects.GameObject[] = [];
    if (entry.backNote) {
      const flipBtn = this.add.text(-130, 168, this.letterFlipped ? '↺ VIEW FRONT (F)' : '↻ INSPECT SEAL (F)', {
        fontFamily: 'monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f7ebd2',
        backgroundColor: '#223044',
        padding: { x: 16, y: 9 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      flipBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.flipLetter(stampOverride));
      buttons.push(flipBtn);
    }

    const closeBtn = this.add.text(entry.backNote ? 150 : 0, 168, 'SEAL & CONTINUE (E)', {
      fontFamily: 'monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#f7ebd2',
      backgroundColor: '#c83546',
      padding: { x: 20, y: 9 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.closeLetter());
    buttons.push(closeBtn);

    c.add([dim, paper, trim, stampBox, stampTxt, meta, title, contentText, ...buttons]);
    c.setScale(0.86);
    this.tweens.add({ targets: c, scale: 1, duration: 190, ease: 'Back.easeOut' });
    this.letterCard = c;
  }

  private flipLetter(stampOverride?: string): void {
    AudioSystem.play('letterOpen');
    this.letterFlipped = !this.letterFlipped;
    this.renderLetterCard(stampOverride);
  }

  private closeLetter(): void {
    AudioSystem.play('stampThud');
    const done = this.letterDone;
    this.letterCard?.destroy();
    this.letterCard = undefined;
    this.activeLetter = undefined;
    this.letterDone = undefined;
    this.game.events.emit(EVENTS.CLOSE_LETTER);
    done?.();
  }

  private togglePauseMenu(): void {
    if (this.pauseOverlay) {
      this.pauseOverlay.destroy();
      this.pauseOverlay = undefined;
      this.game.events.emit(EVENTS.TOGGLE_PAUSE, false);
      return;
    }

    this.game.events.emit(EVENTS.TOGGLE_PAUSE, true);

    const c = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(90);
    const dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x050b18, 0.72).setInteractive();
    const card = this.add.rectangle(0, 0, 440, 336, 0xf7ebd2, 1).setRounded(18).setStrokeStyle(4, PALETTE.CRIMSON);
    const inner = this.add.rectangle(0, 0, 422, 318, 0xf7ebd2, 0).setRounded(13).setStrokeStyle(2, PALETTE.GOLD, 0.85);
    const hLeft = this.add.image(-188, -142, 'ui_holly').setScale(1.1);
    const hRight = this.add.image(188, -142, 'ui_holly').setScale(1.1);
    const title = this.add.text(0, -112, 'PAUSED', {
      fontFamily: 'SuperPixel, Georgia, serif',
      fontSize: '24px',
      color: '#c83546'
    }).setOrigin(0.5);

    const makeRow = (y: number, label: string, fillHex: number, action: () => void) => {
      const btn = this.add.container(0, y);
      const bg = this.add.rectangle(0, 0, 290, 46, fillHex, 1).setRounded(10).setStrokeStyle(2.5, PALETTE.GOLD);
      const txt = this.add.text(0, 1, label, {
        fontFamily: 'SuperPixel, monospace',
        fontSize: '12px',
        color: '#f7ebd2'
      }).setOrigin(0.5);
      btn.add([bg, txt]);
      btn.setSize(290, 46).setInteractive({ useHandCursor: true });
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => btn.setScale(1.05));
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => btn.setScale(1));
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        AudioSystem.play('uiClick');
        action();
      });
      return btn;
    };

    const resumeBtn = makeRow(-36, 'RESUME GAME', 0x1f7a5c, () => this.togglePauseMenu());
    const restartBtn = makeRow(28, 'RESTART CHAPTER', 0x2b517a, () => {
      this.togglePauseMenu();
      this.game.events.emit(EVENTS.REQUEST_RESTART);
    });
    const titleBtn = makeRow(92, 'TITLE / CHAPTERS', 0xc83546, () => {
      this.togglePauseMenu();
      this.game.events.emit(EVENTS.REQUEST_TITLE);
    });
    const fsBtn = makeRow(152, document.fullscreenElement ? 'EXIT FULLSCREEN' : '⛶ FULLSCREEN', 0x5c3624, () => {
      try {
        if (document.fullscreenElement) {
          void document.exitFullscreen?.().catch(() => {});
        } else {
          void document.documentElement.requestFullscreen?.({ navigationUI: 'hide' } as FullscreenOptions).catch(() => {});
        }
      } catch {
        // Ignore if unsupported.
      }
      this.togglePauseMenu();
    });
    const padSizeBtn = makeRow(180, `TOUCH PAD: ${this.touchSizeKey}`, 0x3b2d54, () => {
      const order: Array<'S' | 'M' | 'L' | 'XL'> = ['S', 'M', 'L', 'XL'];
      this.touchSizeKey = order[(order.indexOf(this.touchSizeKey) + 1) % order.length];
      try {
        localStorage.setItem('postmark_touch_size', this.touchSizeKey);
      } catch {
        // Ignore storage errors.
      }
      this.createTouchControls();
      this.togglePauseMenu();
      this.togglePauseMenu();
    });

    c.add([dim, card, inner, hLeft, hRight, title, resumeBtn, restartBtn, titleBtn, fsBtn, padSizeBtn]);
    card.setSize(440, 452);
    inner.setSize(422, 434);
    title.setY(-168);
    hLeft.setY(-198);
    hRight.setY(-198);
    resumeBtn.setY(-98);
    restartBtn.setY(-38);
    titleBtn.setY(22);
    fsBtn.setY(82);
    padSizeBtn.setY(142);
    this.pauseOverlay = c;
  }

  private showGameOverMenu(): void {
    this.pauseOverlay?.destroy();
    const c = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(95);
    const dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x050b18, 0.78).setInteractive();
    const card = this.add.rectangle(0, 0, 440, 290, 0xf7ebd2, 1).setRounded(18).setStrokeStyle(4, PALETTE.CRIMSON);
    const inner = this.add.rectangle(0, 0, 422, 272, 0xf7ebd2, 0).setRounded(13).setStrokeStyle(2, PALETTE.GOLD, 0.85);
    const hLeft = this.add.image(-188, -118, 'ui_holly').setScale(1.1);
    const hRight = this.add.image(188, -118, 'ui_holly').setScale(1.1);
    const title = this.add.text(0, -84, 'OUT OF HEARTS!', {
      fontFamily: 'SuperPixel, Georgia, serif',
      fontSize: '20px',
      color: '#c83546'
    }).setOrigin(0.5);
    const sub = this.add.text(0, -40, 'No revival mid-level — try this stage again!', {
      fontFamily: 'Georgia, serif',
      fontSize: '15px',
      color: '#261d1d'
    }).setOrigin(0.5);

    const makeBtn = (y: number, label: string, fillHex: number, action: () => void) => {
      const btn = this.add.container(0, y);
      const bg = this.add.rectangle(0, 0, 290, 46, fillHex, 1).setRounded(10).setStrokeStyle(2.5, PALETTE.GOLD);
      const txt = this.add.text(0, 1, label, {
        fontFamily: 'SuperPixel, monospace',
        fontSize: '12px',
        color: '#f7ebd2'
      }).setOrigin(0.5);
      btn.add([bg, txt]);
      btn.setSize(290, 46).setInteractive({ useHandCursor: true });
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => btn.setScale(1.05));
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => btn.setScale(1));
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        AudioSystem.play('uiClick');
        c.destroy();
        this.pauseOverlay = undefined;
        action();
      });
      return btn;
    };

    const retryBtn = makeBtn(22, 'RETRY STAGE', 0x1f7a5c, () => {
      this.registry.set(REGISTRY.HEARTS, PHYSICS.MAX_HEARTS);
      this.game.events.emit(EVENTS.REQUEST_RESTART);
    });
    const titleBtn = makeBtn(84, 'TITLE / CHAPTERS', 0xc83546, () => {
      this.game.events.emit(EVENTS.REQUEST_TITLE);
    });

    c.add([dim, card, inner, hLeft, hRight, title, sub, retryBtn, titleBtn]);
    this.pauseOverlay = c;
  }

  private createTouchControls(): void {
    this.touchGroup?.destroy();
    const scaleMap: Record<'S' | 'M' | 'L' | 'XL', number> = { S: 0.72, M: 0.9, L: 1.08, XL: 1.28 };
    const k = scaleMap[this.touchSizeKey] ?? 1.08;
    const emit = () => this.game.events.emit(EVENTS.TOUCH_INPUT, { ...this.touchState });
    const group = this.add.container(0, 0).setDepth(55);
    const makePad = (x: number, y: number, label: string, key: keyof TouchInputState, baseSize: number, fillHex = 0x102238) => {
      const size = Math.round(baseSize * k);
      const btn = this.add.circle(x, y, size / 2, fillHex, 0.58).setStrokeStyle(2.5, PALETTE.GOLD, 0.9).setInteractive();
      const txt = this.add.text(x, y, label, {
        fontFamily: 'Georgia, serif',
        fontSize: `${Math.round((label.length > 2 ? 17 : 19) * Math.min(1.15, k))}px`,
        color: '#f7ebd2',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
        this.touchState[key] = true;
        btn.setScale(0.92);
        emit();
      });
      const release = () => {
        this.touchState[key] = false;
        btn.setScale(1);
        emit();
      };
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, release);
      btn.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, release);
      group.add([btn, txt]);
    };

    makePad(Math.round(70 * k), GAME_HEIGHT - Math.round(124 * k), 'LEFT', 'left', 110);
    makePad(Math.round(212 * k), GAME_HEIGHT - Math.round(124 * k), 'RIGHT', 'right', 110);
    makePad(Math.round(141 * k), GAME_HEIGHT - Math.round(228 * k), 'UP', 'up', 88);
    makePad(Math.round(141 * k), GAME_HEIGHT - Math.round(46 * k), 'DN', 'down', 82);
    makePad(GAME_WIDTH - Math.round(234 * k), GAME_HEIGHT - Math.round(110 * k), 'SEAL', 'action', 116, 0xc83546);
    makePad(GAME_WIDTH - Math.round(88 * k), GAME_HEIGHT - Math.round(130 * k), 'JUMP', 'jump', 130, 0x1f7a5c);
    this.touchGroup = group;
    const dayId = (this.registry.get(REGISTRY.CURRENT_DAY) as string) ?? 'day5';
    const gameplayActive = dayId !== 'north_intro' && dayId !== 'travel_milo' && dayId !== 'prologue' && dayId !== 'ending';
    this.touchGroup.setVisible(gameplayActive);
  }
}
