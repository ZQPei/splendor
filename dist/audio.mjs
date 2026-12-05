// Tactile tabletop sound effects using pure Web Audio API (zero external assets)

const STORAGE_KEY = 'splendor.classic.sfx.v1';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'off') this.enabled = false;
    } catch {
      // ignore storage errors
    }
  }

  ensureCtx() {
    if (!this.enabled) return null;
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

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem(STORAGE_KEY, this.enabled ? 'on' : 'off');
    } catch {
      // ignore
    }
    if (this.enabled) this.playChip();
    return this.enabled;
  }

  playTone(freq, { type = 'sine', start = 0, duration = 0.12, gain = 0.08, endFreq = null } = {}) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playChip() {
    this.playTone(1380, { type: 'triangle', duration: 0.075, gain: 0.09, endFreq: 980 });
    this.playTone(2180, { type: 'sine', start: 0.015, duration: 0.06, gain: 0.045 });
  }

  playCard() {
    this.playTone(523.25, { type: 'triangle', duration: 0.14, gain: 0.08 });
    this.playTone(659.25, { type: 'triangle', start: 0.06, duration: 0.16, gain: 0.085 });
    this.playTone(783.99, { type: 'sine', start: 0.12, duration: 0.22, gain: 0.075 });
  }

  playReserve() {
    this.playTone(440, { type: 'triangle', duration: 0.12, gain: 0.07 });
    this.playTone(587.33, { type: 'sine', start: 0.07, duration: 0.16, gain: 0.075 });
  }

  playNoble() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, { type: 'triangle', start: idx * 0.085, duration: 0.3, gain: 0.09 });
    });
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playTone(f, { type: 'triangle', start: idx * 0.1, duration: 0.42, gain: 0.095 });
    });
  }
}

export const sound = new SoundEngine();
