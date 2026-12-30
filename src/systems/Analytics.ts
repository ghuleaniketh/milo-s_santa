import { ChapterId } from '../config/constants';

const API_BASE = (import.meta.env.VITE_STATS_API_URL || '').replace(/\/+$/, '');

function pingCounter(key: string): void {
  try {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    void fetch(`${API_BASE}/api/hit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key }),
      keepalive: true
    }).catch(() => {
      // Ignore network/offline errors silently
    });
  } catch {
    // Ignore storage/fetch errors
  }
}

export function trackSessionStart(): void {
  try {
    if (typeof window === 'undefined') return;
    if (!window.sessionStorage.getItem('pm_session_counted')) {
      window.sessionStorage.setItem('pm_session_counted', '1');
      pingCounter('plays');
    }
    if (!window.localStorage.getItem('pm_unique_player')) {
      window.localStorage.setItem('pm_unique_player', '1');
      pingCounter('unique_players');
    }
  } catch {
    pingCounter('plays');
  }
}

export function trackChapterCleared(id: ChapterId): void {
  pingCounter(`level_${id}`);
}
