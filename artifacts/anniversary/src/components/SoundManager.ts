export const SoundManager = {
  ctx: null as AudioContext | null,

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  playTone(freq: number, type: OscillatorType = 'sine', duration: number = 0.1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },

  playSuccess() {
    this.init();
    this.playTone(440, 'sine', 0.1);
    setTimeout(() => this.playTone(554.37, 'sine', 0.15), 100);
    setTimeout(() => this.playTone(659.25, 'sine', 0.2), 200);
  },

  playError() {
    this.init();
    this.playTone(200, 'sawtooth', 0.15);
    setTimeout(() => this.playTone(150, 'sawtooth', 0.2), 150);
  },

  playClick() {
    this.init();
    this.playTone(800, 'sine', 0.05);
  },

  playPulse() {
    this.init();
    this.playTone(220, 'sine', 0.3);
  }
};
