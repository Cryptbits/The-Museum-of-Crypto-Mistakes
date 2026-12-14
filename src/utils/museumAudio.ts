import { AudioStage, NarrationCue, NarrationStatus, SfxKind } from '../types/museum';
import {
  getSegmentForCharIndex,
  getSegmentForRatio,
  NarrationSegment,
  splitNarrationSegments,
} from './narrationSegments';

interface StageSoundDesign {
  padFreqs: number[];
  padGain: number;
  cutoff: number;
  pulseIntervalMs: number;
  pulseFreqs: number[];
  pulseGain: number;
  percussionGain: number;
}

const STAGE_SOUND_DESIGNS: Record<AudioStage, StageSoundDesign> = {
  entrance: {
    padFreqs: [146.83, 220.0, 293.66],
    padGain: 0.022,
    cutoff: 440,
    pulseIntervalMs: 2600,
    pulseFreqs: [293.66, 440.0],
    pulseGain: 0.009,
    percussionGain: 0.0,
  },
  hall: {
    padFreqs: [130.81, 196.0, 246.94, 329.63],
    padGain: 0.02,
    cutoff: 520,
    pulseIntervalMs: 2200,
    pulseFreqs: [329.63, 392.0, 493.88],
    pulseGain: 0.01,
    percussionGain: 0.005,
  },
  simulation: {
    // Documentary investigative pulse: warm low cello fifth + understated soft felt pulse
    padFreqs: [110.0, 164.81, 220.0],
    padGain: 0.018,
    cutoff: 390,
    pulseIntervalMs: 900,
    pulseFreqs: [220.0, 261.63, 220.0, 329.63],
    pulseGain: 0.011,
    percussionGain: 0.008,
  },
  'better-way': {
    // Warm, optimistic harmonic progression
    padFreqs: [174.61, 220.0, 261.63, 392.0],
    padGain: 0.022,
    cutoff: 660,
    pulseIntervalMs: 1400,
    pulseFreqs: [349.23, 440.0, 523.25, 659.25],
    pulseGain: 0.012,
    percussionGain: 0.006,
  },
  achievement: {
    // Radiant celebratory sustain
    padFreqs: [146.83, 220.0, 293.66, 369.99],
    padGain: 0.024,
    cutoff: 780,
    pulseIntervalMs: 1600,
    pulseFreqs: [440.0, 587.33, 739.99],
    pulseGain: 0.013,
    percussionGain: 0.007,
  },
};

interface SyncState {
  cueId: string | null;
  status: NarrationStatus;
}

class MuseumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBusGain: GainNode | null = null;
  private ambientNodes: { oscs: OscillatorNode[]; gain: GainNode } | null = null;
  private pulseTimer: ReturnType<typeof setInterval> | null = null;
  private pulseStep = 0;

  private currentStage: AudioStage = 'entrance';
  private soundEnabled = true;
  private narrationEnabled = true;
  private hasInteracted = false;
  private isDucked = false;

  private captionListener: ((text: string) => void) | null = null;
  private syncListeners = new Set<(state: SyncState) => void>();
  private currentSyncState: SyncState = { cueId: null, status: 'idle' };

  private cueTimer: ReturnType<typeof setInterval> | null = null;
  private cueElapsedMs = 0;
  private cueTotalMs = 0;
  private activeCues: NarrationCue[] = [];
  private activeSegments: NarrationSegment[] = [];
  private currentSegmentText = '';
  private boundaryDriven = false;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private narrationToken = 0;

  public setCaptionListener(listener: ((text: string) => void) | null): void {
    this.captionListener = listener;
  }

  private setCaption(text: string): void {
    if (text === this.currentSegmentText) return;
    this.currentSegmentText = text;
    this.captionListener?.(text);
  }

  public subscribeSync(listener: (state: SyncState) => void): () => void {
    this.syncListeners.add(listener);
    listener(this.currentSyncState);
    return () => {
      this.syncListeners.delete(listener);
    };
  }

  private emitSync(partial: Partial<SyncState>): void {
    const next: SyncState = {
      ...this.currentSyncState,
      ...partial,
    };
    if (
      next.cueId === this.currentSyncState.cueId &&
      next.status === this.currentSyncState.status
    ) {
      return;
    }
    this.currentSyncState = next;
    this.syncListeners.forEach((fn) => fn(next));
  }

  public syncPreferences(soundEnabled: boolean, narrationEnabled: boolean): void {
    this.soundEnabled = soundEnabled;
    this.narrationEnabled = narrationEnabled;

    if (!this.soundEnabled) {
      this.stopAmbient();
    } else if (this.hasInteracted) {
      this.startAmbientForStage(this.currentStage);
    }

    if (!this.narrationEnabled) {
      this.stopNarration();
    }
  }

  public unlockFromInteraction(): void {
    this.hasInteracted = true;
    if (typeof window === 'undefined') return;

    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtor) {
        try {
          this.ctx = new AudioCtor();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.9;
          this.masterGain.connect(this.ctx.destination);

          this.musicBusGain = this.ctx.createGain();
          this.musicBusGain.gain.value = 1.0;
          this.musicBusGain.connect(this.masterGain);
        } catch {
          this.ctx = null;
        }
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.soundEnabled) {
      this.startAmbientForStage(this.currentStage);
    }
  }

  public setStage(stage: AudioStage): void {
    const changed = this.currentStage !== stage;
    this.currentStage = stage;
    if (this.hasInteracted && this.soundEnabled && (changed || !this.ambientNodes)) {
      this.startAmbientForStage(stage);
    }
  }

  private setMusicDucked(duck: boolean): void {
    if (this.isDucked === duck) return;
    this.isDucked = duck;
    if (!this.ctx || !this.musicBusGain) return;

    try {
      const now = this.ctx.currentTime;
      const targetGain = duck ? 0.28 : 1.0;
      const duration = duck ? 0.35 : 0.75;
      this.musicBusGain.gain.cancelScheduledValues(now);
      this.musicBusGain.gain.setValueAtTime(this.musicBusGain.gain.value, now);
      this.musicBusGain.gain.linearRampToValueAtTime(targetGain, now + duration);
    } catch {
      // Ignore gain ramp error
    }
  }

  private stopAmbient(): void {
    if (this.pulseTimer) {
      clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }

    if (!this.ambientNodes || !this.ctx) return;
    const { oscs, gain } = this.ambientNodes;
    const now = this.ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      oscs.forEach((osc) => {
        try {
          osc.stop(now + 0.4);
        } catch {
          // Already stopped
        }
      });
    } catch {
      // Ignore teardown errors
    }
    this.ambientNodes = null;
  }

  private startAmbientForStage(stage: AudioStage): void {
    if (!this.ctx || !this.musicBusGain || !this.soundEnabled) return;
    this.stopAmbient();

    try {
      const config = STAGE_SOUND_DESIGNS[stage];
      const now = this.ctx.currentTime;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(config.cutoff, now);

      const bedGain = this.ctx.createGain();
      bedGain.gain.setValueAtTime(0.0001, now);
      bedGain.gain.linearRampToValueAtTime(config.padGain, now + 1.1);

      filter.connect(bedGain);
      bedGain.connect(this.musicBusGain);

      const oscs = config.padFreqs.map((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(filter);
        osc.start(now);
        return osc;
      });

      this.ambientNodes = { oscs, gain: bedGain };
      this.pulseStep = 0;

      // Subtle documentary rhythmic pulse & soft felt percussion
      this.pulseTimer = setInterval(() => {
        if (!this.ctx || !this.musicBusGain || !this.soundEnabled) return;
        if (this.ctx.state !== 'running') return;
        const t = this.ctx.currentTime;

        const freq = config.pulseFreqs[this.pulseStep % config.pulseFreqs.length];
        this.playBusTone(freq, 0.45, config.pulseGain, 'sine', t, undefined, this.musicBusGain);

        if (config.percussionGain > 0 && this.pulseStep % 2 === 0) {
          // Soft damped low felt percussion (68Hz -> 48Hz)
          this.playBusTone(
            72,
            0.14,
            config.percussionGain,
            'sine',
            t,
            48,
            this.musicBusGain
          );
        }

        this.pulseStep += 1;
      }, config.pulseIntervalMs);
    } catch {
      // Fail silently
    }
  }

  public playSfx(kind: SfxKind): void {
    if (!this.hasInteracted || !this.soundEnabled || !this.ctx || !this.masterGain) {
      return;
    }

    try {
      const now = this.ctx.currentTime;
      if (kind === 'click') {
        // Refined tactile museum interface click
        this.playBusTone(520, 0.055, 0.032, 'sine', now, 360, this.masterGain);
      } else if (kind === 'discover') {
        // Warm crystalline reveal chimes
        this.playBusTone(523.25, 0.16, 0.04, 'sine', now, undefined, this.masterGain);
        this.playBusTone(659.25, 0.24, 0.042, 'sine', now + 0.08, undefined, this.masterGain);
      } else if (kind === 'riser') {
        // Gentle documentary harmonic swell for important insights
        this.playBusTone(261.63, 0.48, 0.035, 'sine', now, 392.0, this.masterGain);
        this.playBusTone(392.0, 0.52, 0.03, 'triangle', now + 0.1, 523.25, this.masterGain);
      } else if (kind === 'warning') {
        // Understated warm damped cello/marimba confirmation (zero harsh dissonance)
        this.playBusTone(196.0, 0.26, 0.042, 'sine', now, 146.83, this.masterGain);
        this.playBusTone(293.66, 0.32, 0.032, 'sine', now + 0.07, 220.0, this.masterGain);
      } else if (kind === 'success') {
        // Satisfying warm triad confirmation
        this.playBusTone(523.25, 0.18, 0.04, 'sine', now, undefined, this.masterGain);
        this.playBusTone(659.25, 0.22, 0.04, 'sine', now + 0.08, undefined, this.masterGain);
        this.playBusTone(783.99, 0.34, 0.045, 'sine', now + 0.16, undefined, this.masterGain);
      } else if (kind === 'fanfare') {
        // Memorable ascending museum celebration chord progression
        const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
        notes.forEach((freq, idx) => {
          this.playBusTone(
            freq,
            0.46,
            0.044,
            'sine',
            now + idx * 0.11,
            undefined,
            this.masterGain!
          );
        });
      }
    } catch {
      // Ignore transient scheduling issues
    }
  }

  private playBusTone(
    freq: number,
    duration: number,
    peakGain: number,
    type: OscillatorType,
    startTime: number,
    endFreq: number | undefined,
    destination: AudioNode
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private clearCueTimer(): void {
    if (this.cueTimer) {
      clearInterval(this.cueTimer);
      this.cueTimer = null;
    }
  }

  private resolveCueAtRatio(ratio: number): string | null {
    let matched: string | null = null;
    for (const cue of this.activeCues) {
      if (ratio >= cue.fallbackRatio) {
        matched = cue.id;
      }
    }
    return matched;
  }

  public narrate(text: string, cues: NarrationCue[] = []): void {
    const clean = text.trim().replace(/\s+/g, ' ');
    if (!clean) return;

    this.narrationToken += 1;
    const token = this.narrationToken;

    this.clearCueTimer();
    this.activeCues = cues;
    this.activeSegments = splitNarrationSegments(clean, 76);
    this.boundaryDriven = false;
    this.cueElapsedMs = 0;

    const wordCount = clean.split(/\s+/).length;
    const estimatedSpeechMs = Math.max(2200, wordCount * 360);
    const fastFallbackMs = Math.max(700, cues.length * 420);
    const narrationActive = this.hasInteracted && this.narrationEnabled;
    this.cueTotalMs = narrationActive ? estimatedSpeechMs : fastFallbackMs;

    const initialCaption = this.activeSegments[0]?.text ?? clean;
    this.setCaption(initialCaption);
    this.emitSync({
      cueId: cues.length > 0 ? cues[0].id : null,
      status: narrationActive ? 'speaking' : 'idle',
    });

    // Pause-aware visual cue & progressive narration segment ticker
    if (narrationActive || cues.length > 0 || this.activeSegments.length > 1) {
      this.cueTimer = setInterval(() => {
        if (this.narrationToken !== token) return;
        if (this.currentSyncState.status === 'paused') return;

        this.cueElapsedMs += 100;
        const ratio = Math.min(1, this.cueElapsedMs / this.cueTotalMs);

        if (cues.length > 0) {
          const nextCue = this.resolveCueAtRatio(ratio);
          if (nextCue && nextCue !== this.currentSyncState.cueId) {
            this.emitSync({ cueId: nextCue });
          }
        }

        if (!this.boundaryDriven && this.activeSegments.length > 1) {
          const seg = getSegmentForRatio(this.activeSegments, ratio);
          if (seg) {
            this.setCaption(seg.text);
          }
        }

        if (ratio >= 1) {
          this.clearCueTimer();
          if (!this.activeUtterance) {
            this.setMusicDucked(false);
            this.emitSync({ status: 'idle' });
          }
        }
      }, 100);
    }

    if (!narrationActive) {
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      this.activeUtterance = utterance;
      let speechStarted = false;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) =>
          /samantha|daniel|karen|google uk english female|google us english/i.test(
            v.name
          )
        ) || voices.find((v) => v.lang.startsWith('en'));
      if (preferred) {
        utterance.voice = preferred;
      }
      utterance.rate = 0.96;
      utterance.pitch = 1.0;
      utterance.volume = 0.92;

      utterance.onstart = () => {
        if (this.narrationToken !== token) return;
        speechStarted = true;
        this.setMusicDucked(true);
        this.emitSync({ status: 'speaking' });
      };

      utterance.onboundary = (event) => {
        if (this.narrationToken !== token) return;

        const charPos = event.charIndex ?? 0;
        if (this.activeSegments.length > 1) {
          this.boundaryDriven = true;
          const seg = getSegmentForCharIndex(this.activeSegments, charPos);
          if (seg) {
            this.setCaption(seg.text);
          }
        }

        if (cues.length === 0) return;
        const spokenLower = clean.slice(0, charPos + 24).toLowerCase();
        let boundaryMatch: string | null = null;
        for (const cue of cues) {
          if (cue.phrase && spokenLower.includes(cue.phrase.toLowerCase())) {
            boundaryMatch = cue.id;
          }
        }
        if (boundaryMatch) {
          this.emitSync({ cueId: boundaryMatch });
        }
      };

      utterance.onpause = () => {
        if (this.narrationToken !== token) return;
        this.setMusicDucked(false);
        this.emitSync({ status: 'paused' });
      };

      utterance.onresume = () => {
        if (this.narrationToken !== token) return;
        this.setMusicDucked(true);
        this.emitSync({ status: 'speaking' });
      };

      utterance.onend = () => {
        if (this.narrationToken !== token) return;
        this.activeUtterance = null;
        this.setMusicDucked(false);
        if (speechStarted) {
          const lastCue = cues.length > 0 ? cues[cues.length - 1].id : null;
          const lastSeg = this.activeSegments[this.activeSegments.length - 1];
          if (lastSeg) {
            this.setCaption(lastSeg.text);
          }
          this.clearCueTimer();
          this.emitSync({ cueId: lastCue, status: 'idle' });
        }
      };

      utterance.onerror = () => {
        if (this.narrationToken !== token) return;
        this.activeUtterance = null;
        this.setMusicDucked(false);
        if (speechStarted) {
          const lastCue = cues.length > 0 ? cues[cues.length - 1].id : null;
          this.clearCueTimer();
          this.emitSync({ cueId: lastCue, status: 'idle' });
        }
      };

      this.setMusicDucked(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      this.setMusicDucked(false);
      this.activeUtterance = null;
    }
  }

  public pauseNarration(): void {
    if (this.currentSyncState.status !== 'speaking') return;
    this.setMusicDucked(false);
    this.emitSync({ status: 'paused' });
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignore
      }
    }
  }

  public resumeNarration(): void {
    if (this.currentSyncState.status !== 'paused') return;
    this.setMusicDucked(true);
    this.emitSync({ status: 'speaking' });
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore
      }
    }
  }

  public skipNarration(): void {
    const lastCue =
      this.activeCues.length > 0
        ? this.activeCues[this.activeCues.length - 1].id
        : null;
    const lastSeg = this.activeSegments[this.activeSegments.length - 1];
    if (lastSeg) {
      this.setCaption(lastSeg.text);
    }
    this.clearCueTimer();
    this.activeUtterance = null;
    this.setMusicDucked(false);
    this.emitSync({ cueId: lastCue, status: 'idle' });
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public stopNarration(): void {
    this.narrationToken += 1;
    this.clearCueTimer();
    this.activeSegments = [];
    this.setCaption('');
    this.activeUtterance = null;
    this.setMusicDucked(false);
    this.emitSync({ cueId: null, status: 'idle' });
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

export const museumAudio = new MuseumAudioEngine();
