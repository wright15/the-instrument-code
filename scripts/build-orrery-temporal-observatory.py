#!/usr/bin/env python3
"""L42 zero-float Orrery temporal observatory read-model generator.

Read-only overlay over the frozen L36 Q engine, L38 temporal engine, L40
rhythmic taxonomy, degree ladder, and L41 temporal observatory core. All
arithmetic is integer add/sub/mul/floor-divide/modulo/comparison; no float
literals, division nodes, exponentiation nodes, or forbidden math tokens appear
in this module.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True

_HERE = Path(__file__).resolve().parent
_REPO = _HERE.parents[0]
for _path in (
    _REPO.joinpath("tools", "governed-loop", "mvp8"),
    _REPO.joinpath("tools", "governed-loop", "mvp8", "task-b"),
    _REPO.joinpath("tools", "governed-loop", "node-observatory"),
):
    if str(_path) not in sys.path:
        sys.path.insert(0, str(_path))

import degree_ladder as ladder  # noqa: E402
import mvp8_common as mvp8_common  # noqa: E402
import mvp9_temporal as temporal  # noqa: E402
import rhythmic_taxonomy as taxonomy  # noqa: E402
import temporal_observatory_core as core  # noqa: E402
import node_observatory_temporal as leaf  # noqa: E402
from mvp8_pentatonic_q_engine import BAND, PentatonicEngine  # noqa: E402

SCHEMA_VERSION = "harmonic-orrery.temporal-observatory.v1"
BUNDLE_ID = "TEMPORAL_OBSERVATORY_V1"
GENERATOR_PATH = "scripts/build-orrery-temporal-observatory.py"
OUTPUT_PATH = "orrery/src/generated/temporal-observatory.v1.json"
GENERATED_AT = "2026-12-31T00:00:00Z"
MODE_CODE_VOCABULARY = (
    "direct_orbit_pc",
    "degree_modulo_7",
    "still_set_hold",
)
SOURCE_PATHS = (
    "tools/governed-loop/node-observatory/rhythmic_taxonomy.py",
    "tools/governed-loop/node-observatory/temporal_observatory_core.py",
    "tools/governed-loop/node-observatory/mvp9_temporal.py",
    "tools/governed-loop/node-observatory/degree_ladder.py",
    "tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py",
    "canonical/universal-heptatonic-ledger.json",
)
BENCHMARK_SPECS = (
    ("andalusian_bridge", "l41-andalusian-multi-office", leaf.BENCHMARK_ANDALUSIAN),
    ("modal_triangle", "l41-triangle-two-phase", leaf.BENCHMARK_TRIANGLE_TWO_PHASE),
    ("elastic_k_arc", "l41-elastic-k-arc", leaf.BENCHMARK_ELASTIC_K_ARC),
)


def _sha256_bytes(payload):
    return hashlib.sha256(payload).hexdigest()


def _sha256_file(path):
    return _sha256_bytes(path.read_bytes())


def _canonical_json(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=True)


def _mode_code(mode):
    if mode == "direct_orbit_pc":
        return 0
    if mode == "degree_modulo_7":
        return 1
    if mode == "still_set_hold":
        return 2
    raise ValueError(f"unknown projection mode: {mode}")


def _subnode_catalog(engine, masks):
    catalog = {}
    mask_subnode_ids = {}
    for mask in masks:
        row = engine.nodes[f"{mask}@0"]
        ids = []
        for sub in row["anchoredSubnodes"]:
            base_id = sub["baseSubnodeId"]
            ids.append(base_id)
            if base_id not in catalog:
                fpcs = [int(pc) for pc in sub["pitchClasses"]]
                catalog[base_id] = {
                    "baseSubnodeId": base_id,
                    "setClassId": sub["setClassId"],
                    "rootPc": int(sub["rootPc"]),
                    "pitchClasses": fpcs,
                    "isBridge": bool(sub["isBridge"]),
                    "isCornerstone": bool(sub["isCornerstone"]),
                    "snapTable": [
                        int(engine._snap_pc(pc, fpcs, 0)) for pc in range(12)
                    ],
                }
        mask_subnode_ids[str(mask)] = ids
    return catalog, mask_subnode_ids


def _base_projection(engine, mask):
    emitted = []
    modes = []
    orbits = []
    for q_state in range(16):
        record = engine.base_project(q_state, 0, f"{mask}@0")
        emitted.append(int(record["emittedPc"]))
        modes.append(_mode_code(record["projectionMode"]))
        orbit = record["orbitIndex"]
        orbits.append(-1 if orbit is None else int(orbit))
    return {
        "emittedPc": emitted,
        "modeCode": modes,
        "orbitIndex": orbits,
    }


def _compact_meter(raw):
    return {
        "numerator": int(raw["numerator"]),
        "denominator": int(raw["denominator"]),
        "denomPow2": int(raw["denomPow2"]),
        "meter": raw["meter"],
        "barBudgetTicks": int(raw["barBudgetTicks"]),
        "elasticK": int(raw["elasticK"]),
        "accentSubdivisionTicks": int(raw["accentSubdivisionTicks"]),
        "accentGroupCount": int(raw["accentGroupCount"]),
        "smf58Bytes": [int(value) for value in raw["smf58Bytes"]],
    }


def _canonical_phase0_stacks(engine, mask, offset):
    row = engine.nodes[f"{mask}@0"]
    container = ladder.container_from_row(row)
    dwell_rows = []
    for rotation in range(4):
        stack = ladder.stack_voicing(container, 1, 2, 4, rotation, offset)
        dwell_rows.append({
            "rotation": rotation,
            "rootDegree": int(stack["rootDegree"]),
            "rootPc": int(stack["rootPc"]),
            "shape": [int(value) for value in stack["shape"]],
            "orderedPcs": [int(value) for value in stack["orderedPcs"]],
            "pitchClasses": [int(value) for value in stack["pitchClasses"]],
            "chordMidi": [int(value) for value in stack["chordMidi"]],
            "bassMidi": int(stack["bassMidi"]),
        })
    transit_rows = []
    for rotation in range(3):
        stack = ladder.stack_voicing(container, 1, 2, 3, rotation, offset)
        transit_rows.append({
            "rotation": rotation,
            "rootDegree": int(stack["rootDegree"]),
            "rootPc": int(stack["rootPc"]),
            "shape": [int(value) for value in stack["shape"]],
            "orderedPcs": [int(value) for value in stack["orderedPcs"]],
            "pitchClasses": [int(value) for value in stack["pitchClasses"]],
            "chordMidi": [int(value) for value in stack["chordMidi"]],
            "bassMidi": int(stack["bassMidi"]),
        })
    return {
        "defaultDwell": {
            "k": 12,
            "degree": 1,
            "stride": 2,
            "depth": 4,
            "rotation": 0,
        },
        "defaultTransit": {
            "k": 5,
            "degree": 1,
            "stride": 2,
            "depth": 3,
            "rotation": 0,
        },
        "dwellK12Depth4": dwell_rows,
        "transitK5Depth3": transit_rows,
    }


def _canonical_template(engine, mask, k, depth, role):
    spec = {
        "node": f"{mask}@0",
        "degree": 1,
        "stride": 2,
        "depth": depth,
        "k": k,
        "role": role,
        "rotation": 0,
    }
    schedule = core.compile_temporal_schedule(
        engine, f"template-{mask}-{role}", [spec])
    bar = schedule["bars"][0]
    steps = [
        {
            "sub": int(step["sub"]),
            "emittedPc": int(step["emittedPc"]),
            "primaryPc": int(step["primaryPc"]),
            "partnerPc": None if step["partnerPc"] is None else int(step["partnerPc"]),
            "snapped": bool(step["snapped"]),
            "structural": bool(step["structural"]),
            "unsafeLanding": bool(step["unsafeLanding"]),
        }
        for step in schedule["microSteps"]
    ]
    return {
        "k": int(bar["k"]),
        "role": bar["role"],
        "degree": int(bar["degree"]),
        "stride": int(bar["stride"]),
        "depth": int(bar["depth"]),
        "rotation": int(bar["rotation"]),
        "rootDegree": int(bar["rootDegree"]),
        "rootPc": int(bar["rootPc"]),
        "chaldeanDegree": int(bar["chaldeanDegree"]),
        "shape": [int(value) for value in bar["shape"]],
        "chordPcs": [int(value) for value in bar["chordPcs"]],
        "chordMidi": [int(value) for value in bar["chordMidi"]],
        "inversion": int(bar["inversion"]),
        "bassPc": int(bar["bassPc"]),
        "bassMidi": int(bar["bassMidi"]),
        "stepTicks": [int(value) for value in bar["stepTicks"]],
        "qStateIn": int(bar["qStateIn"]),
        "qStateOut": int(bar["qStateOut"]),
        "steps": steps,
    }


def _mask_meters(focal_set_class):
    return _compact_meter(core.derive_bar_meter(24, 12, focal_set_class))


def _mask_transit_meter(focal_set_class):
    return _compact_meter(core.derive_bar_meter(12, 5, focal_set_class))


def _mask_transit_k6_meter(focal_set_class):
    return _compact_meter(core.derive_bar_meter(12, 6, focal_set_class))


def _mask_transit_legacy_meter(focal_set_class):
    return _compact_meter(core.derive_bar_meter(10, 5, focal_set_class))


def _mask_dwell_k8_meter(focal_set_class):
    return _compact_meter(core.derive_bar_meter(16, 8, focal_set_class))


def _mask_dwell_k16_meter(focal_set_class):
    return _compact_meter(core.derive_bar_meter(32, 16, focal_set_class))


def _i0_mirror_mask(engine, mask):
    pcs = engine.nodes[f"{mask}@0"]["pitchClasses"]
    inverted = 0
    for pc in pcs:
        inverted |= 1 << ((-int(pc)) % 12)
    return int(inverted)


def _build_benchmarks(engine):
    benchmarks = {}
    for key, label, specs in BENCHMARK_SPECS:
        schedule = core.compile_temporal_schedule(engine, label, specs)
        benchmarks[key] = {
            "key": key,
            "label": label,
            "specs": [
                {
                    "node": spec["node"],
                    "degree": int(spec["degree"]),
                    "stride": int(spec["stride"]),
                    "depth": int(spec["depth"]),
                    "k": int(spec["k"]),
                    "role": spec["role"],
                }
                for spec in specs
            ],
            "schedule": schedule,
        }
    return benchmarks


def build_bundle(repo_root=None):
    root = _REPO if repo_root is None else Path(repo_root)
    engine = PentatonicEngine()
    taxonomy_doc = taxonomy.build_rhythmic_taxonomy(engine)
    masks = sorted({int(row["mask"]) for row in engine.nodes.values()})
    if len(masks) != 462:
        raise ValueError(f"mask universe closed at {len(masks)}")
    catalog, mask_subnode_ids = _subnode_catalog(engine, masks)
    records = taxonomy_doc["records"]
    choir_meta = {}
    for mask in masks:
        row = engine.nodes[f"{mask}@0"]
        choir_meta[mask] = {
            "basePitchClasses": [int(pc) for pc in row["pitchClasses"]],
            "baseContainer": [
                int(pc)
                for pc in temporal.container_from_pcs(row["pitchClasses"], 0)
            ],
        }
    mask_bundle = {}
    playable_count = 0
    boundary_count = 0
    for mask in masks:
        record = records[str(mask)]
        signature = taxonomy.mask_rhythmic_signature(
            engine, mask, phase=0, q_in=0)
        role = record["role"]
        office = record["office"]
        playable = role != "boundary"
        if playable:
            playable_count += 1
        else:
            boundary_count += 1
        if playable and office is None:
            raise ValueError(f"playable mask without office: {mask}")
        if not playable and office is not None:
            raise ValueError(f"boundary mask with office: {mask}")
        register_offset = int(BAND.get(office, 0)) if office is not None else 0
        focal_set_class = record["focalSetClass"]
        dwell_cluster = int(record["dwellClusterSize"])
        entry = {
            "stateId": int(mask),
            "office": office,
            "officeStatus": "available" if office is not None else "withheld",
            "registerOffset": register_offset,
            "playable": bool(playable),
            "role": role,
            "tier": record["tier"],
            "forte": record["forte"],
            "chirality": record["chirality"],
            "i0MirrorMask": _i0_mirror_mask(engine, mask),
            "basePitchClasses": choir_meta[mask]["basePitchClasses"],
            "baseContainer": choir_meta[mask]["baseContainer"],
            "anchoredSubnodeIds": mask_subnode_ids[str(mask)],
            "focalSetClass": focal_set_class,
            "focalSelectionMode": record["focalSelectionMode"],
            "weights": [int(value) for value in record["weights"]],
            "tierLabels": list(signature["tierLabels"]),
            "degrees": [int(value) for value in signature["degrees"]],
            "dwellDuration": [int(value) for value in record["dwellDuration"]],
            "dwellClusterSize": dwell_cluster,
            "isDwellSingleton": dwell_cluster == 1,
            "transitDuration": [int(value) for value in record["transitDuration"]],
            "transitClusterSize": int(record["transitClusterSize"]),
            "transitLegacyDuration": [
                int(value) for value in record["transitLegacyDuration"]],
            "snaps": int(record["snaps"]),
            "qCarried": int(record["qCarried"]),
            "dwellMeter": _mask_meters(focal_set_class),
            "dwellK8Meter": _mask_dwell_k8_meter(focal_set_class),
            "dwellK16Meter": _mask_dwell_k16_meter(focal_set_class),
            "transitMeter": _mask_transit_meter(focal_set_class),
            "transitK6Meter": _mask_transit_k6_meter(focal_set_class),
            "transitLegacyMeter": _mask_transit_legacy_meter(focal_set_class),
            "s16DwellTransfer": [
                int(value)
                for value in taxonomy.bar_transfer_table(
                    engine, f"{mask}@0", 12, role="dwell")],
            "s16TransitTransfer": [
                int(value)
                for value in taxonomy.bar_transfer_table(
                    engine, f"{mask}@0", 5, role="transit")],
            "s16TransitK6Transfer": [
                int(value)
                for value in taxonomy.bar_transfer_table(
                    engine, f"{mask}@0", 6, role="transit")],
            "s16DwellK8Transfer": [
                int(value)
                for value in taxonomy.bar_transfer_table(
                    engine, f"{mask}@0", 8, role="dwell")],
            "s16DwellK16Transfer": [
                int(value)
                for value in taxonomy.bar_transfer_table(
                    engine, f"{mask}@0", 16, role="dwell")],
        }
        if playable:
            entry["baseProjection"] = _base_projection(engine, mask)
            entry["canonicalPhase0Stacks"] = _canonical_phase0_stacks(
                engine, mask, register_offset)
            entry["canonicalPhase0DwellTemplate"] = _canonical_template(
                engine, mask, 12, 4, "dwell")
            entry["canonicalPhase0TransitTemplate"] = _canonical_template(
                engine, mask, 5, 3, "transit")
        else:
            entry["baseProjection"] = None
            entry["canonicalPhase0Stacks"] = None
            entry["canonicalPhase0DwellTemplate"] = None
            entry["canonicalPhase0TransitTemplate"] = None
        mask_bundle[str(mask)] = entry
    taxonomy_summary = {
        "schemaVersion": taxonomy_doc["schemaVersion"],
        "phaseRoot": taxonomy_doc["phaseRoot"],
        "maskCount": int(taxonomy_doc["maskCount"]),
        "liftedNodeCount": int(taxonomy_doc["liftedNodeCount"]),
        "playableMaskCount": playable_count,
        "boundaryMaskCount": boundary_count,
        "distinct": {
            "weightVectors": int(taxonomy_doc["distinct"]["weightVectors"]),
            "dwellDurations": int(taxonomy_doc["distinct"]["dwellDurations"]),
            "transitDurations": int(taxonomy_doc["distinct"]["transitDurations"]),
        },
        "dwellClusterSizeHistogram": {
            str(key): int(value)
            for key, value in taxonomy_doc["dwellClusterSizeHistogram"].items()
        },
        "transitClusterSizeHistogram": {
            str(key): int(value)
            for key, value in taxonomy_doc["transitClusterSizeHistogram"].items()
        },
        "dwellSingletonCount": int(taxonomy_doc["dwellSingletonCount"]),
        "chiralMirror": {
            "achiralMasks": int(taxonomy_doc["chiralMirror"]["achiralMasks"]),
            "achiralMaskIds": [
                int(value) for value in taxonomy_doc["chiralMirror"]["achiralMaskIds"]],
            "chiralMasks": int(taxonomy_doc["chiralMirror"]["chiralMasks"]),
            "sameDwellAsI0": int(taxonomy_doc["chiralMirror"]["sameDwellAsI0"]),
            "chiralMirrorDwellCollisions": int(
                taxonomy_doc["chiralMirror"]["chiralMirrorDwellCollisions"]),
            "sameTransitAsI0": int(taxonomy_doc["chiralMirror"]["sameTransitAsI0"]),
        },
        "qZeroFixedPointMasks": int(taxonomy_doc["qZeroFixedPointMasks"]),
        "tieBreakQinSensitiveDwellNodes": int(
            taxonomy_doc["tieBreakQinSensitiveDwellNodes"]),
        "coordinateTotals": {
            "phase0PcSumTotal": int(taxonomy_doc["coordinateTotals"]["phase0PcSumTotal"]),
            "phase11PcSumTotal": int(taxonomy_doc["coordinateTotals"]["phase11PcSumTotal"]),
            "phase0Mean": int(taxonomy_doc["coordinateTotals"]["phase0Mean"]),
            "phase11Mean": int(taxonomy_doc["coordinateTotals"]["phase11Mean"]),
        },
    }
    sources = [
        {"artifact": relative, "sha256": _sha256_file(root.joinpath(relative))}
        for relative in SOURCE_PATHS
    ]
    generator_sha256 = _sha256_file(root.joinpath(GENERATOR_PATH))
    core_doc = {
        "schemaVersion": SCHEMA_VERSION,
        "bundleId": BUNDLE_ID,
        "authorityBoundary": "planning_evidence",
        "admissionEffect": "none",
        "authorityNote": (
            "Temporal observatory read-model emitted from frozen L36-L41 integer "
            "layers. Planning evidence only; no admission, physical quantity, "
            "causation claim, or tier classifier is created, and harmonic.C_H "
            "remains unresolved with a null value."
        ),
        "globalCHNull": True,
        "causationClaim": False,
        "physicalQuantityClaim": False,
        "gov517_correspondence_claimed": False,
        "tierClassifier": False,
        "llmCalls": 0,
        "generator": GENERATOR_PATH,
        "generatorSha256": generator_sha256,
        "invocationArgs": [],
        "generatedAt": GENERATED_AT,
        "sources": sources,
        "constants": {
            "tickMs": int(temporal.TICK_MS),
            "ticksPerQuarter": int(temporal.TICKS_PER_QUARTER),
            "msPerQuarter": int(temporal.MS_PER_QUARTER),
            "dwellBudgetTicks": int(temporal.DWELL_BUDGET_TICKS),
            "transitBudgetTicks": int(temporal.TRANSIT_BUDGET_TICKS),
            "legacyTransitBudgetTicks": int(temporal.LEGACY_TRANSIT_BUDGET_TICKS),
            "elasticK": [int(value) for value in core.ELASTIC_K],
            "dwellElasticK": [int(value) for value in core.DWELL_ELASTIC_K],
            "transitElasticK": [int(value) for value in core.TRANSIT_ELASTIC_K],
            "s16Size": int(taxonomy.S16_SIZE),
            "phaseCount": 12,
            "qStateCount": 16,
            "liftedNodeCount": len(engine.nodes),
        },
        "taxonomySummary": taxonomy_summary,
        "q1Table": [int(engine.advance(q)) for q in range(16)],
        "traversalCycle": [
            int(value) for value in mvp8_common.TRAVERSAL_CYCLE],
        "stillSet": [12, 13, 14, 15],
        "modeCodeVocabulary": list(MODE_CODE_VOCABULARY),
        "subnodeCatalog": catalog,
        "masks": mask_bundle,
        "benchmarks": _build_benchmarks(engine),
    }
    bundle = dict(core_doc)
    bundle["bundleFingerprint"] = _sha256_bytes(_canonical_json(core_doc).encode("utf-8"))
    return bundle


def serialize_bundle(bundle):
    return _canonical_json(bundle) + "\n"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    bundle = build_bundle(_REPO)
    core.validate_machine_record_vocabulary(json.dumps(bundle, sort_keys=True))
    text = serialize_bundle(bundle)
    output = _REPO.joinpath(OUTPUT_PATH)
    if args.check:
        if not output.is_file():
            raise SystemExit("STALE_TEMPORAL_OBSERVATORY: missing output")
        existing = output.read_text(encoding="utf-8")
        if existing != text:
            raise SystemExit("STALE_TEMPORAL_OBSERVATORY: bytes differ")
    else:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(text, encoding="utf-8")
    print(json.dumps({
        "bundleId": bundle["bundleId"],
        "bundleFingerprint": bundle["bundleFingerprint"],
        "maskCount": bundle["taxonomySummary"]["maskCount"],
        "playableMaskCount": bundle["taxonomySummary"]["playableMaskCount"],
        "boundaryMaskCount": bundle["taxonomySummary"]["boundaryMaskCount"],
        "stale": False,
    }, sort_keys=True))


if __name__ == "__main__":
    main()
