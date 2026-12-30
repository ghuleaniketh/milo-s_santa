import { ChapterId } from '../config/constants';

const NAMESPACE = 'postmark-south-pole-milo';
const API_BASE = `https://abacus.jasoncameron.dev/hit/${NAMESPACE}`;

function pingCounter(key: string): void {
  try {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return;

    void fetch(`${API_BASE}/${encodeURIComponent(key)}`, {
      method: 'GET',
      mode: 'cors',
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
