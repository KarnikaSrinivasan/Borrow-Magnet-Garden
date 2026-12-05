// Synthesized Web Audio sound effects & cozy garden background music
class GardenAudio {
  constructor() {
    this.ctx = null;
    this.enabled = this.loadMutePref();
    this.musicTimer = null;
    this.stepIndex = 0;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
  }

  loadMutePref() {
    try {
      const val = window.localStorage && window.localStorage.getItem('bmg_sound_enabled');
      return val === null ? true : val !== 'false';
    } catch (_) {
      return true;
    }
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? 0.75 : 0;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.2;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.55;
    this.sfxGain.connect(this.masterGain);
  }

  setEnabled(flag) {
    this.enabled = flag;
    try {
      if (window.localStorage) {
        window.localStorage.setItem('bmg_sound_enabled', String(flag));
      }
    } catch (_) {}
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(flag ? 0.75 : 0, this.ctx.currentTime, 0.04);
    }
    if (!flag) {
      this.stopMusic();
    }
  }

  toggle() {
    this.init();
    this.setEnabled(!this.enabled);
    if (this.enabled) {
      this.startMusic();
    }
    return this.enabled;
  }

  startMusic() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || this.musicTimer) return;

    // Gentle pentatonic kalimba-style garden progression (C major pentatonic)
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      587.33, 659.25, 880.00, 783.99,
      523.25, 587.33, 659.25, 783.99,
      659.25, 587.33, 523.25, 392.00
    ];
    const bass = [261.63, 261.63, 220.00, 220.00, 174.61, 174.61, 196.00, 196.00];

    const playStep = () => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const note = melody[this.stepIndex % melody.length];

      // Kalimba pluck
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.5);

      // Soft warm bass pad every 2 steps
      if (this.stepIndex % 2 === 0) {
        const bNote = bass[Math.floor(this.stepIndex / 2) % bass.length];
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(bNote, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.11, now + 0.08);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        bOsc.connect(bGain);
        bGain.connect(this.musicGain);
        bOsc.start(now);
        bOsc.stop(now + 1.0);
      }

      this.stepIndex++;
    };

    playStep();
    this.musicTimer = setInterval(playStep, 480);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playTone(freq, duration, type = 'sine', volume = 0.25, slideTo = null, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    }

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playSelect() {
    this.playTone(540, 0.08, 'sine', 0.16, 620);
  }

  playUiClick() {
    this.playTone(620, 0.055, 'sine', 0.12, 740);
  }

  playBorrow(pole) {
    const base = pole === 'N' ? 440 : 392;
    this.playTone(base, 0.14, 'triangle', 0.28, base * 1.45);
    this.playTone(base * 1.5, 0.14, 'sine', 0.18, base * 1.8, 0.06);
  }

  playTransfer(pole) {
    const base = pole === 'N' ? 660 : 587;
    this.playTone(base * 1.3, 0.12, 'triangle', 0.26, base * 0.85);
    this.playTone(base, 0.16, 'sine', 0.22, null, 0.07);
  }

  playPulse(mode) {
    if (mode === 'attract') {
      this.playTone(320, 0.11, 'sine', 0.1, 410);
    } else {
      this.playTone(430, 0.11, 'triangle', 0.1, 290);
    }
  }

  playBounce() {
    this.playTone(190, 0.09, 'triangle', 0.2, 120);
  }

  playError() {
    this.playTone(210, 0.14, 'sawtooth', 0.12, 160);
  }

  playBloom() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'sine', 0.24, null, idx * 0.065);
    });
  }

  playLevelWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, 'triangle', 0.28, null, idx * 0.09);
    });
  }

  playGameWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.38, 'triangle', 0.28, null, idx * 0.1);
    });
  }
}

window.gardenAudio = new GardenAudio();
