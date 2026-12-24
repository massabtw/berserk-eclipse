import { ACTS } from "./acts";

export interface AudioEngineSnapshot {
  activeAct: number;
  isMuted: boolean;
  isTrack1Ready: boolean;
  isStarted: boolean;
}

interface ActiveVoice {
  actIndex: number;
  source: AudioBufferSourceNode;
  gain: GainNode;
  stopTimer: number | null;
}

type Listener = (snapshot: AudioEngineSnapshot) => void;

const INITIAL_FADE_SECONDS = 0.5;
const CROSSFADE_SECONDS = 2.2;
const MUTE_RAMP_SECONDS = 0.25;

class BerserkAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;

  private bufferPromises = new Map<number, Promise<AudioBuffer | null>>();
  private decodedBuffers = new Map<number, AudioBuffer>();
  private activeVoices: ActiveVoice[] = [];

  private currentActIndex = -1;
  private transitionToken = 0;
  private isMuted = false;
  private isTrack1Ready = false;
  private isStarted = false;
  private backgroundPreloadStarted = false;

  private listeners = new Set<Listener>();

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(this.isMuted ? 0.0001 : 1.0, ctx.currentTime);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;

    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.analyser = analyser;
    this.freqData = new Uint8Array(
      new ArrayBuffer(analyser.frequencyBinCount)
    );
    return ctx;
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  public getSnapshot(): AudioEngineSnapshot {
    return {
      activeAct: this.currentActIndex >= 0 ? this.currentActIndex : 0,
      isMuted: this.isMuted,
      isTrack1Ready: this.isTrack1Ready,
      isStarted: this.isStarted,
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Immediately fetches and decodes ONLY Track 0 (Act I) on Preloader mount.
   * Never blocks Track 0 behind Promise.all with Tracks 1–3.
   */
  public preloadInitialTrack(): void {
    if (typeof window === "undefined") return;
    this.ensureContext();
    void this.loadTrack(0);
  }

  private loadTrack(actIndex: number): Promise<AudioBuffer | null> {
    const existing = this.bufferPromises.get(actIndex);
    if (existing) return existing;

    const act = ACTS[actIndex];
    if (!act) return Promise.resolve(null);

    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    const promise = fetch(act.trackSrc, { cache: "force-cache" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${act.trackSrc}`);
        return res.arrayBuffer();
      })
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => {
        this.decodedBuffers.set(actIndex, buffer);
        if (actIndex === 0 && !this.isTrack1Ready) {
          this.isTrack1Ready = true;
          this.emit();
        }
        return buffer;
      })
      .catch((err) => {
        console.warn(`[AudioEngine] Failed to load ${act.trackSrc}:`, err);
        this.bufferPromises.delete(actIndex);
        return null;
      });

    this.bufferPromises.set(actIndex, promise);
    return promise;
  }

  private preloadRemainingTracks(): void {
    if (this.backgroundPreloadStarted) return;
    this.backgroundPreloadStarted = true;
    // Sequential gentle background loading so Track 0 playback stays rock-solid
    const loadNext = (idx: number) => {
      if (idx >= ACTS.length) return;
      void this.loadTrack(idx).finally(() => {
        window.setTimeout(() => loadNext(idx + 1), 150);
      });
    };
    window.setTimeout(() => loadNext(1), 400);
  }

  /**
   * Must be invoked synchronously inside the Preloader click handler.
   * Calls ctx.resume() before any await, then starts Track 0 with a 0.5s fade-in.
   */
  public startOnUserGesture(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Synchronous resume within the user gesture stack
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    if (this.isStarted) return;
    this.isStarted = true;
    this.currentActIndex = 0;
    const token = ++this.transitionToken;
    this.emit();

    const cached = this.decodedBuffers.get(0);
    if (cached) {
      this.spawnVoice(0, cached, INITIAL_FADE_SECONDS);
      this.preloadRemainingTracks();
      return;
    }

    void this.loadTrack(0).then((buffer) => {
      if (buffer && token === this.transitionToken) {
        this.spawnVoice(0, buffer, INITIAL_FADE_SECONDS);
      }
      this.preloadRemainingTracks();
    });
  }

  private fadeOutAllVoices(durationSeconds: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    for (const voice of this.activeVoices) {
      if (voice.stopTimer !== null) {
        window.clearTimeout(voice.stopTimer);
        voice.stopTimer = null;
      }
      try {
        voice.gain.gain.cancelScheduledValues(now);
        const current = Math.max(0.0001, voice.gain.gain.value);
        voice.gain.gain.setValueAtTime(current, now);
        voice.gain.gain.linearRampToValueAtTime(0.0001, now + durationSeconds);
      } catch {
        // Ignore already-ended node
      }

      const v = voice;
      v.stopTimer = window.setTimeout(() => {
        try {
          v.source.stop();
        } catch {
          // Ignore if already stopped
        }
        try {
          v.source.disconnect();
          v.gain.disconnect();
        } catch {
          // Ignore
        }
        this.activeVoices = this.activeVoices.filter((item) => item !== v);
      }, Math.ceil((durationSeconds + 0.15) * 1000));
    }
  }

  private spawnVoice(
    actIndex: number,
    buffer: AudioBuffer,
    fadeInSeconds: number
  ): void {
    const ctx = this.ctx;
    const masterGain = this.masterGain;
    const act = ACTS[actIndex];
    if (!ctx || !masterGain || !act) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(act.volume, now + fadeInSeconds);

    source.connect(gain);
    gain.connect(masterGain);

    const safeOffset = Math.min(
      Math.max(0, act.startOffset),
      Math.max(0, buffer.duration - 0.5)
    );
    source.start(0, safeOffset);

    this.activeVoices.push({
      actIndex,
      source,
      gain,
      stopTimer: null,
    });
  }

  /**
   * Race-condition-safe crossfade between acts (2.2s).
   */
  public switchToAct(actIndex: number): void {
    if (!this.isStarted) return;
    if (actIndex < 0 || actIndex >= ACTS.length) return;
    if (
      actIndex === this.currentActIndex &&
      this.activeVoices.some((v) => v.actIndex === actIndex)
    ) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    this.currentActIndex = actIndex;
    const token = ++this.transitionToken;
    this.emit();

    const cached = this.decodedBuffers.get(actIndex);
    if (cached) {
      this.fadeOutAllVoices(CROSSFADE_SECONDS);
      this.spawnVoice(actIndex, cached, CROSSFADE_SECONDS);
      return;
    }

    void this.loadTrack(actIndex).then((buffer) => {
      if (!buffer || token !== this.transitionToken) return;
      this.fadeOutAllVoices(CROSSFADE_SECONDS);
      this.spawnVoice(actIndex, buffer, CROSSFADE_SECONDS);
    });
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    const ctx = this.ctx;
    const masterGain = this.masterGain;
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(
        Math.max(0.0001, masterGain.gain.value),
        now
      );
      masterGain.gain.linearRampToValueAtTime(
        this.isMuted ? 0.0001 : 1.0,
        now + MUTE_RAMP_SECONDS
      );
    }
    this.emit();
    return this.isMuted;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getBassEnergy(): number {
    if (!this.analyser || !this.freqData || !this.isStarted || this.isMuted) {
      return 0;
    }
    this.analyser.getByteFrequencyData(this.freqData);
    // Bins 0..10 cover ~0..1875Hz weighted toward sub/bass energy
    let sum = 0;
    const count = 8;
    for (let i = 0; i < count; i++) {
      sum += this.freqData[i];
    }
    return sum / (count * 255);
  }
}

export const audioEngine = new BerserkAudioEngine();
