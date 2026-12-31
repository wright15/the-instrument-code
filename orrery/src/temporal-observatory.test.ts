import { describe, expect, it } from "vitest";

import { OFFICE_PALETTES, type AudioContextLike, type AudioEngineState, type AudioRuntime } from "./audio";
import type { Governor } from "./types";
import {
  TEMPORAL_OBSERVATORY_BUNDLE,
  TEMPORAL_BENCHMARK_KEYS,
  compileRouteTemporalSchedule,
  encodeTemporalMidi,
  liftNodeSchedule,
  parseTemporalMidi,
  temporalMaskRecord,
  type TemporalHopSpec,
  type TemporalSchedule,
} from "./temporal-observatory";
import {
  TEMPORAL_BASS_GAIN_SCALE,
  TEMPORAL_LEAD_GAIN_SCALE,
  TEMPORAL_LEAD_PARTNER_GAIN_SCALE,
  TEMPORAL_PAD_GAIN_SCALE,
  TEMPORAL_START_LOOKAHEAD_SECONDS,
  TEMPORAL_TERMINAL_FADE_SECONDS,
  TemporalObservatoryAudioPlayer,
  createSharedAudioRuntime,
} from "./temporal-observatory-audio";

const PYTHON_BENCHMARK_MIDI_SHA256: Record<string, string> = {
  andalusian_bridge: "48f811ec9a33afe99284be8c037f1b69f50bedfe27b2e41cd0c4bba2381b0827",
  modal_triangle: "d3e15a055328dde1bb3a5888322edca3951f8c44945e607001437173287abc8d",
  elastic_k_arc: "2d72f25e2749f54ad5fcab2ba5e6036e0957484e9d9af0a4ebada76ff0b5e9ad",
};

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes as unknown as BufferSource);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const CLASSIC_TRIANGLE: TemporalHopSpec[] = [
  { node: "2741@0", degree: 1, stride: 2, depth: 4, k: 12, role: "dwell" },
  { node: "2485@0", degree: 5, stride: 2, depth: 3, k: 5, role: "transit" },
  { node: "1717@0", degree: 1, stride: 2, depth: 4, k: 12, role: "dwell" },
  { node: "2485@0", degree: 3, stride: 2, depth: 3, k: 5, role: "transit" },
  { node: "2773@0", degree: 1, stride: 2, depth: 4, k: 12, role: "dwell" },
  { node: "2485@0", degree: 5, stride: 2, depth: 3, k: 5, role: "transit" },
  { node: "2741@0", degree: 1, stride: 2, depth: 4, k: 12, role: "dwell" },
];

function compareSchedule(actual: TemporalSchedule, expected: TemporalSchedule): void {
  expect(actual.summary).toEqual(expected.summary);
  expect(actual.solver).toEqual(expected.solver);
  expect(actual.bars).toEqual(expected.bars);
  expect(actual.microSteps).toEqual(expected.microSteps);
}

describe("temporal observatory read model", () => {
  it("verifies 462 -> 386 -> 289 -> 30 taxonomy integrity", () => {
    const summary = TEMPORAL_OBSERVATORY_BUNDLE.taxonomySummary;
    expect(summary.maskCount).toBe(462);
    expect(summary.liftedNodeCount).toBe(5544);
    expect(summary.playableMaskCount).toBe(308);
    expect(summary.boundaryMaskCount).toBe(154);
    expect(summary.distinct).toEqual({ weightVectors: 386, dwellDurations: 289, transitDurations: 30 });
    expect(summary.dwellSingletonCount).toBe(202);
    expect(summary.chiralMirror.achiralMasks).toBe(10);
    expect(summary.chiralMirror.chiralMasks).toBe(452);
    expect(summary.chiralMirror.chiralMirrorDwellCollisions).toBe(0);
    expect(Object.keys(TEMPORAL_OBSERVATORY_BUNDLE.masks).length).toBe(462);
    expect(Object.keys(TEMPORAL_OBSERVATORY_BUNDLE.subnodeCatalog).length).toBe(330);
  });

  it("reproduces the 3 L41 benchmark schedules and MIDI bytes exactly", async () => {
    for (const key of TEMPORAL_BENCHMARK_KEYS) {
      const entry = TEMPORAL_OBSERVATORY_BUNDLE.benchmarks[key];
      const compiled = compileRouteTemporalSchedule(entry.specs, {
        label: entry.label,
      });
      compareSchedule(compiled, entry.schedule);
      const midi = encodeTemporalMidi(compiled);
      expect(await sha256Hex(midi)).toBe(PYTHON_BENCHMARK_MIDI_SHA256[key]);
      const parsed = parseTemporalMidi(midi);
      expect(parsed.format).toBe(1);
      expect(parsed.trackCount).toBe(3);
      expect(parsed.division).toBe(480);
      const meterEvents = parsed.tracks[0].filter(
        (event) => event.kind === "meta" && event.metaType === 0x58,
      );
      expect(meterEvents.length).toBeGreaterThan(0);
      expect(meterEvents.every((event) => event.data?.[2] === 24 && event.data?.[3] === 8)).toBe(true);
      const padNotes = parsed.tracks[1]
        .filter((event) => event.kind === "note-on")
        .map((event) => event.note as number);
      const leadNotes = parsed.tracks[2]
        .filter((event) => event.kind === "note-on")
        .map((event) => event.note as number);
      expect(padNotes.length).toBeGreaterThan(0);
      expect(leadNotes.length).toBeGreaterThan(0);
      const barContainer = new Map<number, Set<number>>();
      for (const bar of entry.schedule.bars) {
        barContainer.set(bar.bar, new Set(bar.pitchClasses));
      }
      const barSpans = entry.schedule.bars.map((bar) => ({
        start: bar.startMidiTick,
        end: bar.startMidiTick + bar.durationMidiTicks,
        container: new Set(bar.pitchClasses),
      }));
      for (const step of entry.schedule.microSteps) {
        const container = barContainer.get(step.bar) as Set<number>;
        expect(container.has(step.emittedPc)).toBe(true);
        expect(container.has(step.primaryPc)).toBe(true);
        if (step.partnerPc !== null) expect(container.has(step.partnerPc)).toBe(true);
        expect(step.midiOffTick).toBe(step.midiOnsetTick + step.midiDurationTicks);
      }
      for (const track of [parsed.tracks[1], parsed.tracks[2]]) {
        for (const event of track) {
          if (event.kind !== "note-on") continue;
          const span = barSpans.find((candidate) => event.tick >= candidate.start && event.tick < candidate.end);
          expect(span).toBeDefined();
          expect(span?.container.has((event.note as number) % 12)).toBe(true);
        }
      }
      const noteOffs = parsed.tracks[2].filter((event) => event.kind === "note-off");
      expect(noteOffs.length).toBeGreaterThan(0);
      const deltas = new Set(
        noteOffs.map((event) => {
          const onset = parsed.tracks[2].find(
            (candidate) =>
              candidate.kind === "note-on" &&
              candidate.note === event.note &&
              candidate.tick <= event.tick,
          );
          return event.tick - (onset?.tick ?? 0);
        }),
      );
      expect(deltas.size).toBeGreaterThan(1);
    }
  });

  it("reproduces the 7-bar triangle S_16 prefix scan [0, 0, 11, 11, 0, 0, 11]", () => {
    const schedule = compileRouteTemporalSchedule(CLASSIC_TRIANGLE, {
      label: "l42-classic-triangle",
    });
    expect(schedule.summary.sequentialQStates).toEqual([0, 0, 11, 11, 0, 0, 11]);
    expect(schedule.summary.prefixScanStates).toEqual([0, 0, 11, 11, 0, 0, 11]);
    expect(schedule.summary.prefixScanMatch).toBe(true);
    expect(schedule.summary.closureFailures).toBe(0);
  });

  it("lifts any mask@phase schedule equivariantly across all 12 phases", () => {
    const maskIds = [2741, 2773, 1453, 1387, 1709, 2477, 1001, 1087];
    for (const maskId of maskIds) {
      const record = temporalMaskRecord(maskId);
      expect(record).not.toBeNull();
      const baseline = liftNodeSchedule(maskId, 0, 12, 0);
      for (let phase = 1; phase < 12; phase += 1) {
        const lifted = liftNodeSchedule(maskId, phase, 12, 0);
        expect(lifted.bars).toHaveLength(1);
        expect(lifted.microSteps).toHaveLength(12);
        expect(lifted.bars[0].phase).toBe(phase);
        expect(lifted.bars[0].stepTicks).toEqual(baseline.bars[0].stepTicks);
        expect(lifted.bars[0].weights).toEqual(baseline.bars[0].weights);
        expect(lifted.bars[0].tierLabels).toEqual(baseline.bars[0].tierLabels);
        expect(lifted.microSteps.map((s) => s.emittedPc)).toEqual(
          baseline.microSteps.map((s) => (s.emittedPc + phase) % 12),
        );
        expect(lifted.microSteps.map((s) => s.durationTicks)).toEqual(
          baseline.microSteps.map((s) => s.durationTicks),
        );
        expect(lifted.microSteps.map((s) => s.tierLabel)).toEqual(
          baseline.microSteps.map((s) => s.tierLabel),
        );
        expect(lifted.summary.outOfMaskSteps).toBe(0);
        expect(lifted.summary.closureFailures).toBe(0);
      }
    }
  });

  it("fails closed on boundary masks", () => {
    const boundary = Object.values(TEMPORAL_OBSERVATORY_BUNDLE.masks).find(
      (mask) => !mask.playable,
    );
    expect(boundary).toBeDefined();
    if (!boundary) return;
    expect(() => liftNodeSchedule(boundary.stateId, 0, 12, 0)).toThrow(/boundary bar forbidden/);
  });
});

class FakeParam {
  readonly values: number[] = [];
  readonly events: Array<{ kind: "set" | "ramp"; value: number; time: number }> = [];

  setValueAtTime(value: number, time: number): void {
    this.values.push(value);
    this.events.push({ kind: "set", value, time });
  }

  linearRampToValueAtTime(value: number, time: number): void {
    this.values.push(value);
    this.events.push({ kind: "ramp", value, time });
  }
}

class FakeNode {
  connections = 0;
  disconnected = false;

  connect(destination: unknown): this {
    void destination;
    this.connections += 1;
    return this;
  }

  disconnect(): void {
    this.disconnected = true;
  }
}

class FakeGainNode extends FakeNode {
  readonly gain = new FakeParam();
}

class FakeOscillatorNode extends FakeNode {
  readonly detune = new FakeParam();
  readonly frequency = new FakeParam();
  onended: (() => void) | null = null;
  readonly startTimes: number[] = [];
  readonly stopTimes: number[] = [];
  type: OscillatorType = "sine";

  start(when = 0): void {
    this.startTimes.push(when);
  }

  stop(when = 0): void {
    this.stopTimes.push(when);
  }
}

class FakeBufferSourceNode extends FakeNode {
  buffer: { duration: number } | null = null;
  loop = false;
  loopEnd = 0;
  loopStart = 0;
  onended: (() => void) | null = null;

  start(): void {}
  stop(): void {}
}

class FakeAudioContext implements AudioContextLike {
  currentTime = 4;
  readonly destination = new FakeNode();
  readonly gains: FakeGainNode[] = [];
  readonly oscillators: FakeOscillatorNode[] = [];

  close(): Promise<void> {
    return Promise.resolve();
  }

  createBufferSource(): FakeBufferSourceNode {
    return new FakeBufferSourceNode();
  }

  createGain(): FakeGainNode {
    const gain = new FakeGainNode();
    this.gains.push(gain);
    return gain;
  }

  createOscillator(): FakeOscillatorNode {
    const oscillator = new FakeOscillatorNode();
    this.oscillators.push(oscillator);
    return oscillator;
  }

  decodeAudioData(): Promise<{ duration: number }> {
    return Promise.resolve({ duration: 2 });
  }

  resume(): Promise<void> {
    return Promise.resolve();
  }

  suspend(): Promise<void> {
    return Promise.resolve();
  }
}

function outputState(
  overrides: Partial<Pick<AudioEngineState, "muted" | "transport" | "visualOnly" | "volume">> = {},
): Pick<AudioEngineState, "muted" | "transport" | "visualOnly" | "volume"> {
  return {
    muted: false,
    transport: "playing",
    visualOnly: false,
    volume: 0.65,
    ...overrides,
  };
}

describe("temporal observatory WebAudio groove player", () => {
  it("never creates or uses an AudioContext before an explicit gesture", () => {
    const shared = createSharedAudioRuntime();
    expect(shared.getContext()).toBeUndefined();
    const context = new FakeAudioContext();
    const player = new TemporalObservatoryAudioPlayer({
      getContext: () => shared.getContext(),
      getOutputState: () => outputState(),
    });
    const schedule = liftNodeSchedule(2741, 0, 12, 0);
    expect(player.playSchedule(schedule)).toBe(false);
    expect(shared.getContext()).toBeUndefined();
    expect(context.oscillators).toHaveLength(0);
    player.dispose();
  });

  it("suppresses scheduling in visual-only mode or while transport is not playing", () => {
    const context = new FakeAudioContext();
    const player = new TemporalObservatoryAudioPlayer({
      getContext: () => context,
      getOutputState: () => outputState({ visualOnly: true }),
    });
    const schedule = liftNodeSchedule(2741, 0, 12, 0);
    expect(player.playSchedule(schedule)).toBe(false);
    expect(context.gains).toHaveLength(0);
    expect(context.oscillators).toHaveLength(0);
    player.dispose();

    const pausedPlayer = new TemporalObservatoryAudioPlayer({
      getContext: () => context,
      getOutputState: () => outputState({ transport: "paused" }),
    });
    expect(pausedPlayer.playSchedule(schedule)).toBe(false);
    expect(context.gains).toHaveLength(0);
    pausedPlayer.dispose();
  });

  it("schedules pad, bass, lead dyads, exact tick offsets, cross-bar release overlap, and 50 ms terminal fade", () => {
    const context = new FakeAudioContext();
    let legacyStopped = 0;
    const player = new TemporalObservatoryAudioPlayer({
      getContext: () => context,
      getOutputState: () => outputState({ volume: 0.8 }),
      stopLegacyPlayback: () => {
        legacyStopped += 1;
      },
    });
    const schedule = compileRouteTemporalSchedule(CLASSIC_TRIANGLE.slice(0, 2), {
      label: "l42-overlap-test",
    });
    const started = player.playSchedule(schedule);
    expect(started).toBe(true);
    expect(legacyStopped).toBe(1);
    expect(player.isPlaying()).toBe(true);
    const startTime = context.currentTime + TEMPORAL_START_LOOKAHEAD_SECONDS;
    const firstBar = schedule.bars[0];
    const secondBar = schedule.bars[1];
    const firstRecord = temporalMaskRecord(firstBar.office === null ? 0 : 2741);
    expect(firstRecord).not.toBeNull();
    const firstPreset = OFFICE_PALETTES[firstBar.office as Governor].preset;
    const secondPreset = OFFICE_PALETTES[secondBar.office as Governor].preset;
    expect(firstPreset).toBeDefined();
    expect(secondPreset).toBeDefined();

    const firstBarEnd = startTime + firstBar.durationMs / 1000;
    const secondBarStart = startTime + secondBar.startMs / 1000;
    expect(secondBarStart).toBe(firstBarEnd);
    const expectedPadStop = firstBarEnd + firstPreset.releaseSeconds + 0.01;
    const padAndBassCount = firstBar.chordMidi.length + 1;
    const firstBarPadVoices = context.oscillators.slice(0, padAndBassCount);
    for (const voice of firstBarPadVoices) {
      expect(voice.startTimes[0]).toBe(startTime);
      expect(voice.stopTimes[0]).toBeCloseTo(expectedPadStop, 6);
    }
    expect(expectedPadStop).toBeGreaterThan(secondBarStart);

    const firstGain = context.gains[0];
    expect(firstGain.gain.events[0]).toEqual({ kind: "set", value: 0.8, time: startTime });
    const totalEnd = startTime + schedule.summary.totalDurationMs / 1000;
    const fadeEvent = firstGain.gain.events.find(
      (event) => event.kind === "ramp" && Math.abs(event.time - (totalEnd + TEMPORAL_TERMINAL_FADE_SECONDS)) < 1e-9,
    );
    expect(fadeEvent).toEqual({
      kind: "ramp",
      value: 0.0001,
      time: totalEnd + TEMPORAL_TERMINAL_FADE_SECONDS,
    });

    const presets = new Map<number, typeof firstPreset>();
    for (const bar of schedule.bars) {
      presets.set(bar.bar, OFFICE_PALETTES[bar.office as Governor].preset);
    }
    const firstBarSteps = schedule.microSteps.filter((step) => step.bar === 1);
    expect(firstBarSteps.length).toBeGreaterThan(0);
    const firstLeadStep = firstBarSteps[0];
    const firstLeadPreset = presets.get(firstLeadStep.bar) ?? firstPreset;
    const leadPeak =
      firstLeadPreset.gain *
      TEMPORAL_LEAD_GAIN_SCALE *
      (firstLeadStep.projectionMode === "direct_orbit_pc" ? 1 : 0.85);
    const firstLeadOnset = startTime + firstLeadStep.startMs / 1000;
    expect(firstLeadOnset).toBe(startTime + firstLeadStep.startTick * 0.15);
    const hasClose = (values: readonly number[], target: number): boolean =>
      values.some((value) => Math.abs(value - target) < 1e-6);
    const primaryOscillator = context.oscillators[padAndBassCount];
    expect(primaryOscillator.startTimes[0]).toBe(firstLeadOnset);
    const primaryEnvelope = context.gains[padAndBassCount + 1];
    expect(hasClose(primaryEnvelope.gain.values, leadPeak)).toBe(true);
    if (firstLeadStep.partnerMidi !== null) {
      const partnerOscillator = context.oscillators[padAndBassCount + 1];
      expect(partnerOscillator.startTimes[0]).toBe(firstLeadOnset);
      const partnerEnvelope = context.gains[padAndBassCount + 2];
      expect(
        hasClose(partnerEnvelope.gain.values, leadPeak * TEMPORAL_LEAD_PARTNER_GAIN_SCALE),
      ).toBe(true);
    }
    // Pad and bass gain scales are applied to the first bar's palette.
    expect(
      hasClose(context.gains[1].gain.values, firstPreset.gain * TEMPORAL_PAD_GAIN_SCALE),
    ).toBe(true);
    expect(
      hasClose(
        context.gains[firstBar.chordMidi.length + 1].gain.values,
        firstPreset.gain * TEMPORAL_BASS_GAIN_SCALE,
      ),
    ).toBe(true);

    // Mute/volume updates apply to the active master gain when not visual-only.
    player.applyOutputState();
    expect(player.isPlaying()).toBe(true);
    player.stop();
    expect(player.isPlaying()).toBe(false);
    expect(firstGain.gain.values).toContain(0.0001);
    player.dispose();
  });

  it("respects mute and coordinates stop with the legacy audio engine", () => {
    const context = new FakeAudioContext();
    let muted = true;
    let legacyStopped = 0;
    const player = new TemporalObservatoryAudioPlayer({
      getContext: () => context,
      getOutputState: () => outputState({ muted, volume: 0.4 }),
      stopLegacyPlayback: () => {
        legacyStopped += 1;
      },
    });
    const schedule = liftNodeSchedule(2773, 0, 12, 0);
    expect(player.playSchedule(schedule)).toBe(true);
    expect(legacyStopped).toBe(1);
    const masterGain = context.gains[0];
    expect(masterGain.gain.events[0].value).toBe(0);
    muted = false;
    player.applyOutputState();
    expect(masterGain.gain.values).toContain(0.4);
    player.stop();
    expect(player.currentDetail()).toBe("Governed groove stopped.");
    player.dispose();
  });

  it("provides a shared AudioRuntime factory that only creates a context on demand", () => {
    const shared = createSharedAudioRuntime();
    expect(shared.getContext()).toBeUndefined();
    const runtime: AudioRuntime = shared.runtime;
    expect(typeof runtime.fetchAudio).toBe("function");
    expect(shared.getContext()).toBeUndefined();
    shared.reset();
    expect(shared.getContext()).toBeUndefined();
  });
});

