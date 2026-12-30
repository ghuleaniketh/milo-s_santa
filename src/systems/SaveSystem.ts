import { CHAPTERS, ChapterId } from '../config/constants';
import { trackChapterCleared } from './Analytics';

export interface SaveState {
  unlockedIndex: number;
  completedChapters: ChapterId[];
  collectedLetters: string[];
  muted: boolean;
  totalTimeSec: number;
}

const SAVE_KEY = 'postmark_south_pole_save_v1';

const defaultState = (): SaveState => ({
  unlockedIndex: 0,
  completedChapters: [],
  collectedLetters: [],
  muted: false,
  totalTimeSec: 0
});

class SaveManager {
  private state: SaveState;

  constructor() {
    this.state = this.load();
  }

  private load(): SaveState {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw) as Partial<SaveState>;
      return {
        unlockedIndex: typeof parsed.unlockedIndex === 'number' ? Math.max(0, Math.min(CHAPTERS.length - 1, parsed.unlockedIndex)) : 0,
        completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
        collectedLetters: Array.isArray(parsed.collectedLetters) ? Array.from(new Set(parsed.collectedLetters)) : [],
        muted: Boolean(parsed.muted),
        totalTimeSec: typeof parsed.totalTimeSec === 'number' ? parsed.totalTimeSec : 0
      };
    } catch {
      return defaultState();
    }
  }

  private persist(): void {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {
      // Storage unavailable (private mode, sandboxed iframe); ignore gracefully.
    }
  }

  getState(): SaveState {
    return {
      ...this.state,
      completedChapters: [...this.state.completedChapters],
      collectedLetters: [...this.state.collectedLetters]
    };
  }

  collectLetter(id: string): boolean {
    if (this.state.collectedLetters.includes(id)) return false;
    this.state.collectedLetters.push(id);
    this.persist();
    return true;
  }

  hasLetter(id: string): boolean {
    return this.state.collectedLetters.includes(id);
  }

  completeChapter(id: ChapterId): void {
    const firstClear = !this.state.completedChapters.includes(id);
    if (firstClear) {
      this.state.completedChapters.push(id);
      trackChapterCleared(id);
    }
    const idx = CHAPTERS.findIndex((c) => c.id === id);
    if (idx >= 0 && idx + 1 > this.state.unlockedIndex) {
      this.state.unlockedIndex = Math.min(CHAPTERS.length - 1, idx + 1);
    }
    this.persist();
  }

  addTime(sec: number): void {
    this.state.totalTimeSec += Math.max(0, sec);
    this.persist();
  }

  setMuted(muted: boolean): void {
    this.state.muted = muted;
    this.persist();
  }

  isMuted(): boolean {
    return this.state.muted;
  }

  reset(): void {
    this.state = defaultState();
    this.persist();
  }
}

export const SaveSystem = new SaveManager();
