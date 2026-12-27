import { SaveSystem } from './SaveSystem';

type MusicMood = 'title' | 'north' | 'workshop' | 'flight' | 'south' | 'boss' | 'ending' | 'north_calm' | 'invasion' | 'urgent_flight';

const NOTE_FREQ: Record<string, number> = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5,
  G3: 196.0, A3: 220.0, F3: 174.61, D3: 146.83, C3: 130.81, E3: 164.81, Bb3: 233.08, B3: 246.94,
  R: 0
};

const MELODIES: Record<MusicMood, { bpm: number; wave: OscillatorType; bass: string[]; lead: string[] }> = {
  title: {
    bpm: 112,
    wave: 'sine',
    bass: ['F3', 'C4', 'D3', 'A3', 'Bb3', 'F3', 'C3', 'C4'],
    lead: ['A4', 'C5', 'F5', 'E5', 'D5', 'C5', 'A4', 'R', 'Bb4', 'D5', 'C5', 'G4', 'A4', 'R', 'F4', 'R']
  },
  north: {
    bpm: 122,
    wave: 'triangle',
    bass: ['D3', 'A3', 'F3', 'C4', 'G3', 'D3', 'A3', 'A3'],
    lead: ['F5', 'E5', 'D5', 'A4', 'C5', 'R', 'D5', 'E5', 'G5', 'F5', 'E5', 'C5', 'D5', 'R', 'A4', 'R']
  },
  workshop: {
    bpm: 128,
    wave: 'triangle',
    bass: ['C3', 'G3', 'A3', 'E3', 'F3', 'C3', 'G3', 'G3'],
    lead: ['E5', 'C5', 'G4', 'C5', 'A4', 'C5', 'E5', 'R', 'F5', 'E5', 'D5', 'B4', 'C5', 'G4', 'C5', 'R']
  },
  flight: {
    bpm: 146,
    wave: 'triangle',
    bass: ['G3', 'D3', 'E3', 'B3', 'C3', 'G3', 'D3', 'D3'],
    lead: ['B4', 'D5', 'G5', 'A5', 'G5', 'D5', 'E5', 'R', 'C5', 'E5', 'G5', 'F5', 'E5', 'D5', 'G5', 'R']
  },
  south: {
    bpm: 132,
    wave: 'sine',
    bass: ['G3', 'B3', 'C3', 'G3', 'D3', 'A3', 'G3', 'D3'],
    lead: ['D5', 'G5', 'B5', 'A5', 'G5', 'E5', 'C5', 'R', 'D5', 'F5', 'A5', 'G5', 'B4', 'D5', 'G5', 'R']
  },
  boss: {
    bpm: 152,
    wave: 'sawtooth',
    bass: ['D3', 'D3', 'F3', 'F3', 'G3', 'G3', 'A3', 'A3'],
    lead: ['D5', 'F5', 'A5', 'F5', 'G5', 'E5', 'D5', 'R', 'Bb4', 'D5', 'G5', 'F5', 'E5', 'C5', 'A4', 'R']
  },
  ending: {
    bpm: 118,
    wave: 'sine',
    bass: ['C3', 'G3', 'F3', 'C4', 'G3', 'B3', 'C3', 'G3'],
    lead: ['G4', 'C5', 'E5', 'G5', 'A5', 'G5', 'F5', 'E5', 'D5', 'G5', 'B5', 'A5', 'G5', 'E5', 'C5', 'R']
  },
  north_calm: {
    bpm: 108,
    wave: 'sine',
    bass: ['F3', 'C4', 'D3', 'Bb3', 'C3', 'G3', 'F3', 'C4'],
    lead: ['C5', 'F5', 'A5', 'G5', 'F5', 'D5', 'C5', 'R', 'Bb4', 'D5', 'F5', 'E5', 'C5', 'A4', 'F4', 'R']
  },
  invasion: {
    bpm: 148,
    wave: 'sawtooth',
    bass: ['D3', 'D3', 'Bb3', 'A3', 'G3', 'G3', 'A3', 'D3'],
    lead: ['D5', 'R', 'F5', 'E5', 'D5', 'Bb4', 'A4', 'R', 'G4', 'Bb4', 'D5', 'C5', 'A4', 'G4', 'D4', 'R']
  },
  urgent_flight: {
    bpm: 138,
    wave: 'triangle',
    bass: ['A3', 'E3', 'F3', 'C4', 'D3', 'A3', 'E3', 'E3'],
    lead: ['A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'F5', 'R', 'D5', 'F5', 'A5', 'G5', 'E5', 'C5', 'A4', 'R']
  }
};

class ProceduralAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private mood: MusicMood = 'title';
  private muted = SaveSystem.isMuted();

  unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.34;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // Ignore browsers that block audio creation.
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    SaveSystem.setMuted(this.muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.34, this.ctx.currentTime, 0.03);
    }
    return this.muted;
  }

  setMood(mood: MusicMood): void {
    if (this.mood === mood && this.musicTimer !== null) return;
    this.mood = mood;
    this.stopMusic();
    this.startMusic();
  }

  startMusic(): void {
    if (this.musicTimer !== null) return;
    const cfg = MELODIES[this.mood];
    const stepMs = (60 / cfg.bpm) * 500;
    this.step = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.masterGain || this.ctx.state !== 'running' || this.muted) return;
      const now = this.ctx.currentTime;
      const leadNote = cfg.lead[this.step % cfg.lead.length];
      if (leadNote !== 'R') {
        const freq = NOTE_FREQ[leadNote] || 440;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = cfg.wave;
        osc.frequency.setValueAtTime(freq, now);
        const vol = (this.mood === 'boss' || this.mood === 'invasion') ? 0.045 : 0.085;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.38);
      }

      if (this.step % 2 === 0) {
        const bassNote = cfg.bass[Math.floor(this.step / 2) % cfg.bass.length];
        const bFreq = NOTE_FREQ[bassNote] || 196;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(bFreq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.065, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.48);
      }
      this.step += 1;
    }, stepMs);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.2,
    delay = 0
  ): void {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  play(sfx: string): void {
    this.unlock();
    switch (sfx) {
      case 'jump':
        this.tone(240, 520, 0.14, 'triangle', 0.18);
        break;
      case 'land':
        this.tone(150, 75, 0.08, 'sine', 0.14);
        break;
      case 'glide':
        this.tone(420, 310, 0.16, 'sine', 0.07);
        break;
      case 'sealThrow':
        this.tone(540, 290, 0.11, 'triangle', 0.18);
        this.tone(760, 420, 0.08, 'sine', 0.09, 0.02);
        break;
      case 'bellChime':
        this.tone(784, 784, 0.35, 'sine', 0.22);
        this.tone(1175, 1175, 0.42, 'sine', 0.14, 0.03);
        break;
      case 'ribbonSnip':
        this.tone(680, 960, 0.1, 'triangle', 0.18);
        this.tone(1046, 1318, 0.22, 'sine', 0.14, 0.06);
        break;
      case 'stampThud':
        this.tone(160, 55, 0.16, 'square', 0.14);
        this.tone(330, 120, 0.12, 'triangle', 0.16, 0.01);
        break;
      case 'letterCollect':
        this.tone(523.25, 523.25, 0.14, 'sine', 0.2, 0);
        this.tone(659.25, 659.25, 0.16, 'sine', 0.2, 0.07);
        this.tone(783.99, 783.99, 0.22, 'sine', 0.2, 0.14);
        this.tone(1046.5, 1046.5, 0.35, 'sine', 0.22, 0.21);
        break;
      case 'letterOpen':
        this.tone(380, 620, 0.11, 'sine', 0.12);
        break;
      case 'bounce':
        this.tone(180, 680, 0.18, 'triangle', 0.22);
        break;
      case 'checkpoint':
        this.tone(587.33, 587.33, 0.18, 'triangle', 0.18, 0);
        this.tone(880, 880, 0.32, 'sine', 0.2, 0.1);
        break;
      case 'hurt':
        this.tone(240, 90, 0.24, 'sawtooth', 0.16);
        break;
      case 'compassFlip':
        this.tone(392, 784, 0.28, 'sine', 0.22, 0);
        this.tone(784, 523, 0.3, 'triangle', 0.18, 0.18);
        break;
      case 'sleighBoost':
        this.tone(320, 680, 0.22, 'triangle', 0.16);
        break;
      case 'ringPass':
        this.tone(659.25, 987.77, 0.2, 'sine', 0.2);
        break;
      case 'uiClick':
        this.tone(540, 660, 0.06, 'sine', 0.14);
        break;
      case 'victory':
        this.tone(523.25, 523.25, 0.22, 'sine', 0.22, 0);
        this.tone(659.25, 659.25, 0.22, 'sine', 0.22, 0.13);
        this.tone(783.99, 783.99, 0.24, 'sine', 0.22, 0.26);
        this.tone(1046.5, 1046.5, 0.55, 'sine', 0.25, 0.39);
        break;
      case 'thunderCrack':
        this.tone(130, 42, 0.45, 'sawtooth', 0.24, 0);
        this.tone(260, 58, 0.32, 'square', 0.14, 0.03);
        break;
      case 'magicBind':
        this.tone(440, 210, 0.22, 'sawtooth', 0.14, 0);
        this.tone(880, 620, 0.18, 'triangle', 0.14, 0.07);
        break;
    }
  }
}

export const AudioSystem = new ProceduralAudio();
