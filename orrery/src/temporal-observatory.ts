import bundleText from "./generated/temporal-observatory.v1.json?raw";
import type { Governor } from "./types";

export const TEMPORAL_OBSERVATORY_SCHEMA_VERSION = "harmonic-orrery.temporal-observatory.v1";
export const TEMPORAL_OBSERVATORY_BUNDLE_ID = "TEMPORAL_OBSERVATORY_V1";
export const TEMPORAL_TICK_MS = 150;
export const TEMPORAL_TICKS_PER_QUARTER = 480;
export const TEMPORAL_MS_PER_QUARTER = 600;
export const TEMPORAL_DWELL_BUDGET_TICKS = 24;
export const TEMPORAL_TRANSIT_BUDGET_TICKS = 12;
export const TEMPORAL_LEGACY_TRANSIT_BUDGET_TICKS = 10;
export const TEMPORAL_ELASTIC_K = [5, 6, 8, 12, 16] as const;
export const TEMPORAL_DWELL_ELASTIC_K = [8, 12, 16] as const;
export const TEMPORAL_TRANSIT_ELASTIC_K = [5, 6] as const;
export const TEMPORAL_PROJECTION_MODE_CODES = [
  "direct_orbit_pc",
  "degree_modulo_7",
  "still_set_hold",
] as const;
export const TEMPORAL_LEAD_MODES = [
  "off",
  "governed",
  "governed_dyads_downbeat",
  "governed_dyads_structural",
  "governed_dyads_alternating",
  "governed_dyads_chord_responsive",
] as const;
export const TEMPORAL_DYAD_MODES = [
  "governed_dyads_downbeat",
  "governed_dyads_structural",
  "governed_dyads_alternating",
  "governed_dyads_chord_responsive",
] as const;
export const TEMPORAL_BENCHMARK_KEYS = [
  "andalusian_bridge",
  "modal_triangle",
  "elastic_k_arc",
] as const;

export type TemporalBarMode = "z12" | "canonical" | "legacy";
export type TemporalLeadMode = (typeof TEMPORAL_LEAD_MODES)[number];
export type TemporalDyadMode = (typeof TEMPORAL_DYAD_MODES)[number];
export type TemporalBenchmarkKey = (typeof TEMPORAL_BENCHMARK_KEYS)[number];
export type TemporalRole = "dwell" | "transit";
export type TemporalProjectionMode = (typeof TEMPORAL_PROJECTION_MODE_CODES)[number];

export interface TemporalMeterSpec {
  numerator: number;
  denominator: number;
  denomPow2: number;
  meter: string;
  barBudgetTicks: number;
  elasticK: number;
  focalSetClass: string;
  accentSubdivisionTicks: number;
  accentGroupCount: number;
  smf58Bytes: number[];
  quarterBeats: number;
  closingTicks: number;
}

export interface TemporalSubnodeCatalogEntry {
  baseSubnodeId: string;
  setClassId: string;
  rootPc: number;
  pitchClasses: number[];
  isBridge: boolean;
  isCornerstone: boolean;
  snapTable: number[];
}

export interface TemporalBaseProjection {
  emittedPc: number[];
  modeCode: number[];
  orbitIndex: number[];
}

export interface TemporalPhase0StackRow {
  rotation: number;
  rootDegree: number;
  rootPc: number;
  shape: number[];
  orderedPcs: number[];
  pitchClasses: number[];
  chordMidi: number[];
  bassMidi: number;
}

export interface TemporalCanonicalPhase0Stacks {
  defaultDwell: { k: number; degree: number; stride: number; depth: number; rotation: number };
  defaultTransit: { k: number; degree: number; stride: number; depth: number; rotation: number };
  dwellK12Depth4: TemporalPhase0StackRow[];
  transitK5Depth3: TemporalPhase0StackRow[];
}

export interface TemporalTemplateStep {
  sub: number;
  emittedPc: number;
  primaryPc: number;
  partnerPc: number | null;
  snapped: boolean;
  structural: boolean;
  unsafeLanding: boolean;
}

export interface TemporalCanonicalTemplate {
  k: number;
  role: string;
  degree: number;
  stride: number;
  depth: number;
  rotation: number;
  rootDegree: number;
  rootPc: number;
  chaldeanDegree: number;
  shape: number[];
  chordPcs: number[];
  chordMidi: number[];
  inversion: number;
  bassPc: number;
  bassMidi: number;
  stepTicks: number[];
  qStateIn: number;
  qStateOut: number;
  steps: TemporalTemplateStep[];
}

export interface TemporalMaskRecord {
  stateId: number;
  office: Governor | null;
  officeStatus: "available" | "withheld";
  registerOffset: number;
  playable: boolean;
  role: string;
  tier: string | null;
  forte: string;
  chirality: string;
  i0MirrorMask: number;
  basePitchClasses: number[];
  baseContainer: number[];
  anchoredSubnodeIds: string[];
  focalSetClass: string;
  focalSelectionMode: string;
  weights: number[];
  tierLabels: string[];
  degrees: number[];
  dwellDuration: number[];
  dwellClusterSize: number;
  isDwellSingleton: boolean;
  transitDuration: number[];
  transitClusterSize: number;
  transitLegacyDuration: number[];
  snaps: number;
  qCarried: number;
  dwellMeter: TemporalMeterSpec;
  dwellK8Meter: TemporalMeterSpec;
  dwellK16Meter: TemporalMeterSpec;
  transitMeter: TemporalMeterSpec;
  transitK6Meter: TemporalMeterSpec;
  transitLegacyMeter: TemporalMeterSpec;
  s16DwellTransfer: number[];
  s16TransitTransfer: number[];
  s16TransitK6Transfer: number[];
  s16DwellK8Transfer: number[];
  s16DwellK16Transfer: number[];
  baseProjection: TemporalBaseProjection | null;
  canonicalPhase0Stacks: TemporalCanonicalPhase0Stacks | null;
  canonicalPhase0DwellTemplate: TemporalCanonicalTemplate | null;
  canonicalPhase0TransitTemplate: TemporalCanonicalTemplate | null;
}

export interface TemporalMicroStep {
  bar: number;
  sub: number;
  node: string;
  office: Governor | null;
  startTick: number;
  durationTicks: number;
  startMs: number;
  durationMs: number;
  tierLabel: string;
  temporalWeight: number;
  emittedPc: number;
  primaryPc: number;
  partnerPc: number | null;
  emittedMidi: number;
  primaryMidi: number;
  partnerMidi: number | null;
  midiOnsetTick: number;
  midiDurationTicks: number;
  midiOffTick: number;
  projectionMode: TemporalProjectionMode;
  governanceAction: string;
  focalHit: boolean;
  orbitIndex: number | null;
  snapped: boolean;
  structural: boolean;
  unsafeLanding: boolean;
}

export interface TemporalBar {
  bar: number;
  node: string;
  office: Governor | null;
  role: string;
  k: number;
  phase: number;
  focalSetClass: string;
  pitchClasses: number[];
  degree: number;
  stride: number;
  depth: number;
  rotation: number;
  rootDegree: number;
  rootPc: number;
  chaldeanDegree: number;
  shape: number[];
  chordPcs: number[];
  chordMidi: number[];
  inversion: number;
  bassPc: number;
  bassMidi: number;
  startTick: number;
  durationTicks: number;
  startMs: number;
  durationMs: number;
  startMidiTick: number;
  durationMidiTicks: number;
  stepTicks: number[];
  weights: number[];
  tierLabels: string[];
  closureOk: boolean;
  meter: TemporalMeterSpec;
  meterChangedFromPrev: boolean;
  emittedPcWeightedNum: number;
  primaryPcWeightedNum: number;
  durationTicksDen: number;
  emittedPcWeightedPair: [number, number];
  primaryPcWeightedPair: [number, number];
  qStateIn: number;
  qStateOut: number;
}

export interface TemporalScheduleSummary {
  barCount: number;
  microStepCount: number;
  totalTicks: number;
  totalDurationMs: number;
  closureFailures: number;
  modalColorPassSteps: number;
  outOfMaskSteps: number;
  outOfMaskLeadSteps: number;
  dyadSteps: number;
  dyadUnisonLeaks: number;
  unsafeStructuralLandings: number;
  unsafeLandingSteps: number;
  meterChangeCount: number;
  prefixScanMatch: boolean;
  prefixScanStates: number[];
  sequentialQStates: number[];
  tierCounts: Record<string, number>;
}

export interface TemporalSchedule {
  schemaVersion: "governed-loop.l41-temporal-observatory.v1";
  label: string;
  directive: "L41-TEMPORAL-NODE-OBSERVATORY";
  tickMs: number;
  barMode: TemporalBarMode;
  leadMode: TemporalLeadMode;
  elasticK: number[];
  solver: {
    mode: "voice_lead" | "explicit";
    rotationPath: number[];
    totalDisplacement: number;
  };
  bars: TemporalBar[];
  microSteps: TemporalMicroStep[];
  summary: TemporalScheduleSummary;
}

export interface TemporalHopSpec {
  node: string;
  degree?: number;
  stride?: number;
  depth?: number;
  k: number;
  role?: TemporalRole;
  rotation?: number;
}

export interface TemporalScheduleOptions {
  label?: string;
  barMode?: TemporalBarMode;
  voiceLead?: boolean;
  leadMode?: TemporalLeadMode;
  tickMs?: number;
  initialQ?: number;
}

export interface TemporalBenchmarkEntry {
  key: TemporalBenchmarkKey;
  label: string;
  specs: TemporalHopSpec[];
  schedule: TemporalSchedule;
}

export interface TemporalLiftOptions {
  degree?: number;
  stride?: number;
  depth?: number;
  rotation?: number;
  role?: TemporalRole;
  barMode?: TemporalBarMode;
  voiceLead?: boolean;
  leadMode?: TemporalLeadMode;
  tickMs?: number;
  label?: string;
}

export interface TemporalObservatoryBundle {
  schemaVersion: typeof TEMPORAL_OBSERVATORY_SCHEMA_VERSION;
  bundleId: typeof TEMPORAL_OBSERVATORY_BUNDLE_ID;
  authorityBoundary: "planning_evidence";
  admissionEffect: "none";
  authorityNote: string;
  globalCHNull: true;
  causationClaim: false;
  physicalQuantityClaim: false;
  gov517_correspondence_claimed: false;
  tierClassifier: false;
  llmCalls: 0;
  generator: string;
  generatorSha256: string;
  invocationArgs: unknown[];
  generatedAt: string;
  sources: Array<{ artifact: string; sha256: string }>;
  constants: {
    tickMs: number;
    ticksPerQuarter: number;
    msPerQuarter: number;
    dwellBudgetTicks: number;
    transitBudgetTicks: number;
    legacyTransitBudgetTicks: number;
    elasticK: number[];
    dwellElasticK: number[];
    transitElasticK: number[];
    s16Size: number;
    phaseCount: number;
    qStateCount: number;
    liftedNodeCount: number;
  };
  taxonomySummary: {
    schemaVersion: string;
    phaseRoot: string;
    maskCount: number;
    liftedNodeCount: number;
    playableMaskCount: number;
    boundaryMaskCount: number;
    distinct: { weightVectors: number; dwellDurations: number; transitDurations: number };
    dwellClusterSizeHistogram: Record<string, number>;
    transitClusterSizeHistogram: Record<string, number>;
    dwellSingletonCount: number;
    chiralMirror: {
      achiralMasks: number;
      achiralMaskIds: number[];
      chiralMasks: number;
      sameDwellAsI0: number;
      chiralMirrorDwellCollisions: number;
      sameTransitAsI0: number;
    };
    qZeroFixedPointMasks: number;
    tieBreakQinSensitiveDwellNodes: number;
    coordinateTotals: {
      phase0PcSumTotal: number;
      phase11PcSumTotal: number;
      phase0Mean: number;
      phase11Mean: number;
    };
  };
  q1Table: number[];
  traversalCycle: number[];
  stillSet: number[];
  modeCodeVocabulary: string[];
  subnodeCatalog: Record<string, TemporalSubnodeCatalogEntry>;
  masks: Record<string, TemporalMaskRecord>;
  benchmarks: Record<TemporalBenchmarkKey, TemporalBenchmarkEntry>;
  bundleFingerprint: string;
}

export class TemporalObservatoryCompatibilityError extends Error {}

const TRAVERSAL_CYCLE = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5] as const;
const NATIVE_SET_CLASS_PRIORITY = [
  "5-27",
  "5-23",
  "5-25",
  "5-29",
  "5-20",
  "5-Z12",
  "5-24",
  "5-34",
] as const;
const DYAD_PARTNER_INTERVALS = [3, 4, 8, 9, 7, 5] as const;

export const TEMPORAL_OBSERVATORY_BUNDLE: TemporalObservatoryBundle = JSON.parse(
  bundleText,
) as TemporalObservatoryBundle;

export function parseTemporalObservatory(value: unknown): TemporalObservatoryBundle {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TemporalObservatoryCompatibilityError("temporal observatory bundle must be an object");
  }
  const bundle = value as Partial<TemporalObservatoryBundle>;
  if (
    bundle.schemaVersion !== TEMPORAL_OBSERVATORY_SCHEMA_VERSION ||
    bundle.bundleId !== TEMPORAL_OBSERVATORY_BUNDLE_ID
  ) {
    throw new TemporalObservatoryCompatibilityError("unsupported temporal observatory bundle");
  }
  if (
    bundle.authorityBoundary !== "planning_evidence" ||
    bundle.admissionEffect !== "none" ||
    bundle.globalCHNull !== true ||
    bundle.causationClaim !== false ||
    bundle.physicalQuantityClaim !== false ||
    bundle.gov517_correspondence_claimed !== false ||
    bundle.tierClassifier !== false ||
    bundle.llmCalls !== 0
  ) {
    throw new TemporalObservatoryCompatibilityError("temporal observatory guard flags invalid");
  }
  if (!bundle.masks || typeof bundle.masks !== "object") {
    throw new TemporalObservatoryCompatibilityError("temporal observatory masks missing");
  }
  const maskRecords = Object.values(bundle.masks);
  if (maskRecords.length !== 462) {
    throw new TemporalObservatoryCompatibilityError("temporal observatory must contain 462 masks");
  }
  if (!bundle.subnodeCatalog || Object.keys(bundle.subnodeCatalog).length !== 330) {
    throw new TemporalObservatoryCompatibilityError("temporal observatory subnode catalog must contain 330 entries");
  }
  if (
    !Array.isArray(bundle.q1Table) ||
    bundle.q1Table.length !== 16 ||
    !Array.isArray(bundle.traversalCycle) ||
    bundle.traversalCycle.length !== 12
  ) {
    throw new TemporalObservatoryCompatibilityError("temporal observatory transfer tables invalid");
  }
  if (!bundle.benchmarks || typeof bundle.benchmarks !== "object") {
    throw new TemporalObservatoryCompatibilityError("temporal observatory benchmarks missing");
  }
  for (const key of TEMPORAL_BENCHMARK_KEYS) {
    const entry = bundle.benchmarks[key];
    if (!entry || !entry.schedule || !Array.isArray(entry.schedule.bars)) {
      throw new TemporalObservatoryCompatibilityError(`temporal observatory benchmark ${key} missing`);
    }
  }
  return bundle as TemporalObservatoryBundle;
}

export function temporalObservatoryView(
  input: unknown = TEMPORAL_OBSERVATORY_BUNDLE,
):
  | { state: "ready"; bundle: TemporalObservatoryBundle; notice: string }
  | { state: "loading" | "unavailable" | "incompatible"; bundle: null; notice: string } {
  if (input === null || input === undefined || input === "loading") {
    return {
      state: input === "loading" ? "loading" : "unavailable",
      bundle: null,
      notice: "Temporal observatory data is unavailable. No nearby record is substituted.",
    };
  }
  try {
    return {
      state: "ready",
      bundle: parseTemporalObservatory(input),
      notice: "Governed temporal observatory read-model is planning evidence only.",
    };
  } catch {
    return {
      state: "incompatible",
      bundle: null,
      notice: "Temporal observatory data is incompatible. No nearby record is substituted.",
    };
  }
}

const bundleMasks: Record<string, TemporalMaskRecord> = TEMPORAL_OBSERVATORY_BUNDLE.masks;
const bundleCatalog: Record<string, TemporalSubnodeCatalogEntry> =
  TEMPORAL_OBSERVATORY_BUNDLE.subnodeCatalog;
const bundleQ1: number[] = TEMPORAL_OBSERVATORY_BUNDLE.q1Table;

export function temporalMaskRecord(mask: number): TemporalMaskRecord | null {
  if (!Number.isInteger(mask)) return null;
  return bundleMasks[String(mask)] ?? null;
}

export function allTemporalMaskRecords(): TemporalMaskRecord[] {
  return Object.values(bundleMasks).sort((left, right) => left.stateId - right.stateId);
}

export function temporalBenchmarkEntry(key: TemporalBenchmarkKey): TemporalBenchmarkEntry {
  return TEMPORAL_OBSERVATORY_BUNDLE.benchmarks[key];
}

export function phaseRootedContainer(pitchClasses: readonly number[], phase: number): number[] {
  const pcs = [...pitchClasses].map((pc) => ((pc % 12) + 12) % 12).sort((a, b) => a - b);
  if (pcs.length !== 7) throw new Error(`container is not heptatonic: ${pcs.join(",")}`);
  const normalizedPhase = ((phase % 12) + 12) % 12;
  const start = pcs.indexOf(normalizedPhase);
  if (start < 0) throw new Error(`phase ${phase} not in container ${pcs.join(",")}`);
  return Array.from({ length: 7 }, (_, index) => pcs[(start + index) % 7]);
}

export function phaseRootedDegree(container: readonly number[], pc: number): number {
  const index = container.indexOf(((pc % 12) + 12) % 12);
  if (index < 0) throw new Error(`pitch class ${pc} outside container`);
  return index + 1;
}

export function classifyTemporalStep(
  governanceAction: string,
  degree: number,
): { tierLabel: string; weight: number } {
  if (governanceAction === "snapped_to_focal" || degree === 7) {
    return { tierLabel: "leading_passing_tension", weight: 1 };
  }
  if (degree === 1) return { tierLabel: "focal_anchor", weight: 4 };
  if (degree === 4 || degree === 5) return { tierLabel: "structural_pillar", weight: 3 };
  if (degree === 2 || degree === 3 || degree === 6) {
    return { tierLabel: "interior_step", weight: 2 };
  }
  throw new Error(`unclassified degree ${degree}`);
}

export function barBudgetTicks(k: number, mode: TemporalBarMode = "z12"): number {
  if (!Number.isInteger(k) || k < 1) throw new Error(`bar steps must be positive: ${k}`);
  if (mode === "legacy") return 2 * k;
  if (mode !== "z12" && mode !== "canonical") throw new Error(`unknown bar mode ${mode}`);
  if (k >= 6) return 2 * k;
  return TEMPORAL_TRANSIT_BUDGET_TICKS;
}

export function normalizeBarDurations(weights: readonly number[], budgetTicks: number): number[] {
  const normalized = weights.map((w) => Math.trunc(w));
  const n = normalized.length;
  const budget = Math.trunc(budgetTicks);
  if (n === 0) throw new Error("empty bar");
  if (normalized.some((w) => w < 1)) throw new Error("weights must be positive");
  if (budget < n) throw new Error(`budget ${budget} smaller than step count ${n}`);
  const bRem = budget - n;
  const units = normalized.map((w) => w - 1);
  const unitSum = units.reduce((sum, unit) => sum + unit, 0);
  let durations: number[];
  let remainder: number;
  let order: number[];
  if (unitSum === 0) {
    const share = Math.floor(bRem / n);
    durations = new Array<number>(n).fill(1 + share);
    remainder = bRem - share * n;
    order = Array.from({ length: n }, (_, index) => index);
  } else {
    durations = units.map((unit) => 1 + Math.floor((bRem * unit) / unitSum));
    remainder = budget - durations.reduce((sum, value) => sum + value, 0);
    order = Array.from({ length: n }, (_, index) => index).sort((left, right) => {
      if (normalized[left] !== normalized[right]) return normalized[right] - normalized[left];
      return left - right;
    });
  }
  for (const index of order.slice(0, remainder)) durations[index] += 1;
  if (durations.reduce((sum, value) => sum + value, 0) !== budget) {
    throw new Error("duration closure failure");
  }
  return durations;
}

export function deriveTemporalBarMeter(
  barBudgetTicksValue: number,
  k: number,
  focalSetClass: string | null = "5-35",
): TemporalMeterSpec {
  const budget = Math.trunc(barBudgetTicksValue);
  const elasticK = Math.trunc(k);
  const focal = focalSetClass === null ? "" : String(focalSetClass);
  let numerator: number;
  let denominator: number;
  let denomPow2: number;
  let accent: number;
  if (elasticK === 5 && budget === 10) {
    numerator = 5;
    denominator = 8;
    denomPow2 = 3;
    accent = 2;
  } else if (elasticK === 5 && budget === 12) {
    numerator = 3;
    denominator = 4;
    denomPow2 = 2;
    accent = 4;
  } else if (elasticK === 6 && budget === 12) {
    numerator = 6;
    denominator = 8;
    denomPow2 = 3;
    accent = 6;
  } else if (elasticK === 8 && budget === 16) {
    numerator = 4;
    denominator = 4;
    denomPow2 = 2;
    accent = 4;
  } else if (elasticK === 12 && budget === 24) {
    numerator = 12;
    denominator = 8;
    denomPow2 = 3;
    accent = focal === "5-35" ? 6 : 12;
  } else if (elasticK === 16 && budget === 32) {
    numerator = 8;
    denominator = 4;
    denomPow2 = 2;
    accent = 8;
  } else {
    throw new Error(`unsupported elastic bar budget ${budget} for K=${elasticK}`);
  }
  const closed = numerator * Math.floor(16 / (1 << denomPow2));
  if (closed !== budget) throw new Error(`meter ${numerator}/${denominator} closes ${closed} != ${budget}`);
  return {
    numerator,
    denominator,
    denomPow2,
    meter: `${numerator}/${denominator}`,
    barBudgetTicks: budget,
    elasticK,
    focalSetClass: focal,
    accentSubdivisionTicks: accent,
    accentGroupCount: Math.floor(budget / accent),
    smf58Bytes: [numerator, denomPow2, 24, 8],
    quarterBeats: numerator,
    closingTicks: closed,
  };
}

export function msToMidiTicks(ms: number): number {
  return Math.floor((Math.trunc(ms) * TEMPORAL_TICKS_PER_QUARTER) / TEMPORAL_MS_PER_QUARTER);
}

function positiveMod12(value: number): number {
  return ((value % 12) + 12) % 12;
}

function snapPhase0Pc(emitted: number, focalPcs: readonly number[]): number {
  const focal = [...new Set(focalPcs.map((pc) => positiveMod12(pc)))].sort((a, b) => a - b);
  if (focal.length === 0) throw new Error("cannot snap to empty focal set");
  const emittedStation = (positiveMod12(emitted) * 7) % 12;
  let best = focal[0];
  let bestDistance = 12;
  let bestStation = 12;
  for (const pc of focal) {
    const station = (pc * 7) % 12;
    const distance = (station - emittedStation + 12) % 12;
    if (
      distance < bestDistance ||
      (distance === bestDistance &&
        (station < bestStation || (station === bestStation && pc < best)))
    ) {
      best = pc;
      bestDistance = distance;
      bestStation = station;
    }
  }
  return best;
}

function buildSnapTable0(basePcs0: readonly number[]): number[] {
  return Array.from({ length: 12 }, (_, pc) => snapPhase0Pc(pc, basePcs0));
}

export interface TemporalFocalContext {
  baseSubnodeId: string | null;
  setClassId: string;
  liftedPitchClasses: number[];
  basePcs0: number[];
  snapTable0: number[];
  selectionMode: string;
  phase: number;
}

function focalFromCatalog(
  entry: TemporalSubnodeCatalogEntry,
  phase: number,
  selectionMode: string,
): TemporalFocalContext {
  const basePcs0 = [...entry.pitchClasses].map((pc) => positiveMod12(pc)).sort((a, b) => a - b);
  const liftedPitchClasses = basePcs0.map((pc) => (pc + phase) % 12).sort((a, b) => a - b);
  return {
    baseSubnodeId: entry.baseSubnodeId,
    setClassId: entry.setClassId,
    liftedPitchClasses,
    basePcs0,
    snapTable0: entry.snapTable,
    selectionMode,
    phase,
  };
}

function q3SelectCandidate(
  candidateIds: readonly string[],
  qIn: number,
  catalog: Record<string, TemporalSubnodeCatalogEntry>,
): { id: string; suffix: string } {
  const phaseMatches = candidateIds
    .filter((id) => catalog[id].rootPc === 0)
    .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
  if (phaseMatches.length > 0) {
    return { id: phaseMatches[0], suffix: "_phase_root" };
  }
  if (TRAVERSAL_CYCLE.includes(qIn as (typeof TRAVERSAL_CYCLE)[number])) {
    const station = TRAVERSAL_CYCLE.indexOf(qIn as (typeof TRAVERSAL_CYCLE)[number]);
    const headBase = (7 * station) % 12;
    const headMatches = candidateIds
      .filter((id) => catalog[id].pitchClasses.includes(headBase))
      .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
    if (headMatches.length > 0) {
      return { id: headMatches[0], suffix: "_head_contained" };
    }
  }
  const sorted = [...candidateIds].sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
  return { id: sorted[0], suffix: "_canonical" };
}

function nativeCandidateIds(
  maskRecord: TemporalMaskRecord,
  catalog: Record<string, TemporalSubnodeCatalogEntry>,
): string[] {
  for (const setClass of NATIVE_SET_CLASS_PRIORITY) {
    const matches = maskRecord.anchoredSubnodeIds.filter(
      (id) => catalog[id].setClassId === setClass,
    );
    if (matches.length > 0) return matches;
  }
  return [...maskRecord.anchoredSubnodeIds];
}

export function resolveTemporalFocal(
  maskRecord: TemporalMaskRecord,
  phase: number,
  qIn: number,
  role: string,
  prevFocal: TemporalFocalContext | null,
  prevNode: string | null,
  catalog: Record<string, TemporalSubnodeCatalogEntry> = bundleCatalog,
): TemporalFocalContext {
  const containerSet = new Set(
    maskRecord.basePitchClasses.map((pc) => (pc + phase) % 12),
  );
  if (role === "transit" && prevFocal !== null) {
    if (prevFocal.liftedPitchClasses.every((pc) => containerSet.has(pc))) {
      const basePcs0 = prevFocal.liftedPitchClasses
        .map((pc) => positiveMod12(pc - phase))
        .sort((a, b) => a - b);
      return {
        baseSubnodeId: null,
        setClassId: prevFocal.setClassId,
        liftedPitchClasses: [...prevFocal.liftedPitchClasses],
        basePcs0,
        snapTable0: buildSnapTable0(basePcs0),
        selectionMode: "borrowed_connector",
        phase,
      };
    }
    if (prevNode !== null) {
      const prevMask = Number(prevNode.split("@")[0]);
      const prevRecord = temporalMaskRecord(prevMask);
      if (prevRecord !== null) {
        const prevIds = new Set(prevRecord.anchoredSubnodeIds);
        const shared = maskRecord.anchoredSubnodeIds.filter(
          (id) => prevIds.has(id) && catalog[id].isBridge,
        );
        if (shared.length > 0) {
          const picked = q3SelectCandidate(shared, qIn, catalog);
          return focalFromCatalog(
            catalog[picked.id],
            phase,
            `borrowed_bridge${picked.suffix}`,
          );
        }
      }
    }
  }
  const five35 = maskRecord.anchoredSubnodeIds.filter(
    (id) => catalog[id].setClassId === "5-35",
  );
  if (five35.length > 0) {
    const picked = q3SelectCandidate(five35, qIn, catalog);
    return focalFromCatalog(catalog[picked.id], phase, `5-35${picked.suffix}`);
  }
  const native = nativeCandidateIds(maskRecord, catalog);
  const picked = q3SelectCandidate(native, qIn, catalog);
  return focalFromCatalog(
    catalog[picked.id],
    phase,
    `native_class_dwell${picked.suffix}`,
  );
}

function degreeIndices(degree: number, stride: number, depth: number): number[] {
  if (!Number.isInteger(degree) || degree < 1 || degree > 7) {
    throw new Error(`degree outside 1..7: ${degree}`);
  }
  if (!Number.isInteger(stride) || ![1, 2, 3, 4].includes(stride)) {
    throw new Error(`stride outside 1..4: ${stride}`);
  }
  if (!Number.isInteger(depth) || depth < 2 || depth > 7) {
    throw new Error(`depth outside 2..7: ${depth}`);
  }
  return Array.from(
    { length: depth },
    (_, index) => ((degree - 1 + stride * index) % 7) + 1,
  );
}

interface DegreeStack {
  degreeIndices: number[];
  rotation: number;
  rootDegree: number;
  rootPc: number;
  orderedPcs: number[];
  pitchClasses: number[];
  degree: number;
  stride: number;
  depth: number;
  shape: number[];
  orbitCode: string | null;
}

function stackFromIndices(
  container: readonly number[],
  indices: readonly number[],
  rotation: number,
  degree: number,
  stride: number,
  depth: number,
): DegreeStack {
  const size = indices.length;
  const normalizedRotation = ((Math.trunc(rotation) % size) + size) % size;
  const rootIndex = indices[normalizedRotation];
  const rootPc = container[rootIndex - 1];
  const orderedPcs = indices.map((index) => container[index - 1]);
  const pitchClasses = [...new Set(orderedPcs)].sort((a, b) => a - b);
  if (pitchClasses.length !== size) {
    throw new Error(`stack collapsed: ${orderedPcs.join(",")}`);
  }
  const shape = pitchClasses
    .map((pc) => (pc - rootPc + 12) % 12)
    .sort((a, b) => a - b);
  return {
    degreeIndices: indices.map((index) => index),
    rotation: normalizedRotation,
    rootDegree: rootIndex,
    rootPc,
    orderedPcs: orderedPcs.map((pc) => ((pc % 12) + 12) % 12),
    pitchClasses,
    degree,
    stride,
    depth,
    shape,
    orbitCode: null,
  };
}

function degreeStack(
  container: readonly number[],
  degree: number,
  stride: number,
  depth: number,
  rotation: number,
): DegreeStack {
  const indices = degreeIndices(degree, stride, depth);
  return stackFromIndices(container, indices, rotation, degree, stride, depth);
}

interface StackVoicing extends DegreeStack {
  chordMidi: number[];
  bassPc: number;
  bassMidi: number;
  chaldeanDegree: number;
}

function stackVoicing(
  container: readonly number[],
  degree: number,
  stride: number,
  depth: number,
  rotation: number,
  offset: number,
): StackVoicing {
  const stack = degreeStack(container, degree, stride, depth, rotation);
  const rootPc = stack.rootPc;
  const notes = [...stack.pitchClasses].map((pc) => 60 + pc + offset).sort((a, b) => a - b);
  let rootIndex = 0;
  for (let index = 0; index < notes.length; index += 1) {
    if (positiveMod12(notes[index]) === rootPc) {
      rootIndex = index;
      break;
    }
  }
  const chordMidi = [
    ...notes.slice(rootIndex),
    ...notes.slice(0, rootIndex).map((note) => note + 12),
  ];
  return {
    ...stack,
    chordMidi,
    bassPc: rootPc,
    bassMidi: 60 + rootPc + offset - 12,
    chaldeanDegree: degree,
  };
}

function voiceLeadCost(previous: readonly number[] | null, candidate: readonly number[]): number {
  if (previous === null) return 0;
  let left = [...previous];
  let right = [...candidate];
  if (left.length < right.length) {
    left = [
      ...new Array<number>(right.length - left.length).fill(left[0] - 12),
      ...left,
    ];
  } else if (right.length < left.length) {
    right = [
      ...new Array<number>(left.length - right.length).fill(right[0] - 12),
      ...right,
    ];
  }
  let total = 0;
  for (let index = 0; index < left.length; index += 1) {
    total += Math.abs(left[index] - right[index]);
  }
  return total;
}

function compareNumberArrays(left: readonly number[], right: readonly number[]): number {
  const length = Math.min(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return left.length - right.length;
}

interface BarCandidateRow {
  rotation: number;
  chordMidi: number[];
  pitchClasses: number[];
  stack: StackVoicing;
  office: Governor | null;
  registerOffset: number;
  node: string;
}

interface SolverState {
  cost: number;
  tie: number;
  path: number[];
  midi: number[];
  pcs: Set<number>;
}

function compareSolverKeys(
  left: { cost: number; tie: number; path: number[] },
  right: { cost: number; tie: number; path: number[] },
): number {
  if (left.cost !== right.cost) return left.cost - right.cost;
  if (left.tie !== right.tie) return left.tie - right.tie;
  return compareNumberArrays(left.path, right.path);
}

function solveRotationPath(
  candidates: readonly (readonly BarCandidateRow[])[],
): { rotationPath: number[]; totalDisplacement: number } {
  if (candidates.length === 0) return { rotationPath: [], totalDisplacement: 0 };
  let states = new Map<number, SolverState>();
  for (const row of candidates[0]) {
    states.set(row.rotation, {
      cost: 0,
      tie: 0,
      path: [row.rotation],
      midi: [...row.chordMidi],
      pcs: new Set(row.pitchClasses),
    });
  }
  for (let barIndex = 1; barIndex < candidates.length; barIndex += 1) {
    const newStates = new Map<number, SolverState>();
    for (const row of candidates[barIndex]) {
      const pcs = new Set(row.pitchClasses);
      let best: SolverState | null = null;
      for (const state of states.values()) {
        let intersection = 0;
        for (const pc of pcs) {
          if (state.pcs.has(pc)) intersection += 1;
        }
        const candidateState: SolverState = {
          cost: state.cost + voiceLeadCost(state.midi, row.chordMidi),
          tie: -intersection,
          path: [...state.path, row.rotation],
          midi: [...row.chordMidi],
          pcs,
        };
        if (best === null || compareSolverKeys(candidateState, best) < 0) {
          best = candidateState;
        }
      }
      newStates.set(row.rotation, best as SolverState);
    }
    states = newStates;
  }
  let finalState: SolverState | null = null;
  for (const state of states.values()) {
    if (finalState === null || compareSolverKeys(state, finalState) < 0) {
      finalState = state;
    }
  }
  const chosen = finalState as SolverState;
  return { rotationPath: chosen.path, totalDisplacement: chosen.cost };
}

interface NormalizedHop {
  node: string;
  mask: number;
  phase: number;
  degree: number;
  stride: number;
  depth: number;
  k: number;
  role: TemporalRole;
  rotation?: number;
}

function normalizeHopSpec(hop: TemporalHopSpec, defaultDepth: number | null = null): NormalizedHop {
  if (!hop || typeof hop.node !== "string" || !hop.node.includes("@")) {
    throw new Error("bar spec missing node");
  }
  const [maskText, phaseText] = hop.node.split("@");
  const mask = Number(maskText);
  const phase = Number(phaseText);
  if (!Number.isInteger(mask) || !Number.isInteger(phase) || phase < 0 || phase > 11) {
    throw new Error(`invalid node ${hop.node}`);
  }
  const maskRecord = temporalMaskRecord(mask);
  if (maskRecord === null) throw new Error(`unknown mask ${mask}`);
  if (!maskRecord.playable) {
    throw new Error(`boundary bar forbidden at ${hop.node}`);
  }
  const k = Math.trunc(hop.k);
  if (!TEMPORAL_ELASTIC_K.includes(k as (typeof TEMPORAL_ELASTIC_K)[number])) {
    throw new Error(`K outside elastic set: ${k}`);
  }
  const defaultRole: TemporalRole = TEMPORAL_DWELL_ELASTIC_K.includes(
    k as (typeof TEMPORAL_DWELL_ELASTIC_K)[number],
  )
    ? "dwell"
    : "transit";
  const role = hop.role ?? defaultRole;
  if (role !== "dwell" && role !== "transit") {
    throw new Error(`unknown bar role ${String(role)}`);
  }
  const degree = Math.trunc(hop.degree ?? 1);
  const stride = Math.trunc(hop.stride ?? 2);
  const fallbackDepth = defaultDepth ?? (role === "dwell" ? 4 : 3);
  const depth = Math.trunc(hop.depth ?? fallbackDepth);
  if (degree < 1 || degree > 7) throw new Error(`degree outside 1..7: ${degree}`);
  if (stride < 1 || stride > 4) throw new Error(`stride outside 1..4: ${stride}`);
  if (depth < 2 || depth > 7) throw new Error(`depth outside 2..7: ${depth}`);
  if (hop.rotation !== undefined && !Number.isInteger(hop.rotation)) {
    throw new Error(`invalid rotation ${String(hop.rotation)}`);
  }
  return {
    node: hop.node,
    mask,
    phase,
    degree,
    stride,
    depth,
    k,
    role,
    ...(hop.rotation !== undefined ? { rotation: Math.trunc(hop.rotation) } : {}),
  };
}

function barCandidatesForHop(spec: NormalizedHop): BarCandidateRow[] {
  const maskRecord = temporalMaskRecord(spec.mask) as TemporalMaskRecord;
  const office = maskRecord.office;
  const offset = maskRecord.registerOffset;
  const container = maskRecord.baseContainer.map((pc) => (pc + spec.phase) % 12);
  const rotations =
    spec.rotation !== undefined
      ? [((spec.rotation % spec.depth) + spec.depth) % spec.depth]
      : Array.from({ length: spec.depth }, (_, index) => index);
  return rotations.map((rotation) => {
    const stack = stackVoicing(
      container,
      spec.degree,
      spec.stride,
      spec.depth,
      rotation,
      offset,
    );
    return {
      rotation: stack.rotation,
      chordMidi: stack.chordMidi,
      pitchClasses: stack.pitchClasses,
      stack,
      office,
      registerOffset: offset,
      node: spec.node,
    };
  });
}

interface TemporalPlan {
  bar: number;
  node: string;
  office: Governor | null;
  registerOffset: number;
  degree: number;
  stride: number;
  depth: number;
  rotation: number;
  rootDegree: number;
  rootPc: number;
  chaldeanDegree: number;
  shape: number[];
  orbitCode: string | null;
  orderedPcs: number[];
  pitchClasses: number[];
  chordPcs: number[];
  chordMidi: number[];
  inversion: number;
  bassPc: number;
  bassMidi: number;
  candidateRotations: number[];
}

function buildTemporalPlans(
  specs: readonly NormalizedHop[],
  voiceLead: boolean,
): { plans: TemporalPlan[]; solver: TemporalSchedule["solver"] } {
  const candidatesPerBar = specs.map((spec) => barCandidatesForHop(spec));
  let rotationPath: number[];
  let totalCost: number;
  let mode: "voice_lead" | "explicit";
  if (voiceLead) {
    const solved = solveRotationPath(candidatesPerBar);
    rotationPath = solved.rotationPath;
    totalCost = solved.totalDisplacement;
    mode = "voice_lead";
  } else {
    rotationPath = candidatesPerBar.map((rows) => rows[0].rotation);
    totalCost = 0;
    let previous: number[] | null = null;
    for (const rows of candidatesPerBar) {
      totalCost += voiceLeadCost(previous, rows[0].chordMidi);
      previous = rows[0].chordMidi;
    }
    mode = "explicit";
  }
  const plans = specs.map((_spec, index) => {
    const rows = candidatesPerBar[index];
    let chosen = rows[0];
    for (const row of rows) {
      if (row.rotation === rotationPath[index]) {
        chosen = row;
        break;
      }
    }
    const stack = chosen.stack;
    const chordMidi = [...stack.chordMidi];
    const rootPc = stack.rootPc;
    const notesPc = chordMidi.map((note) => positiveMod12(note));
    const inversion = notesPc.indexOf(rootPc);
    const chordPcs = [...new Set(stack.pitchClasses)].sort((a, b) => a - b);
    return {
      bar: index + 1,
      node: chosen.node,
      office: chosen.office,
      registerOffset: chosen.registerOffset,
      degree: stack.degree,
      stride: stack.stride,
      depth: stack.depth,
      rotation: stack.rotation,
      rootDegree: stack.rootDegree,
      rootPc,
      chaldeanDegree: stack.chaldeanDegree,
      shape: [...stack.shape],
      orbitCode: stack.orbitCode,
      orderedPcs: [...stack.orderedPcs],
      pitchClasses: [...stack.pitchClasses],
      chordPcs,
      chordMidi,
      inversion: inversion >= 0 ? inversion : 0,
      bassPc: stack.bassPc,
      bassMidi: stack.bassMidi,
      candidateRotations: rows.map((row) => row.rotation),
    };
  });
  return {
    plans,
    solver: { mode, rotationPath, totalDisplacement: totalCost },
  };
}

interface RawStep {
  bar: number;
  sub: number;
  node: string;
  emittedPc: number;
  projectionMode: TemporalProjectionMode;
  orbitIndex: number | null;
  governanceAction: string;
  focalHit: boolean;
}

interface RawBar {
  bar: number;
  node: string;
  mask: number;
  phase: number;
  role: string;
  k: number;
  office: Governor | null;
  registerOffset: number;
  pitchClasses: number[];
  focalSetClass: string;
  focalContextPcs: number[];
  qStateIn: number;
  qStateOut: number;
}

interface LeadEvent {
  bar: number;
  sub: number;
  primaryPc: number;
  partnerPc: number | null;
  snapped: boolean;
  structural: boolean;
  unsafeLanding: boolean;
}

function isDyadStep(
  sub: number,
  orbitIndex: number | null,
  leadMode: TemporalDyadMode,
): boolean {
  if (leadMode === "governed_dyads_downbeat") return sub === 0;
  if (leadMode === "governed_dyads_alternating") return sub % 2 === 0;
  if (leadMode === "governed_dyads_structural") {
    return sub === 0 || orbitIndex === 0 || orbitIndex === 2 || orbitIndex === 4;
  }
  return false;
}

function dyadPartner(
  emitted: number,
  focalPcs: readonly number[],
  containerSet: ReadonlySet<number>,
): number | null {
  if (focalPcs.length === 0) return null;
  const focal = [...new Set(focalPcs.map((pc) => positiveMod12(pc)))].sort((a, b) => a - b);
  let partner: number | null = null;
  if (focal.includes(emitted)) {
    const index = focal.indexOf(emitted);
    const candidate = focal[(index + 2) % 5];
    partner = candidate === undefined ? null : candidate;
  } else {
    for (const interval of DYAD_PARTNER_INTERVALS) {
      const candidates = focal.filter((pc) => positiveMod12(pc - emitted) === interval);
      if (candidates.length > 0) {
        partner = Math.min(...candidates);
        break;
      }
    }
  }
  if (partner === null || partner === emitted || !containerSet.has(partner)) {
    return null;
  }
  return partner;
}

function selectLeadEvents(
  rawBars: readonly RawBar[],
  rawSteps: readonly RawStep[],
  plans: readonly TemporalPlan[],
  leadMode: TemporalLeadMode,
): LeadEvent[] {
  if (!TEMPORAL_LEAD_MODES.includes(leadMode)) {
    throw new Error(`unknown lead mode ${leadMode}`);
  }
  const barByNumber = new Map<number, RawBar>();
  for (const bar of rawBars) barByNumber.set(bar.bar, bar);
  const planByBar = new Map<number, TemporalPlan>();
  for (const plan of plans) planByBar.set(plan.bar, plan);
  const events: LeadEvent[] = [];
  for (const step of rawSteps) {
    const bar = barByNumber.get(step.bar);
    if (!bar) throw new Error(`missing raw bar ${step.bar}`);
    const containerSet = new Set(bar.pitchClasses);
    const focal = bar.focalContextPcs;
    let primary = step.emittedPc;
    let partner: number | null = null;
    let unsafe = false;
    let snapped = false;
    let structural = false;
    if (leadMode === "governed_dyads_chord_responsive") {
      const plan = planByBar.get(step.bar);
      if (!plan) throw new Error(`chord responsive lead requires plan for bar ${step.bar}`);
      const clockChord = [...new Set(plan.chordPcs)].sort((a, b) => a - b);
      structural =
        step.sub === 0 ||
        step.orbitIndex === 0 ||
        step.orbitIndex === 2 ||
        step.orbitIndex === 4;
      if (structural) {
        if (!clockChord.includes(primary)) {
          const emitted = primary;
          let best = clockChord[0];
          let bestDistance = 12;
          for (const candidate of clockChord) {
            const forward = positiveMod12(candidate - emitted);
            const backward = positiveMod12(emitted - candidate);
            const distance = Math.min(forward, backward);
            if (
              distance < bestDistance ||
              (distance === bestDistance && candidate < best)
            ) {
              best = candidate;
              bestDistance = distance;
            }
          }
          primary = best;
          snapped = true;
        }
        const index = clockChord.indexOf(primary);
        partner = clockChord[(index + 1) % clockChord.length];
        unsafe = false;
      } else {
        const safe = new Set<number>([...clockChord, ...focal]);
        unsafe = !safe.has(primary);
      }
    } else if (
      TEMPORAL_DYAD_MODES.includes(leadMode as TemporalDyadMode) &&
      isDyadStep(step.sub, step.orbitIndex, leadMode as TemporalDyadMode)
    ) {
      partner = dyadPartner(primary, focal, containerSet);
    }
    if (partner !== null && (partner === primary || !containerSet.has(partner))) {
      if (partner === primary) {
        unsafe = true;
      } else {
        partner = null;
      }
    }
    events.push({
      bar: step.bar,
      sub: step.sub,
      primaryPc: primary,
      partnerPc: partner,
      snapped,
      structural,
      unsafeLanding: unsafe,
    });
  }
  return events;
}

function runBarProjectionSteps(
  maskRecord: TemporalMaskRecord,
  phase: number,
  k: number,
  qIn: number,
  focal: TemporalFocalContext,
): { steps: RawStep[]; qStateOut: number } {
  const baseProjection = maskRecord.baseProjection;
  if (!baseProjection) {
    throw new Error(`boundary bar forbidden at ${maskRecord.stateId}@${phase}`);
  }
  const focalPcs = focal.basePcs0;
  const snapTable = focal.snapTable0;
  const steps: RawStep[] = [];
  let qState = qIn;
  for (let sub = 0; sub < k; sub += 1) {
    const requested = qState;
    let used = requested;
    let initiated = false;
    let projectedIndex: number;
    if (sub === 0) {
      const probeEmitted = baseProjection.emittedPc[requested];
      if (focalPcs.includes(probeEmitted)) {
        projectedIndex = requested;
        used = requested;
      } else {
        const start = TRAVERSAL_CYCLE.includes(
          requested as (typeof TRAVERSAL_CYCLE)[number],
        )
          ? TRAVERSAL_CYCLE.indexOf(requested as (typeof TRAVERSAL_CYCLE)[number])
          : 0;
        let foundIndex = -1;
        for (let offset = 0; offset < 12; offset += 1) {
          const candidate = TRAVERSAL_CYCLE[(start + offset) % 12];
          if (focalPcs.includes(baseProjection.emittedPc[candidate])) {
            foundIndex = candidate;
            used = candidate;
            initiated = true;
            break;
          }
        }
        projectedIndex = foundIndex >= 0 ? foundIndex : requested;
      }
    } else {
      projectedIndex = bundleQ1[requested];
    }
    const modeCode = baseProjection.modeCode[projectedIndex];
    let orbitIndex = baseProjection.orbitIndex[projectedIndex];
    let emitted0 = baseProjection.emittedPc[projectedIndex];
    let action: string;
    let focalHit: boolean;
    if (focalPcs.includes(emitted0)) {
      action = modeCode === 2 ? "still_set_hold_focal" : "direct_focal";
      focalHit = true;
    } else if (modeCode === 2) {
      action = "still_set_hold_nonfocal";
      focalHit = false;
    } else if (sub === 0 && initiated) {
      action = "initiated_to_focal";
      focalHit = true;
    } else if (sub === 0 && !initiated) {
      emitted0 = snapTable[emitted0];
      action = "snapped_to_focal";
      focalHit = true;
    } else if (orbitIndex !== -1) {
      emitted0 = snapTable[emitted0];
      action = "snapped_to_focal";
      focalHit = true;
    } else {
      action = "modal_color_pass";
      focalHit = false;
    }
    const nextQ = sub === 0 ? used : bundleQ1[requested];
    const emittedPc = (emitted0 + phase) % 12;
    const projectionMode =
      TEMPORAL_PROJECTION_MODE_CODES[modeCode] ?? "degree_modulo_7";
    steps.push({
      bar: 0,
      sub,
      node: `${maskRecord.stateId}@${phase}`,
      emittedPc,
      projectionMode,
      orbitIndex: orbitIndex === -1 ? null : orbitIndex,
      governanceAction: action,
      focalHit,
    });
    qState = nextQ;
  }
  return { steps, qStateOut: qState };
}

function barTransferTableForFocal(
  maskRecord: TemporalMaskRecord,
  phase: number,
  k: number,
  focal: TemporalFocalContext,
): number[] {
  const table: number[] = [];
  for (let qIn = 0; qIn < 16; qIn += 1) {
    const result = runBarProjectionSteps(maskRecord, phase, k, qIn, focal);
    table.push(bundleQ1[result.qStateOut]);
  }
  return table;
}

function identityTransferTable(): number[] {
  return Array.from({ length: 16 }, (_, index) => index);
}

function composeTransferTables(first: readonly number[], second: readonly number[]): number[] {
  if (first.length !== 16 || second.length !== 16) {
    throw new Error("transfer tables must have 16 entries");
  }
  return Array.from({ length: 16 }, (_, q) => second[first[q]]);
}

function prefixScanQStates(tables: readonly (readonly number[])[], qInit: number): number[] {
  const states: number[] = [];
  let composed = identityTransferTable();
  for (const table of tables) {
    states.push(composed[qInit]);
    composed = composeTransferTables(composed, table);
  }
  return states;
}

function compileTemporalScheduleInternal(
  label: string,
  specsInput: readonly TemporalHopSpec[],
  options: TemporalScheduleOptions,
): TemporalSchedule {
  const barMode = options.barMode ?? "z12";
  const voiceLead = options.voiceLead ?? true;
  const leadMode = options.leadMode ?? "governed_dyads_chord_responsive";
  const tickMs = Math.trunc(options.tickMs ?? TEMPORAL_TICK_MS);
  const initialQ = Math.trunc(options.initialQ ?? 0);
  if (barMode !== "z12" && barMode !== "canonical" && barMode !== "legacy") {
    throw new Error(`unknown bar mode ${String(barMode)}`);
  }
  if (!TEMPORAL_LEAD_MODES.includes(leadMode)) {
    throw new Error(`unknown lead mode ${String(leadMode)}`);
  }
  if (tickMs < 1) throw new Error(`tick_ms must be positive: ${tickMs}`);
  if (initialQ < 0 || initialQ > 15) throw new Error(`initial q outside 0..15: ${initialQ}`);
  if (specsInput.length === 0) throw new Error("empty bar itinerary");
  const specs = specsInput.map((spec) => normalizeHopSpec(spec));
  const { plans, solver } = buildTemporalPlans(specs, voiceLead);

  const rawBars: RawBar[] = [];
  const rawFocals: TemporalFocalContext[] = [];
  const rawSteps: RawStep[] = [];
  let qCarried = initialQ;
  let prevFocal: TemporalFocalContext | null = null;
  let prevNode: string | null = null;
  for (let index = 0; index < specs.length; index += 1) {
    const spec = specs[index];
    const maskRecord = temporalMaskRecord(spec.mask) as TemporalMaskRecord;
    const focal = resolveTemporalFocal(
      maskRecord,
      spec.phase,
      qCarried,
      spec.role,
      prevFocal,
      prevNode,
    );
    const { steps, qStateOut } = runBarProjectionSteps(
      maskRecord,
      spec.phase,
      spec.k,
      qCarried,
      focal,
    );
    const barNumber = index + 1;
    for (const step of steps) {
      step.bar = barNumber;
      rawSteps.push(step);
    }
    rawBars.push({
      bar: barNumber,
      node: spec.node,
      mask: spec.mask,
      phase: spec.phase,
      role: spec.role,
      k: spec.k,
      office: maskRecord.office,
      registerOffset: maskRecord.registerOffset,
      pitchClasses: [...maskRecord.basePitchClasses]
        .map((pc) => (pc + spec.phase) % 12)
        .sort((a, b) => a - b),
      focalSetClass: focal.setClassId,
      focalContextPcs: focal.liftedPitchClasses,
      qStateIn: qCarried,
      qStateOut,
    });
    rawFocals.push(focal);
    qCarried = bundleQ1[qStateOut];
    prevFocal = focal;
    prevNode = spec.node;
  }

  const leadEvents = selectLeadEvents(rawBars, rawSteps, plans, leadMode);
  const leadByKey = new Map<string, LeadEvent>();
  for (const event of leadEvents) {
    leadByKey.set(`${event.bar}:${event.sub}`, event);
  }

  const rawStepsByBar = new Map<number, RawStep[]>();
  for (const step of rawSteps) {
    const list = rawStepsByBar.get(step.bar) ?? [];
    list.push(step);
    rawStepsByBar.set(step.bar, list);
  }

  const temporalBars: Array<{
    bar: RawBar;
    startTick: number;
    durationTicks: number;
    stepTicks: number[];
    weights: number[];
    tierLabels: string[];
    closureOk: boolean;
    stepStartTicks: number[];
    stepDurations: number[];
    temporalStepData: Array<{
      raw: RawStep;
      startTick: number;
      durationTicks: number;
      startMs: number;
      durationMs: number;
      tierLabel: string;
      temporalWeight: number;
    }>;
  }> = [];
  let timelineTicks = 0;
  for (const bar of rawBars) {
    const container = phaseRootedContainer(bar.pitchClasses, bar.phase);
    const steps = rawStepsByBar.get(bar.bar) ?? [];
    const classified = steps.map((step) => {
      const degree = phaseRootedDegree(container, step.emittedPc);
      return classifyTemporalStep(step.governanceAction, degree);
    });
    const weights = classified.map((item) => item.weight);
    const tierLabels = classified.map((item) => item.tierLabel);
    const budget = barBudgetTicks(bar.k, barMode);
    const durations = normalizeBarDurations(weights, budget);
    const closureOk = durations.reduce((sum, value) => sum + value, 0) === budget;
    const stepStartTicks: number[] = [];
    const stepDurations: number[] = [];
    const temporalStepData: Array<{
      raw: RawStep;
      startTick: number;
      durationTicks: number;
      startMs: number;
      durationMs: number;
      tierLabel: string;
      temporalWeight: number;
    }> = [];
    let stepCursor = 0;
    for (let subIndex = 0; subIndex < steps.length; subIndex += 1) {
      const duration = durations[subIndex];
      const startInBar = stepCursor;
      const absStartTick = timelineTicks + startInBar;
      stepStartTicks.push(startInBar);
      stepDurations.push(duration);
      temporalStepData.push({
        raw: steps[subIndex],
        startTick: absStartTick,
        durationTicks: duration,
        startMs: absStartTick * tickMs,
        durationMs: duration * tickMs,
        tierLabel: tierLabels[subIndex],
        temporalWeight: weights[subIndex],
      });
      stepCursor += duration;
    }
    temporalBars.push({
      bar,
      startTick: timelineTicks,
      durationTicks: budget,
      stepTicks: durations,
      weights,
      tierLabels,
      closureOk,
      stepStartTicks,
      stepDurations,
      temporalStepData,
    });
    timelineTicks += budget;
  }

  const planByBar = new Map<number, TemporalPlan>();
  for (const plan of plans) planByBar.set(plan.bar, plan);

  const microSteps: TemporalMicroStep[] = [];
  for (const temporalBar of temporalBars) {
    const plan = planByBar.get(temporalBar.bar.bar) as TemporalPlan;
    for (const stepData of temporalBar.temporalStepData) {
      const raw = stepData.raw;
      const event = leadByKey.get(`${raw.bar}:${raw.sub}`);
      const primaryPc = event ? event.primaryPc : raw.emittedPc;
      const partnerPc = event ? event.partnerPc : null;
      const snapped = event ? event.snapped : false;
      const structural = event ? event.structural : false;
      const unsafeLanding = event ? event.unsafeLanding : false;
      const offset = plan.registerOffset;
      const emittedPc = raw.emittedPc;
      const emittedMidi = 60 + emittedPc + Math.max(0, offset) + 12;
      const primaryMidi = 60 + primaryPc + Math.max(0, offset) + 12;
      const partnerMidi =
        partnerPc === null
          ? null
          : primaryMidi + ((partnerPc - primaryPc) % 12 + 12) % 12;
      const midiOnsetTick = msToMidiTicks(stepData.startMs);
      const midiDurationTicks = msToMidiTicks(stepData.durationMs);
      microSteps.push({
        bar: raw.bar,
        sub: raw.sub,
        node: raw.node,
        office: plan.office,
        startTick: stepData.startTick,
        durationTicks: stepData.durationTicks,
        startMs: stepData.startMs,
        durationMs: stepData.durationMs,
        tierLabel: stepData.tierLabel,
        temporalWeight: stepData.temporalWeight,
        emittedPc,
        primaryPc,
        partnerPc,
        emittedMidi,
        primaryMidi,
        partnerMidi,
        midiOnsetTick,
        midiDurationTicks,
        midiOffTick: midiOnsetTick + midiDurationTicks,
        projectionMode: raw.projectionMode,
        governanceAction: raw.governanceAction,
        focalHit: raw.focalHit,
        orbitIndex: raw.orbitIndex,
        snapped,
        structural,
        unsafeLanding,
      });
    }
  }

  const microByBar = new Map<number, TemporalMicroStep[]>();
  for (const step of microSteps) {
    const list = microByBar.get(step.bar) ?? [];
    list.push(step);
    microByBar.set(step.bar, list);
  }

  const bars: TemporalBar[] = [];
  let previousMeterKey: string | null = null;
  for (let index = 0; index < temporalBars.length; index += 1) {
    const temporalBar = temporalBars[index];
    const rawBar = temporalBar.bar;
    const plan = planByBar.get(rawBar.bar) as TemporalPlan;
    const meter = deriveTemporalBarMeter(
      temporalBar.durationTicks,
      rawBar.k,
      rawBar.focalSetClass,
    );
    const meterKey = `${meter.numerator}:${meter.denomPow2}`;
    const meterChangedFromPrev = index === 0 || meterKey !== previousMeterKey;
    previousMeterKey = meterKey;
    const barSteps = microByBar.get(rawBar.bar) ?? [];
    let emittedWeightedNum = 0;
    let primaryWeightedNum = 0;
    let durationDen = 0;
    for (const step of barSteps) {
      emittedWeightedNum += step.durationTicks * step.emittedPc;
      primaryWeightedNum += step.durationTicks * step.primaryPc;
      durationDen += step.durationTicks;
    }
    bars.push({
      bar: rawBar.bar,
      node: rawBar.node,
      office: plan.office,
      role: rawBar.role,
      k: rawBar.k,
      phase: rawBar.phase,
      focalSetClass: rawBar.focalSetClass,
      pitchClasses: [...rawBar.pitchClasses],
      degree: plan.degree,
      stride: plan.stride,
      depth: plan.depth,
      rotation: plan.rotation,
      rootDegree: plan.rootDegree,
      rootPc: plan.rootPc,
      chaldeanDegree: plan.chaldeanDegree,
      shape: [...plan.shape],
      chordPcs: [...plan.chordPcs],
      chordMidi: [...plan.chordMidi],
      inversion: plan.inversion,
      bassPc: plan.bassPc,
      bassMidi: plan.bassMidi,
      startTick: temporalBar.startTick,
      durationTicks: temporalBar.durationTicks,
      startMs: temporalBar.startTick * tickMs,
      durationMs: temporalBar.durationTicks * tickMs,
      startMidiTick: msToMidiTicks(temporalBar.startTick * tickMs),
      durationMidiTicks: msToMidiTicks(temporalBar.durationTicks * tickMs),
      stepTicks: [...temporalBar.stepTicks],
      weights: [...temporalBar.weights],
      tierLabels: [...temporalBar.tierLabels],
      closureOk: temporalBar.closureOk,
      meter,
      meterChangedFromPrev,
      emittedPcWeightedNum: emittedWeightedNum,
      primaryPcWeightedNum: primaryWeightedNum,
      durationTicksDen: durationDen,
      emittedPcWeightedPair: [emittedWeightedNum, durationDen],
      primaryPcWeightedPair: [primaryWeightedNum, durationDen],
      qStateIn: rawBar.qStateIn,
      qStateOut: rawBar.qStateOut,
    });
  }

  const tables: number[][] = [];
  const sequentialQStates = rawBars.map((bar) => bar.qStateIn);
  for (let index = 0; index < specs.length; index += 1) {
    const spec = specs[index];
    const maskRecord = temporalMaskRecord(spec.mask) as TemporalMaskRecord;
    tables.push(
      barTransferTableForFocal(
        maskRecord,
        spec.phase,
        spec.k,
        rawFocals[index],
      ),
    );
  }
  const prefixScanStates = prefixScanQStates(tables, initialQ);
  const prefixScanMatch =
    prefixScanStates.length === sequentialQStates.length &&
    prefixScanStates.every((value, index) => value === sequentialQStates[index]);

  let closureFailures = 0;
  for (const bar of bars) {
    if (
      !bar.closureOk ||
      bar.stepTicks.reduce((sum, value) => sum + value, 0) !== bar.durationTicks
    ) {
      closureFailures += 1;
    }
  }
  const modalColorPassSteps = microSteps.filter(
    (step) => step.governanceAction === "modal_color_pass",
  ).length;
  const barContainerByNumber = new Map<number, Set<number>>();
  for (const bar of bars) barContainerByNumber.set(bar.bar, new Set(bar.pitchClasses));
  let outOfMaskSteps = 0;
  let outOfMaskLeadSteps = 0;
  let dyadSteps = 0;
  let dyadUnisonLeaks = 0;
  let unsafeStructuralLandings = 0;
  let unsafeLandingSteps = 0;
  const tierCounts: Record<string, number> = {};
  for (const step of microSteps) {
    const container = barContainerByNumber.get(step.bar) as Set<number>;
    if (!container.has(step.emittedPc)) outOfMaskSteps += 1;
    if (!container.has(step.primaryPc)) outOfMaskLeadSteps += 1;
    if (step.partnerPc !== null) {
      dyadSteps += 1;
      if (!container.has(step.partnerPc)) outOfMaskLeadSteps += 1;
      if (step.partnerPc === step.primaryPc) dyadUnisonLeaks += 1;
    }
    if (step.unsafeLanding) {
      unsafeLandingSteps += 1;
      if (step.structural) unsafeStructuralLandings += 1;
    }
    tierCounts[step.tierLabel] = (tierCounts[step.tierLabel] ?? 0) + 1;
  }
  const sortedTierCounts: Record<string, number> = {};
  for (const key of Object.keys(tierCounts).sort()) {
    sortedTierCounts[key] = tierCounts[key];
  }
  const summary: TemporalScheduleSummary = {
    barCount: bars.length,
    microStepCount: microSteps.length,
    totalTicks: timelineTicks,
    totalDurationMs: timelineTicks * tickMs,
    closureFailures,
    modalColorPassSteps,
    outOfMaskSteps,
    outOfMaskLeadSteps,
    dyadSteps,
    dyadUnisonLeaks,
    unsafeStructuralLandings,
    unsafeLandingSteps,
    meterChangeCount: bars.filter((bar) => bar.meterChangedFromPrev).length,
    prefixScanMatch,
    prefixScanStates,
    sequentialQStates,
    tierCounts: sortedTierCounts,
  };
  return {
    schemaVersion: "governed-loop.l41-temporal-observatory.v1",
    label,
    directive: "L41-TEMPORAL-NODE-OBSERVATORY",
    tickMs,
    barMode,
    leadMode,
    elasticK: [...TEMPORAL_ELASTIC_K],
    solver,
    bars,
    microSteps,
    summary,
  };
}

export function compileRouteTemporalSchedule(
  hops: readonly TemporalHopSpec[],
  options: TemporalScheduleOptions = {},
): TemporalSchedule {
  return compileTemporalScheduleInternal(
    options.label ?? "l42-orrery-governed-route",
    hops,
    options,
  );
}

export function liftNodeSchedule(
  mask: number,
  phase: number,
  k: number,
  qIn = 0,
  options: TemporalLiftOptions = {},
): TemporalSchedule {
  const normalizedPhase = Math.trunc(phase);
  if (normalizedPhase < 0 || normalizedPhase > 11) {
    throw new Error(`phase outside 0..11: ${phase}`);
  }
  const maskRecord = temporalMaskRecord(mask);
  if (maskRecord === null) throw new Error(`unknown mask ${mask}`);
  if (!maskRecord.playable) {
    throw new Error(`boundary bar forbidden at ${mask}@${normalizedPhase}`);
  }
  const elasticK = Math.trunc(k);
  if (!TEMPORAL_ELASTIC_K.includes(elasticK as (typeof TEMPORAL_ELASTIC_K)[number])) {
    throw new Error(`K outside elastic set: ${k}`);
  }
  const defaultRole: TemporalRole = TEMPORAL_DWELL_ELASTIC_K.includes(
    elasticK as (typeof TEMPORAL_DWELL_ELASTIC_K)[number],
  )
    ? "dwell"
    : "transit";
  const role = options.role ?? defaultRole;
  const depth = options.depth ?? (role === "dwell" ? 4 : 3);
  const hop: TemporalHopSpec = {
    node: `${mask}@${normalizedPhase}`,
    degree: options.degree ?? 1,
    stride: options.stride ?? 2,
    depth,
    k: elasticK,
    role,
    ...(options.rotation !== undefined ? { rotation: options.rotation } : {}),
  };
  return compileTemporalScheduleInternal(
    options.label ?? `l42-mask-${mask}-phase-${normalizedPhase}`,
    [hop],
    {
      barMode: options.barMode ?? "z12",
      voiceLead: options.voiceLead ?? true,
      leadMode: options.leadMode ?? "governed_dyads_chord_responsive",
      tickMs: options.tickMs ?? TEMPORAL_TICK_MS,
      initialQ: Math.trunc(qIn),
    },
  );
}

export function routeHopsFromAnchors(anchorIds: readonly number[]): TemporalHopSpec[] {
  const hops: TemporalHopSpec[] = [];
  anchorIds.forEach((anchorId, index) => {
    if (!Number.isInteger(anchorId) || !temporalMaskRecord(anchorId)?.playable) {
      throw new Error(`anchor ${anchorId} is not a playable state`);
    }
    if (index > 0) {
      hops.push({
        node: `${anchorId}@0`,
        degree: 1,
        stride: 2,
        depth: 3,
        k: 5,
        role: "transit",
      });
    }
    hops.push({
      node: `${anchorId}@0`,
      degree: 1,
      stride: 2,
      depth: 4,
      k: 12,
      role: "dwell",
    });
  });
  return hops;
}

export interface ParsedTemporalMidiEvent {
  tick: number;
  status: number;
  kind:
    | "note-on"
    | "note-off"
    | "meta"
    | "program"
    | "control"
    | "pitch-bend"
    | "other";
  channel?: number;
  note?: number;
  velocity?: number;
  metaType?: number;
  data?: number[];
}

export interface ParsedTemporalMidi {
  format: number;
  trackCount: number;
  division: number;
  tracks: ParsedTemporalMidiEvent[][];
}

function byteStringToBytes(text: string, maxChars: number): number[] {
  const truncated = text.slice(0, maxChars);
  const bytes: number[] = [];
  for (let index = 0; index < truncated.length; index += 1) {
    const code = truncated.charCodeAt(index);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else {
      bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }
  return bytes;
}

function vlqBytes(value: number): number[] {
  let remaining = Math.trunc(value);
  const chunks = [remaining & 0x7f];
  remaining >>>= 7;
  while (remaining > 0) {
    chunks.push((remaining & 0x7f) | 0x80);
    remaining >>>= 7;
  }
  return chunks.reverse();
}

function metaEventBytes(kind: number, payload: readonly number[]): number[] {
  return [0xff, kind, ...vlqBytes(payload.length), ...payload];
}

function textEventBytes(text: string): number[] {
  return metaEventBytes(0x01, byteStringToBytes(text, 127));
}

function markerEventBytes(text: string): number[] {
  return metaEventBytes(0x06, byteStringToBytes(text, 127));
}

interface MidiTrackEvent {
  tick: number;
  priority: number;
  payload: number[];
}

function compareByteArrays(left: readonly number[], right: readonly number[]): number {
  const length = Math.min(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return left.length - right.length;
}

function encodeTrack(events: readonly MidiTrackEvent[]): number[] {
  const sorted = [...events].sort((left, right) => {
    if (left.tick !== right.tick) return left.tick - right.tick;
    if (left.priority !== right.priority) return left.priority - right.priority;
    return compareByteArrays(left.payload, right.payload);
  });
  const output: number[] = [];
  let previousTick = 0;
  for (const event of sorted) {
    output.push(...vlqBytes(event.tick - previousTick));
    output.push(...event.payload);
    previousTick = event.tick;
  }
  output.push(...vlqBytes(0));
  output.push(0xff, 0x2f, 0x00);
  return output;
}

export function encodeTemporalMidi(
  schedule: TemporalSchedule,
  label?: string,
): Uint8Array {
  const conductor: MidiTrackEvent[] = [
    {
      tick: 0,
      priority: 0,
      payload: metaEventBytes(0x51, [0x09, 0x27, 0xc0]),
    },
    {
      tick: 0,
      priority: 0,
      payload: textEventBytes(`L41 ${label ?? schedule.label}`),
    },
  ];
  const padEvents: MidiTrackEvent[] = [];
  const leadEvents: MidiTrackEvent[] = [];
  const stepsByBar = new Map<number, TemporalMicroStep[]>();
  for (const step of schedule.microSteps) {
    const list = stepsByBar.get(step.bar) ?? [];
    list.push(step);
    stepsByBar.set(step.bar, list);
  }
  schedule.bars.forEach((bar, index) => {
    const startTick = msToMidiTicks(bar.startMs);
    const endTick = startTick + msToMidiTicks(bar.durationMs);
    if (index === 0 || bar.meterChangedFromPrev) {
      conductor.push({
        tick: startTick,
        priority: 0,
        payload: metaEventBytes(0x58, bar.meter.smf58Bytes),
      });
    }
    const marker = `bar ${bar.bar} ${bar.node} ${bar.office ?? "withheld"} deg ${bar.degree} rot ${bar.rotation} K ${bar.k} meter ${bar.meter.meter}`;
    conductor.push({
      tick: startTick,
      priority: 0,
      payload: markerEventBytes(marker),
    });
    for (const note of [...bar.chordMidi, bar.bassMidi]) {
      const midiNote = Math.trunc(note);
      padEvents.push({
        tick: startTick,
        priority: 2,
        payload: [0x90, midiNote & 0x7f, 100],
      });
      padEvents.push({
        tick: endTick,
        priority: 1,
        payload: [0x80, midiNote & 0x7f, 0],
      });
    }
    for (const step of stepsByBar.get(bar.bar) ?? []) {
      const tick = step.midiOnsetTick;
      const offTick = step.midiOffTick;
      const velocity = step.projectionMode === "direct_orbit_pc" ? 100 : 80;
      const primary = Math.trunc(step.primaryMidi) & 0x7f;
      leadEvents.push({
        tick,
        priority: 2,
        payload: [0x91, primary, velocity],
      });
      leadEvents.push({
        tick: offTick,
        priority: 1,
        payload: [0x81, primary, 0],
      });
      if (step.partnerMidi !== null) {
        const partner = Math.trunc(step.partnerMidi) & 0x7f;
        leadEvents.push({
          tick,
          priority: 2,
          payload: [0x91, partner, Math.max(1, velocity - 20)],
        });
        leadEvents.push({
          tick: offTick,
          priority: 1,
          payload: [0x81, partner, 0],
        });
      }
    }
  });
  const tracks = [encodeTrack(conductor), encodeTrack(padEvents), encodeTrack(leadEvents)];
  const output: number[] = [
    0x4d,
    0x54,
    0x68,
    0x64,
    0x00,
    0x00,
    0x00,
    0x06,
    0x00,
    0x01,
    0x00,
    tracks.length,
    (TEMPORAL_TICKS_PER_QUARTER >> 8) & 0xff,
    TEMPORAL_TICKS_PER_QUARTER & 0xff,
  ];
  for (const track of tracks) {
    output.push(0x4d, 0x54, 0x72, 0x6b);
    output.push(
      (track.length >>> 24) & 0xff,
      (track.length >>> 16) & 0xff,
      (track.length >>> 8) & 0xff,
      track.length & 0xff,
    );
    output.push(...track);
  }
  return Uint8Array.from(output);
}

export function parseTemporalMidi(midiBytes: Uint8Array): ParsedTemporalMidi {
  const bytes = Array.from(midiBytes);
  if (bytes.length < 14 || bytes[0] !== 0x4d || bytes[1] !== 0x54 || bytes[2] !== 0x68 || bytes[3] !== 0x64) {
    throw new Error("missing MThd header");
  }
  const headerLength = (bytes[4] << 24) | (bytes[5] << 16) | (bytes[6] << 8) | bytes[7];
  if (headerLength !== 6) throw new Error("bad MThd length");
  const format = (bytes[8] << 8) | bytes[9];
  const trackCount = (bytes[10] << 8) | bytes[11];
  const division = (bytes[12] << 8) | bytes[13];
  let cursor = 14;
  const tracks: ParsedTemporalMidiEvent[][] = [];
  const readVlq = (): number => {
    let value = 0;
    for (let count = 0; count < 4; count += 1) {
      if (cursor >= bytes.length) throw new Error("truncatedVLQ");
      const byte = bytes[cursor];
      cursor += 1;
      value = (value << 7) | (byte & 0x7f);
      if ((byte & 0x80) === 0) return value;
    }
    throw new Error("invalid VLQ");
  };
  for (let trackIndex = 0; trackIndex < trackCount; trackIndex += 1) {
    if (
      bytes[cursor] !== 0x4d ||
      bytes[cursor + 1] !== 0x54 ||
      bytes[cursor + 2] !== 0x72 ||
      bytes[cursor + 3] !== 0x6b
    ) {
      throw new Error("missing MTrk");
    }
    const chunkLength =
      ((bytes[cursor + 4] << 24) |
        (bytes[cursor + 5] << 16) |
        (bytes[cursor + 6] << 8) |
        bytes[cursor + 7]) >>>
      0;
    cursor += 8;
    const trackEnd = cursor + chunkLength;
    let tick = 0;
    let runningStatus: number | null = null;
    const events: ParsedTemporalMidiEvent[] = [];
    while (cursor < trackEnd) {
      tick += readVlq();
      let status = bytes[cursor];
      if (status < 0x80) {
        if (runningStatus === null) throw new Error("missing running status");
        status = runningStatus;
      } else {
        cursor += 1;
        if (status < 0xf0) runningStatus = status;
      }
      if (status === 0xff) {
        const metaType = bytes[cursor];
        cursor += 1;
        const length = readVlq();
        const data = bytes.slice(cursor, cursor + length);
        cursor += length;
        events.push({ tick, status, kind: "meta", metaType, data });
        if (metaType === 0x2f) break;
      } else if (status >= 0xf0) {
        events.push({ tick, status, kind: "other" });
      } else if (status >= 0x80 && status <= 0x8f) {
        const note = bytes[cursor];
        const velocity = bytes[cursor + 1];
        cursor += 2;
        events.push({
          tick,
          status,
          kind: "note-off",
          channel: status & 0x0f,
          note,
          velocity,
        });
      } else if (status >= 0x90 && status <= 0x9f) {
        const note = bytes[cursor];
        const velocity = bytes[cursor + 1];
        cursor += 2;
        events.push({
          tick,
          status,
          kind: velocity === 0 ? "note-off" : "note-on",
          channel: status & 0x0f,
          note,
          velocity,
        });
      } else if (status >= 0xa0 && status <= 0xaf) {
        cursor += 2;
        events.push({ tick, status, kind: "other" });
      } else if (status >= 0xb0 && status <= 0xbf) {
        const controller = bytes[cursor];
        const value = bytes[cursor + 1];
        cursor += 2;
        events.push({
          tick,
          status,
          kind: "control",
          channel: status & 0x0f,
          data: [controller, value],
        });
      } else if (status >= 0xc0 && status <= 0xcf) {
        const program = bytes[cursor];
        cursor += 1;
        events.push({
          tick,
          status,
          kind: "program",
          channel: status & 0x0f,
          data: [program],
        });
      } else if (status >= 0xd0 && status <= 0xdf) {
        cursor += 1;
        events.push({ tick, status, kind: "other" });
      } else if (status >= 0xe0 && status <= 0xef) {
        const lsb = bytes[cursor];
        const msb = bytes[cursor + 1];
        cursor += 2;
        events.push({
          tick,
          status,
          kind: "pitch-bend",
          channel: status & 0x0f,
          data: [lsb, msb],
        });
      } else {
        events.push({ tick, status, kind: "other" });
      }
    }
    cursor = trackEnd;
    tracks.push(events);
  }
  return { format, trackCount, division, tracks };
}
