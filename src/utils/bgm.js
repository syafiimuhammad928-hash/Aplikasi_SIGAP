// Home-screen-only Background Music (BGM) controller for SIGAP
// Plays /audio/bgm-home.mp3 in a loop strictly while on the Home screen.

const BGM_SRC = '/audio/bgm-home.mp3';

class BgmEngine {
  constructor() {
    this.audio = null;
    this.active = false;
    this.muted = false;
    this.missing = false;
    this.unlockBound = false;
    this._onFirstGesture = this._onFirstGesture.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }
  }

  _ensureAudio() {
    if (this.audio || this.missing || typeof Audio === 'undefined') return this.audio;
    const audio = new Audio(BGM_SRC);
    audio.loop = true;
    audio.volume = 0.28;
    audio.preload = 'auto';
    audio.addEventListener(
      'error',
      () => {
        this.missing = true;
        this.audio = null;
      },
      { once: true }
    );
    this.audio = audio;
    return this.audio;
  }

  _bindUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    window.addEventListener('pointerdown', this._onFirstGesture, { passive: true });
    window.addEventListener('keydown', this._onFirstGesture, { passive: true });
  }

  _unbindUnlock() {
    if (!this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = false;
    window.removeEventListener('pointerdown', this._onFirstGesture);
    window.removeEventListener('keydown', this._onFirstGesture);
  }

  _onFirstGesture() {
    this._unbindUnlock();
    this._syncPlayback();
  }

  _onVisibilityChange() {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      if (this.audio && !this.audio.paused) {
        this.audio.pause();
      }
    } else {
      this._syncPlayback();
    }
  }

  setActive(active) {
    this.active = Boolean(active);
    this._syncPlayback();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this._syncPlayback();
  }

  _syncPlayback() {
    if (typeof window === 'undefined') return;
    const shouldPlay =
      this.active && !this.muted && !this.missing && !(typeof document !== 'undefined' && document.hidden);

    if (!shouldPlay) {
      if (this.audio && !this.audio.paused) {
        try {
          this.audio.pause();
        } catch {
          // ignore
        }
      }
      return;
    }

    const audio = this._ensureAudio();
    if (!audio) return;

    if (audio.paused) {
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Autoplay blocked prior to first user interaction — unlock on first gesture
          this._bindUnlock();
        });
      }
    }
  }
}

export const bgm = new BgmEngine();
