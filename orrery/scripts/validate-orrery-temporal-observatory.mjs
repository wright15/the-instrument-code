#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDirectory, "..", "..");
const BUNDLE_PATH = path.join(root, "orrery/src/generated/temporal-observatory.v1.json");
const GENERATOR_PATH = path.join(root, "scripts/build-orrery-temporal-observatory.py");
const EXPECTED_SOURCES = [
  "tools/governed-loop/node-observatory/rhythmic_taxonomy.py",
  "tools/governed-loop/node-observatory/temporal_observatory_core.py",
  "tools/governed-loop/node-observatory/mvp9_temporal.py",
  "tools/governed-loop/node-observatory/degree_ladder.py",
  "tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py",
  "canonical/universal-heptatonic-ledger.json",
];

function sha256(payload) {
  return crypto.createHash("sha256").update(payload).digest("hex");
}

function canonicalJson(value) {
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
}

function findFloats(value, at = "root", found = []) {
  if (typeof value === "number" && !Number.isInteger(value)) {
    found.push(at);
  } else if (Array.isArray(value)) {
    value.forEach((child, index) => findFloats(child, `${at}[${index}]`, found));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      findFloats(child, `${at}.${key}`, found);
    }
  }
  return found;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`INVALID_TEMPORAL_OBSERVATORY: ${message}`);
  }
}

function sortedUniqueCount(values) {
  return new Set(values.map((value) => JSON.stringify(value))).size;
}

function isHex64(value) {
  return typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
}

const bundle = JSON.parse(fs.readFileSync(BUNDLE_PATH, "utf8"));

// 1. Header & guard flags.
assert(bundle.schemaVersion === "harmonic-orrery.temporal-observatory.v1", "schemaVersion");
assert(bundle.bundleId === "TEMPORAL_OBSERVATORY_V1", "bundleId");
assert(bundle.authorityBoundary === "planning_evidence", "authorityBoundary");
assert(bundle.admissionEffect === "none", "admissionEffect");
assert(bundle.globalCHNull === true, "globalCHNull");
assert(bundle.causationClaim === false, "causationClaim");
assert(bundle.physicalQuantityClaim === false, "physicalQuantityClaim");
assert(bundle.gov517_correspondence_claimed === false, "gov517_correspondence_claimed");
assert(bundle.tierClassifier === false, "tierClassifier");
assert(bundle.llmCalls === 0, "llmCalls");
assert(bundle.generator === "scripts/build-orrery-temporal-observatory.py", "generator path");
assert(isHex64(bundle.generatorSha256), "generatorSha256 format");
assert(
  bundle.generatorSha256 === sha256(fs.readFileSync(GENERATOR_PATH)),
  "generatorSha256 matches live script bytes",
);
assert(Array.isArray(bundle.invocationArgs), "invocationArgs array");
assert(typeof bundle.generatedAt === "string" && bundle.generatedAt.length > 0, "generatedAt");

// 2. Source bindings.
assert(Array.isArray(bundle.sources) && bundle.sources.length === EXPECTED_SOURCES.length, "sources length");
for (let index = 0; index < EXPECTED_SOURCES.length; index += 1) {
  const source = bundle.sources[index];
  const relative = EXPECTED_SOURCES[index];
  assert(source.artifact === relative, `source artifact ${relative}`);
  assert(isHex64(source.sha256), `source sha format ${relative}`);
  const actual = sha256(fs.readFileSync(path.join(root, relative)));
  assert(source.sha256 === actual, `source sha matches ${relative}`);
}

// 3. Deterministic fingerprint.
const core = { ...bundle };
delete core.bundleFingerprint;
const recomputedFingerprint = sha256(Buffer.from(canonicalJson(core), "utf8"));
assert(bundle.bundleFingerprint === recomputedFingerprint, "bundleFingerprint deterministic core hash");

// 4. Zero floats.
const floatPaths = findFloats(bundle);
assert(floatPaths.length === 0, `zero floats violated at ${floatPaths.slice(0, 5).join(", ")}`);

// 5. Vocabulary hygiene.
const serialized = JSON.stringify(bundle);
const templateRe = /\b(full|bare|shell|triad|triad_9|seventh|ninth_drop5|rootless_13th|cycle)\b/;
const romanRe = /\b(I|II|III|IV|V|VI|VII)\b/;
const tonalRe = /\b(major|minor|diminished|augmented)\b/;
assert(!templateRe.test(serialized), "zero template names");
assert(!romanRe.test(serialized), "zero standalone Roman numerals");
assert(!tonalRe.test(serialized), "zero tonal quality names");

// 6. Constants.
assert(bundle.constants.tickMs === 150, "tickMs 150");
assert(bundle.constants.ticksPerQuarter === 480, "ticksPerQuarter 480");
assert(bundle.constants.msPerQuarter === 600, "msPerQuarter 600");
assert(bundle.constants.dwellBudgetTicks === 24, "dwellBudgetTicks 24");
assert(bundle.constants.transitBudgetTicks === 12, "transitBudgetTicks 12");
assert(bundle.constants.legacyTransitBudgetTicks === 10, "legacyTransitBudgetTicks 10");
assert(
  JSON.stringify(bundle.constants.elasticK) === JSON.stringify([5, 6, 8, 12, 16]),
  "elasticK",
);
assert(bundle.constants.s16Size === 16, "s16Size 16");
assert(bundle.constants.phaseCount === 12, "phaseCount 12");
assert(bundle.constants.qStateCount === 16, "qStateCount 16");
assert(bundle.constants.liftedNodeCount === 5544, "liftedNodeCount 5544");
assert(Array.isArray(bundle.q1Table) && bundle.q1Table.length === 16, "q1Table length 16");
assert(
  bundle.q1Table.every((value) => Number.isInteger(value) && value >= 0 && value <= 15),
  "q1Table range 0..15",
);
assert(
  Array.isArray(bundle.traversalCycle) && bundle.traversalCycle.length === 12,
  "traversalCycle length 12",
);
assert(
  JSON.stringify(bundle.traversalCycle) === JSON.stringify([0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5]),
  "traversalCycle pinned",
);
assert(JSON.stringify(bundle.stillSet) === JSON.stringify([12, 13, 14, 15]), "stillSet pinned");
assert(
  JSON.stringify(bundle.modeCodeVocabulary) ===
    JSON.stringify(["direct_orbit_pc", "degree_modulo_7", "still_set_hold"]),
  "modeCodeVocabulary pinned",
);

// 7. Subnode catalog.
const catalogIds = Object.keys(bundle.subnodeCatalog);
assert(catalogIds.length === 330, `subnodeCatalog count ${catalogIds.length}`);
for (const id of catalogIds) {
  const row = bundle.subnodeCatalog[id];
  assert(row.baseSubnodeId === id, `catalog id ${id}`);
  assert(Array.isArray(row.pitchClasses) && row.pitchClasses.length === 5, `catalog pcs ${id}`);
  assert(Array.isArray(row.snapTable) && row.snapTable.length === 12, `snapTable ${id}`);
  assert(
    row.snapTable.every((pc) => Number.isInteger(pc) && row.pitchClasses.includes(pc)),
    `snapTable targets focal pcs ${id}`,
  );
}

// 8. Mask coverage, taxonomy counts, and budget closure.
const maskIds = Object.keys(bundle.masks);
assert(maskIds.length === 462, `maskCount ${maskIds.length}`);
const masks = maskIds.map((id) => bundle.masks[id]);
for (const mask of masks) {
  assert(mask.stateId === Number(String(mask.stateId)), `stateId ${mask.stateId}`);
  assert(mask.playable === (mask.role !== "boundary"), `playable/role consistency ${mask.stateId}`);
  if (mask.playable) {
    assert(mask.office !== null && mask.officeStatus === "available", `office available ${mask.stateId}`);
  } else {
    assert(mask.office === null && mask.officeStatus === "withheld", `office withheld ${mask.stateId}`);
  }
  assert(mask.basePitchClasses.length === 7, `basePitchClasses ${mask.stateId}`);
  assert(mask.baseContainer.length === 7 && mask.baseContainer[0] === 0, `baseContainer ${mask.stateId}`);
  assert(
    Array.isArray(mask.anchoredSubnodeIds) && mask.anchoredSubnodeIds.length > 0,
    `anchoredSubnodeIds ${mask.stateId}`,
  );
  for (const subId of mask.anchoredSubnodeIds) {
    assert(Object.hasOwn(bundle.subnodeCatalog, subId), `catalog ref ${subId}`);
  }
  const inverted = mask.basePitchClasses.reduce((acc, pc) => acc | (1 << (((12 - pc) % 12) % 12)), 0);
  assert(mask.i0MirrorMask === inverted, `i0MirrorMask ${mask.stateId}`);
  assert(Object.hasOwn(bundle.masks, String(mask.i0MirrorMask)), `mirror present ${mask.stateId}`);
  assert(
    bundle.masks[String(mask.i0MirrorMask)].i0MirrorMask === mask.stateId,
    `mirror involution ${mask.stateId}`,
  );
  assert(mask.weights.length === 12, `weights length ${mask.stateId}`);
  assert(
    mask.weights.every((value) => Number.isInteger(value) && value >= 1 && value <= 4),
    `weights range ${mask.stateId}`,
  );
  assert(mask.degrees.length === 12, `degrees length ${mask.stateId}`);
  assert(mask.tierLabels.length === 12, `tierLabels length ${mask.stateId}`);
  assert(
    mask.dwellDuration.length === 12 &&
      mask.dwellDuration.every((value) => Number.isInteger(value) && value >= 1) &&
      mask.dwellDuration.reduce((a, b) => a + b, 0) === 24,
    `dwellDuration closure 24 ${mask.stateId}`,
  );
  assert(
    mask.transitDuration.length === 5 &&
      mask.transitDuration.every((value) => Number.isInteger(value) && value >= 1) &&
      mask.transitDuration.reduce((a, b) => a + b, 0) === 12,
    `transitDuration closure 12 ${mask.stateId}`,
  );
  assert(
    mask.transitLegacyDuration.length === 5 &&
      mask.transitLegacyDuration.reduce((a, b) => a + b, 0) === 10,
    `transitLegacyDuration closure 10 ${mask.stateId}`,
  );
  assert(mask.dwellMeter.meter === "12/8" && mask.dwellMeter.barBudgetTicks === 24, `dwellMeter ${mask.stateId}`);
  assert(
    mask.dwellMeter.smf58Bytes.length === 4 &&
      mask.dwellMeter.smf58Bytes[0] === 12 &&
      mask.dwellMeter.smf58Bytes[1] === 3 &&
      mask.dwellMeter.smf58Bytes[2] === 24 &&
      mask.dwellMeter.smf58Bytes[3] === 8,
    `dwellMeter smf58 ${mask.stateId}`,
  );
  assert(mask.transitMeter.meter === "3/4" && mask.transitMeter.barBudgetTicks === 12, `transitMeter 3/4 ${mask.stateId}`);
  assert(mask.transitK6Meter.meter === "6/8" && mask.transitK6Meter.barBudgetTicks === 12, `transitK6Meter 6/8 ${mask.stateId}`);
  assert(mask.transitLegacyMeter.meter === "5/8" && mask.transitLegacyMeter.barBudgetTicks === 10, `transitLegacyMeter 5/8 ${mask.stateId}`);
  for (const field of [
    "s16DwellTransfer",
    "s16TransitTransfer",
    "s16TransitK6Transfer",
    "s16DwellK8Transfer",
    "s16DwellK16Transfer",
  ]) {
    const table = mask[field];
    assert(
      Array.isArray(table) &&
        table.length === 16 &&
        table.every((value) => Number.isInteger(value) && value >= 0 && value <= 15),
      `${field} bounds 0..15 ${mask.stateId}`,
    );
  }
  if (mask.playable) {
    assert(mask.baseProjection !== null, `baseProjection ${mask.stateId}`);
    const { emittedPc, modeCode, orbitIndex } = mask.baseProjection;
    assert(emittedPc.length === 16 && emittedPc.every((v) => v >= 0 && v <= 11), `baseProjection.emittedPc ${mask.stateId}`);
    assert(modeCode.length === 16 && modeCode.every((v) => v >= 0 && v <= 2), `baseProjection.modeCode ${mask.stateId}`);
    assert(orbitIndex.length === 16 && orbitIndex.every((v) => v >= -1 && v <= 11), `baseProjection.orbitIndex ${mask.stateId}`);
    assert(mask.canonicalPhase0Stacks !== null, `canonicalPhase0Stacks ${mask.stateId}`);
    assert(
      mask.canonicalPhase0DwellTemplate !== null && mask.canonicalPhase0DwellTemplate.steps.length === 12,
      `canonicalPhase0DwellTemplate ${mask.stateId}`,
    );
    assert(
      mask.canonicalPhase0DwellTemplate.stepTicks.reduce((a, b) => a + b, 0) === 24,
      `canonicalPhase0DwellTemplate budget ${mask.stateId}`,
    );
    assert(
      mask.canonicalPhase0TransitTemplate !== null && mask.canonicalPhase0TransitTemplate.steps.length === 5,
      `canonicalPhase0TransitTemplate ${mask.stateId}`,
    );
    assert(
      mask.canonicalPhase0TransitTemplate.stepTicks.reduce((a, b) => a + b, 0) === 12,
      `canonicalPhase0TransitTemplate budget ${mask.stateId}`,
    );
  } else {
    assert(mask.baseProjection === null, `boundary baseProjection null ${mask.stateId}`);
    assert(mask.canonicalPhase0Stacks === null, `boundary stacks null ${mask.stateId}`);
    assert(mask.canonicalPhase0DwellTemplate === null, `boundary dwell template null ${mask.stateId}`);
    assert(mask.canonicalPhase0TransitTemplate === null, `boundary transit template null ${mask.stateId}`);
  }
}

const playableCount = masks.filter((mask) => mask.playable).length;
const boundaryCount = masks.length - playableCount;
const weightVectors = sortedUniqueCount(masks.map((mask) => mask.weights));
const dwellDurations = sortedUniqueCount(masks.map((mask) => mask.dwellDuration));
const transitDurations = sortedUniqueCount(masks.map((mask) => mask.transitDuration));
assert(playableCount === 308, `playableCount ${playableCount}`);
assert(boundaryCount === 154, `boundaryCount ${boundaryCount}`);
assert(weightVectors === 386, `weightVectors ${weightVectors}`);
assert(dwellDurations === 289, `dwellDurations ${dwellDurations}`);
assert(transitDurations === 30, `transitDurations ${transitDurations}`);

// Dwell and transit cluster sizes recomputed from vector multiplicity.
const dwellCounts = new Map();
const transitCounts = new Map();
for (const mask of masks) {
  const dwellKey = JSON.stringify(mask.dwellDuration);
  const transitKey = JSON.stringify(mask.transitDuration);
  dwellCounts.set(dwellKey, (dwellCounts.get(dwellKey) ?? 0) + 1);
  transitCounts.set(transitKey, (transitCounts.get(transitKey) ?? 0) + 1);
}
let dwellSingletonCount = 0;
for (const mask of masks) {
  const dwellSize = dwellCounts.get(JSON.stringify(mask.dwellDuration));
  const transitSize = transitCounts.get(JSON.stringify(mask.transitDuration));
  assert(mask.dwellClusterSize === dwellSize, `dwellClusterSize ${mask.stateId}`);
  assert(mask.transitClusterSize === transitSize, `transitClusterSize ${mask.stateId}`);
  assert(mask.isDwellSingleton === (dwellSize === 1), `isDwellSingleton ${mask.stateId}`);
  if (dwellSize === 1) dwellSingletonCount += 1;
}
assert(dwellSingletonCount === 202, `dwellSingletonCount ${dwellSingletonCount}`);

// Chiral mirror counts.
let achiralCount = 0;
let sameDwellAsI0 = 0;
for (const mask of masks) {
  const mirror = bundle.masks[String(mask.i0MirrorMask)];
  if (mask.i0MirrorMask === mask.stateId) achiralCount += 1;
  if (JSON.stringify(mask.dwellDuration) === JSON.stringify(mirror.dwellDuration)) sameDwellAsI0 += 1;
}
assert(achiralCount === 10, `achiralMasks ${achiralCount}`);
assert(masks.length - achiralCount === 452, "chiralMasks 452");
assert(sameDwellAsI0 - achiralCount === 0, "chiralMirrorDwellCollisions 0");

const summary = bundle.taxonomySummary;
assert(summary.maskCount === 462, "taxonomySummary.maskCount");
assert(summary.liftedNodeCount === 5544, "taxonomySummary.liftedNodeCount");
assert(summary.playableMaskCount === 308, "taxonomySummary.playableMaskCount");
assert(summary.boundaryMaskCount === 154, "taxonomySummary.boundaryMaskCount");
assert(summary.distinct.weightVectors === 386, "taxonomySummary weightVectors 386");
assert(summary.distinct.dwellDurations === 289, "taxonomySummary dwellDurations 289");
assert(summary.distinct.transitDurations === 30, "taxonomySummary transitDurations 30");
assert(summary.dwellSingletonCount === 202, "taxonomySummary dwellSingletonCount 202");
assert(summary.chiralMirror.achiralMasks === 10, "taxonomySummary achiralMasks 10");
assert(summary.chiralMirror.chiralMasks === 452, "taxonomySummary chiralMasks 452");
assert(summary.chiralMirror.chiralMirrorDwellCollisions === 0, "taxonomySummary chiralMirrorDwellCollisions 0");

// 9. Pre-compiled L41 benchmarks.
const expectedBenchmarks = ["andalusian_bridge", "modal_triangle", "elastic_k_arc"];
assert(
  JSON.stringify(Object.keys(bundle.benchmarks).sort()) === JSON.stringify(expectedBenchmarks.slice().sort()),
  "benchmark keys",
);
for (const key of expectedBenchmarks) {
  const entry = bundle.benchmarks[key];
  assert(entry.key === key && Array.isArray(entry.specs) && entry.specs.length > 0, `benchmark shape ${key}`);
  const schedule = entry.schedule;
  assert(
    schedule.schemaVersion === "governed-loop.l41-temporal-observatory.v1",
    `benchmark schema ${key}`,
  );
  assert(schedule.bars.length === entry.specs.length, `benchmark bar count ${key}`);
  assert(schedule.summary.closureFailures === 0, `benchmark closure ${key}`);
  assert(schedule.summary.modalColorPassSteps === 0, `benchmark modalColorPass ${key}`);
  assert(schedule.summary.outOfMaskSteps === 0, `benchmark outOfMask ${key}`);
  assert(schedule.summary.outOfMaskLeadSteps === 0, `benchmark outOfMaskLead ${key}`);
  assert(schedule.summary.dyadUnisonLeaks === 0, `benchmark dyadUnison ${key}`);
  assert(schedule.summary.unsafeStructuralLandings === 0, `benchmark unsafeStructural ${key}`);
  assert(schedule.summary.unsafeLandingSteps === 0, `benchmark unsafeLanding ${key}`);
  assert(schedule.summary.prefixScanMatch === true, `benchmark prefixScanMatch ${key}`);
  assert(
    JSON.stringify(schedule.summary.prefixScanStates) ===
      JSON.stringify(schedule.summary.sequentialQStates),
    `benchmark prefixScan parity ${key}`,
  );
  for (const bar of schedule.bars) {
    assert(
      bar.stepTicks.reduce((a, b) => a + b, 0) === bar.durationTicks && bar.closureOk === true,
      `benchmark bar closure ${key} bar ${bar.bar}`,
    );
  }
  for (const step of schedule.microSteps) {
    assert(step.midiOnsetTick === step.startTick * 120, `benchmark midiOnsetTick ${key}`);
    assert(step.midiDurationTicks === step.durationTicks * 120, `benchmark midiDurationTicks ${key}`);
    assert(step.midiOffTick === step.midiOnsetTick + step.midiDurationTicks, `benchmark midiOffTick ${key}`);
  }
}

console.log(
  JSON.stringify(
    {
      verdict: "PASS",
      bundleId: bundle.bundleId,
      bundleFingerprint: bundle.bundleFingerprint,
      maskCount: maskIds.length,
      playableMaskCount: playableCount,
      boundaryMaskCount: boundaryCount,
      subnodeCount: catalogIds.length,
      benchmarkCount: expectedBenchmarks.length,
    },
    null,
    2,
  ),
);
