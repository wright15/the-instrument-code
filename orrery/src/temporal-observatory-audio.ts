import {
  OFFICE_PALETTES,
  midiToFrequency,
  type AudioContextLike,
  type AudioEngineState,
  type AudioResponseLike,
  type AudioRuntime,
  type TimbrePreset,
} from "./audio";
import type { TemporalSchedule } from "./temporal-observatory";
import type { Governor } from "./types";

export const TEMPORAL_START_LOOKAHEAD_SECONDS = 0.03;
export const TEMPORAL_PAD_GAIN_SCALE = 0.55;
export const TEMPORAL_BASS_GAIN_SCALE = 0.75;
export const TEMPORAL_LEAD_GAIN_SCALE = 0.9;
export const TEMPORAL_LEAD_PARTNER_GAIN_SCALE = 0.78;
export const TEMPORAL_PLUCK_ATTACK_SECONDS = 0.03;
export const TEMPORAL_PLUCK_RELEASE_SECONDS = 0.22;
export const TEMPORAL_TERMINAL_FADE_SECONDS = 0.05;
export const TEMPORAL_STOP_FADE_SECONDS = 0.02;

export interface SharedAudioRuntime {
  readonly runtime: AudioRuntime;
  getContext(): AudioContextLike | undefined;
  reset(): void;
}

export function createSharedAudioRuntime(): SharedAudioRuntime {
  let context: AudioContextLike | undefined;
  const runtime: AudioRuntime = {
    createContext(): AudioContextLike | undefined {
      if (typeof window === "undefined" || typeof window.AudioContext !== "function") {
        return undefined;
      }
      const created = new window.AudioContext() as unknown as AudioContextLike;
      context = created;
      return created;
    },
    async fetchAudio(path: string): Promise<AudioResponseLike> {
      if (typeof fetch !== "function") {
        throw new Error("Audio asset fetching is unavailable in this browser.");
      }
      return fetch(path);
    },
  };
  return {
    runtime,
    getContext: () => context,
    reset: () => {
      context = undefined;
    },
  };
}

export interface TemporalObservatoryAudioHost {
  getContext(): AudioContextLike | undefined;
  getOutputState(): Pick<AudioEngineState, "muted" | "transport" | "visualOnly" | "volume">;
  stopLegacyPlayback?(): void;
  onDetail?(detail: string): void;
}

type ContextOscillator = ReturnType<AudioContextLike["createOscillator"]>;
type ContextGain = ReturnType<AudioContextLike["createGain"]>;

function clampGain(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export class TemporalObservatoryAudioPlayer {
  private readonly host: TemporalObservatoryAudioHost;
  private activeVoices: ContextOscillator[] = [];
  private activeContext: AudioContextLike | undefined;
  private masterGain: ContextGain | undefined;
  private playing = false;
  private playbackTimer: ReturnType<typeof setTimeout> | undefined;
  private scheduleStartTime: number | undefined;
  private detail = "Read-only tempo map pending.";

  constructor(host: TemporalObservatoryAudioHost) {
    this.host = host;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  currentDetail(): string {
    return this.detail;
  }

  private setDetail(detail: string): void {
    this.detail = detail;
    this.host.onDetail?.(detail);
  }

  private outputGain(): number {
    const state = this.host.getOutputState();
    if (state.visualOnly || state.muted) return 0;
    return clampGain(state.volume);
  }

  applyOutputState(): void {
    if (!this.masterGain || !this.activeContext) return;
    const when = Math.max(
      this.activeContext.currentTime,
      this.scheduleStartTime ?? this.activeContext.currentTime,
    );
    this.masterGain.gain.setValueAtTime(this.outputGain(), when);
  }

  playSchedule(schedule: TemporalSchedule, label?: string): boolean {
    if (!schedule || schedule.bars.length === 0 || schedule.microSteps.length === 0) {
      this.setDetail("No governed schedule is available.");
      return false;
    }
    const state = this.host.getOutputState();
    if (state.visualOnly) {
      this.stopInternal(false);
      this.setDetail("Visual-only mode is active. Governed groove was not scheduled.");
      return false;
    }
    if (state.transport !== "playing") {
      this.stopInternal(false);
      this.setDetail("Enable & play sound before starting a governed groove.");
      return false;
    }
    const context = this.host.getContext();
    if (!context) {
      this.stopInternal(false);
      this.setDetail("Enable & play sound before starting a governed groove.");
      return false;
    }
    if (schedule.bars.some((bar) => bar.office === null)) {
      this.setDetail("Boundary state has no office palette; governed playback is withheld (fail closed).");
      return false;
    }
    this.stopInternal(false);
    this.host.stopLegacyPlayback?.();
    const startTime = context.currentTime + TEMPORAL_START_LOOKAHEAD_SECONDS;
    const initialGain = this.outputGain();
    const masterGain = context.createGain();
    masterGain.connect(context.destination);
    masterGain.gain.setValueAtTime(initialGain, startTime);
    this.activeContext = context;
    this.masterGain = masterGain;
    this.scheduleStartTime = startTime;

    const stepsByBar = new Map<number, typeof schedule.microSteps>();
    for (const step of schedule.microSteps) {
      const list = stepsByBar.get(step.bar) ?? [];
      list.push(step);
      stepsByBar.set(step.bar, list);
    }

    for (const bar of schedule.bars) {
      const palette = OFFICE_PALETTES[bar.office as Governor];
      if (!palette) {
        throw new Error(`unknown office palette: ${String(bar.office)}`);
      }
      const preset = palette.preset;
      const barStart = startTime + bar.startMs / 1000;
      const barDuration = bar.durationMs / 1000;
      const barEnd = barStart + barDuration;
      const padReleaseEnd = barEnd + preset.releaseSeconds;
      for (const note of bar.chordMidi) {
        this.scheduleVoice(
          context,
          masterGain,
          note,
          preset,
          barStart,
          preset.gain * TEMPORAL_PAD_GAIN_SCALE,
          preset.attackSeconds,
          barEnd,
          padReleaseEnd,
        );
      }
      this.scheduleVoice(
        context,
        masterGain,
        bar.bassMidi,
        preset,
        barStart,
        preset.gain * TEMPORAL_BASS_GAIN_SCALE,
        preset.attackSeconds,
        barEnd,
        padReleaseEnd,
      );
      for (const step of stepsByBar.get(bar.bar) ?? []) {
        const onset = startTime + step.startMs / 1000;
        const duration = step.durationMs / 1000;
        const attack = Math.max(
          0.005,
          Math.min(preset.attackSeconds, TEMPORAL_PLUCK_ATTACK_SECONDS),
        );
        const release = Math.max(
          0.03,
          Math.min(preset.releaseSeconds, TEMPORAL_PLUCK_RELEASE_SECONDS),
        );
        const basePeak =
          preset.gain *
          TEMPORAL_LEAD_GAIN_SCALE *
          (step.projectionMode === "direct_orbit_pc" ? 1 : 0.85);
        this.scheduleVoice(
          context,
          masterGain,
          step.primaryMidi,
          preset,
          onset,
          basePeak,
          attack,
          onset + duration,
          onset + duration + release,
        );
        if (step.partnerMidi !== null) {
          this.scheduleVoice(
            context,
            masterGain,
            step.partnerMidi,
            preset,
            onset,
            basePeak * TEMPORAL_LEAD_PARTNER_GAIN_SCALE,
            attack,
            onset + duration,
            onset + duration + release,
          );
        }
      }
    }

    const totalEndSeconds = startTime + schedule.summary.totalDurationMs / 1000;
    masterGain.gain.setValueAtTime(initialGain, totalEndSeconds);
    masterGain.gain.linearRampToValueAtTime(
      0.0001,
      totalEndSeconds + TEMPORAL_TERMINAL_FADE_SECONDS,
    );
    this.playing = true;
    const playLabel = label ?? schedule.label;
    this.setDetail(
      `Governed groove scheduled: ${schedule.summary.barCount} bars, ${schedule.summary.microStepCount} steps, ${schedule.summary.totalDurationMs} ms (${playLabel}).`,
    );
    const delayMs = Math.max(
      0,
      Math.floor(
        (totalEndSeconds +
          TEMPORAL_TERMINAL_FADE_SECONDS -
          context.currentTime) *
          1000,
      ) + 40,
    );
    this.playbackTimer = setTimeout(() => {
      if (!this.playing) return;
      this.stopInternal(false);
      this.setDetail("Governed groove complete.");
    }, delayMs);
    return true;
  }

  private scheduleVoice(
    context: AudioContextLike,
    masterGain: ContextGain,
    midiNote: number,
    preset: TimbrePreset,
    start: number,
    peakGain: number,
    attackSeconds: number,
    sustainUntil: number,
    releaseEnd: number,
  ): void {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const frequency = midiToFrequency(Math.trunc(midiNote));
    oscillator.type = preset.waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.detune.setValueAtTime(preset.detuneCents, start);
    const safePeak = Math.max(0.0001, peakGain);
    const attack = Math.max(0.001, attackSeconds);
    const attackEnd = start + attack;
    const sustain = Math.max(attackEnd, sustainUntil);
    const end = Math.max(sustain, releaseEnd);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.linearRampToValueAtTime(safePeak, attackEnd);
    envelope.gain.setValueAtTime(safePeak, sustain);
    envelope.gain.linearRampToValueAtTime(0.0001, end);
    oscillator.connect(envelope).connect(masterGain);
    oscillator.onended = () => {
      this.activeVoices = this.activeVoices.filter((voice) => voice !== oscillator);
    };
    this.activeVoices.push(oscillator);
    oscillator.start(start);
    oscillator.stop(end + 0.01);
  }

  stop(): void {
    this.stopInternal(true);
  }

  private stopInternal(announce: boolean): void {
    if (this.playbackTimer !== undefined) {
      clearTimeout(this.playbackTimer);
      this.playbackTimer = undefined;
    }
    const wasPlaying = this.playing;
    const context = this.activeContext;
    const stopAt = (context?.currentTime ?? 0) + TEMPORAL_STOP_FADE_SECONDS;
    if (this.masterGain) {
      try {
        this.masterGain.gain.setValueAtTime(0.0001, context?.currentTime ?? 0);
      } catch {
        // Ignore a closed context during teardown.
      }
    }
    for (const oscillator of this.activeVoices) {
      try {
        oscillator.stop(stopAt);
      } catch {
        // Ignore an oscillator already stopped by its own schedule.
      }
    }
    this.activeVoices = [];
    this.masterGain?.disconnect?.();
    this.masterGain = undefined;
    this.activeContext = undefined;
    this.scheduleStartTime = undefined;
    this.playing = false;
    if (announce || wasPlaying) {
      this.setDetail("Governed groove stopped.");
    }
  }

  dispose(): void {
    this.stopInternal(false);
  }
}
