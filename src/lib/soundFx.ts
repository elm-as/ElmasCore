/**
 * Audio Haptics - Procedural Web Audio Synthesizer
 * Zero external audio assets, sub-millisecond latency micro-clicks.
 */

interface OscillatorToneConfig {
  type: OscillatorType;
  startFreq: number;
  endFreq: number;
  gainPeak: number;
  rampDuration: number;
  stopDuration: number;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('elmas_sound_enabled');
      this.enabled = stored === 'true';
    }
  }

  private initContext(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch((err: unknown) => {
        console.debug('[soundFx] AudioContext resume deferred:', err);
      });
    }
    return this.ctx;
  }

  private playOscillatorTone(config: OscillatorToneConfig): void {
    if (!this.enabled) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = config.type;
      osc.frequency.setValueAtTime(config.startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(config.endFreq, now + config.rampDuration);

      gain.gain.setValueAtTime(config.gainPeak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + config.rampDuration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + config.stopDuration);
    } catch (err: unknown) {
      console.debug('[soundFx] Audio playback skipped:', err);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('elmas_sound_enabled', String(this.enabled));
    }
    if (this.enabled) {
      this.initContext();
      this.playTick();
    }
    return this.enabled;
  }

  public setEnabled(value: boolean): void {
    this.enabled = value;
    if (typeof window !== 'undefined') {
      localStorage.setItem('elmas_sound_enabled', String(this.enabled));
    }
  }

  /** Subtle mechanical tick for hover micro-interactions */
  public playTick(): void {
    this.playOscillatorTone({
      type: 'sine',
      startFreq: 1200,
      endFreq: 300,
      gainPeak: 0.04,
      rampDuration: 0.012,
      stopDuration: 0.015,
    });
  }

  /** Precision switch click for active button/tabs */
  public playClick(): void {
    this.playOscillatorTone({
      type: 'triangle',
      startFreq: 800,
      endFreq: 150,
      gainPeak: 0.08,
      rampDuration: 0.025,
      stopDuration: 0.03,
    });
  }

  /** Keyboard / terminal blip */
  public playKey(): void {
    this.playOscillatorTone({
      type: 'square',
      startFreq: 1800,
      endFreq: 600,
      gainPeak: 0.02,
      rampDuration: 0.015,
      stopDuration: 0.018,
    });
  }

  /** Chime when unlocking DayanaOS */
  public playUnlock(): void {
    this.playOscillatorTone({
      type: 'sine',
      startFreq: 523.25,
      endFreq: 783.99,
      gainPeak: 0.09,
      rampDuration: 0.12,
      stopDuration: 0.36,
    });
  }

  /** Subtle airy pop when opening a window */
  public playWindowOpen(): void {
    this.playOscillatorTone({
      type: 'sine',
      startFreq: 320,
      endFreq: 640,
      gainPeak: 0.06,
      rampDuration: 0.08,
      stopDuration: 0.1,
    });
  }

  /** Downward sweep when minimizing a window to the dock */
  public playWindowMinimize(): void {
    this.playOscillatorTone({
      type: 'sine',
      startFreq: 520,
      endFreq: 220,
      gainPeak: 0.05,
      rampDuration: 0.09,
      stopDuration: 0.11,
    });
  }

  /** Soft low thud when closing a window */
  public playWindowClose(): void {
    this.playOscillatorTone({
      type: 'triangle',
      startFreq: 280,
      endFreq: 90,
      gainPeak: 0.06,
      rampDuration: 0.07,
      stopDuration: 0.09,
    });
  }
}

export const soundFx = new SoundEngine();
