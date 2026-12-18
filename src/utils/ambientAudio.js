/**
 * Generative Web Audio ambient drone for AURA.
 * Produces a warm, meditative harmonic pad with zero external audio assets.
 */
class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.oscillators = [];
    this.isActive = false;
    this.baseFreq = 110;
  }

  start(baseFreq = 110) {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.baseFreq = baseFreq;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(420, this.ctx.currentTime);
      this.filter.Q.setValueAtTime(1.2, this.ctx.currentTime);

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      const ratios = [1, 1.5, 2.0, 2.503];
      const types = ['sine', 'triangle', 'sine', 'sine'];
      const gains = [0.35, 0.14, 0.18, 0.08];

      ratios.forEach((ratio, i) => {
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = types[i];
        osc.frequency.setValueAtTime(this.baseFreq * ratio, this.ctx.currentTime);
        osc.detune.setValueAtTime((i - 1.5) * 4, this.ctx.currentTime);
        oscGain.gain.setValueAtTime(gains[i], this.ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(this.filter);
        osc.start();
        this.oscillators.push({ osc, ratio });
      });
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.14, now + 1.2);
    this.isActive = true;
    return true;
  }

  updateTone(baseFreq, intensity = 1.0) {
    this.baseFreq = baseFreq;
    if (!this.ctx || !this.isActive) return;
    const now = this.ctx.currentTime;
    this.oscillators.forEach(({ osc, ratio }) => {
      osc.frequency.setTargetAtTime(baseFreq * ratio, now, 0.6);
    });
    if (this.filter) {
      const cutoff = 320 + Math.min(Math.max(intensity, 0.3), 1.5) * 240;
      this.filter.frequency.setTargetAtTime(cutoff, now, 0.5);
    }
  }

  stop() {
    if (!this.ctx || !this.masterGain) {
      this.isActive = false;
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    this.isActive = false;
  }

  destroy() {
    if (this.ctx) {
      this.oscillators.forEach(({ osc }) => {
        try {
          osc.stop();
        } catch {
          // ignore
        }
      });
      this.oscillators = [];
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.isActive = false;
  }
}

export const ambientAudio = new AmbientAudioEngine();
