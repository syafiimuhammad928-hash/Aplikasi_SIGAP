// Interactive Web Audio API Synthesizer for SIGAP (no external audio files)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  getMuted() {
    return this.muted;
  }

  _getContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone({
    freq = 440,
    endFreq = null,
    type = 'sine',
    duration = 0.12,
    gain = 0.15,
    delay = 0,
  }) {
    const ctx = this._getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._playTone({
      freq: 520,
      endFreq: 760,
      type: 'triangle',
      duration: 0.065,
      gain: 0.14,
    });
  }

  playTick(urgent = false) {
    this._playTone({
      freq: urgent ? 880 : 660,
      endFreq: urgent ? 620 : 500,
      type: 'sine',
      duration: 0.075,
      gain: 0.16,
    });
  }

  playFlip() {
    this._playTone({
      freq: 320,
      endFreq: 560,
      type: 'sine',
      duration: 0.14,
      gain: 0.12,
    });
  }

  playFlash(stepIndex = 0) {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = pentatonic[stepIndex % pentatonic.length];
    this._playTone({
      freq,
      type: 'triangle',
      duration: 0.18,
      gain: 0.18,
    });
  }

  playSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this._playTone({
        freq,
        type: 'triangle',
        duration: idx === notes.length - 1 ? 0.28 : 0.13,
        gain: 0.18,
        delay: idx * 0.075,
      });
    });
  }

  playError() {
    this._playTone({
      freq: 240,
      endFreq: 185,
      type: 'sawtooth',
      duration: 0.16,
      gain: 0.08,
      delay: 0,
    });
    this._playTone({
      freq: 195,
      endFreq: 145,
      type: 'sawtooth',
      duration: 0.2,
      gain: 0.08,
      delay: 0.12,
    });
  }

  playTurnTransition() {
    this._playTone({
      freq: 587.33,
      type: 'sine',
      duration: 0.14,
      gain: 0.16,
      delay: 0,
    });
    this._playTone({
      freq: 880,
      type: 'triangle',
      duration: 0.22,
      gain: 0.18,
      delay: 0.11,
    });
  }

  playFanfare() {
    const melody = [
      { freq: 523.25, delay: 0, dur: 0.14 },
      { freq: 659.25, delay: 0.12, dur: 0.14 },
      { freq: 783.99, delay: 0.24, dur: 0.14 },
      { freq: 1046.5, delay: 0.36, dur: 0.28 },
      { freq: 783.99, delay: 0.56, dur: 0.12 },
      { freq: 1046.5, delay: 0.68, dur: 0.45 },
    ];
    melody.forEach((n) => {
      this._playTone({
        freq: n.freq,
        type: 'triangle',
        duration: n.dur,
        gain: 0.2,
        delay: n.delay,
      });
    });
  }
}

export const sound = new SoundEngine();
