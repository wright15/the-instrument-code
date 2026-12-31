#!/usr/bin/env python3
"""Focus pin suite for L42 Orrery temporal observatory instrument."""
import ast
import hashlib
import importlib.util
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(os.environ.get(
    "L42_TEST_REPO", Path(__file__).resolve().parents[1]))
GENERATOR_PATH = REPO / "scripts/build-orrery-temporal-observatory.py"
BUNDLE_PATH = REPO / "orrery/src/generated/temporal-observatory.v1.json"

sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8"))
sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8/task-b"))
sys.path.insert(0, str(REPO / "tools/governed-loop/node-observatory"))

import node_observatory_temporal as leaf  # noqa: E402
import temporal_observatory_core as core  # noqa: E402


def _load_generator():
    spec = importlib.util.spec_from_file_location(
        "l42_orrery_temporal_observatory_generator", GENERATOR_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


generator = _load_generator()

CLASSIC_TRIANGLE = [
    {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4, "k": 12,
     "role": "dwell"},
    {"node": "2485@0", "degree": 5, "stride": 2, "depth": 3, "k": 5,
     "role": "transit"},
    {"node": "1717@0", "degree": 1, "stride": 2, "depth": 4, "k": 12,
     "role": "dwell"},
    {"node": "2485@0", "degree": 3, "stride": 2, "depth": 3, "k": 5,
     "role": "transit"},
    {"node": "2773@0", "degree": 1, "stride": 2, "depth": 4, "k": 12,
     "role": "dwell"},
    {"node": "2485@0", "degree": 5, "stride": 2, "depth": 3, "k": 5,
     "role": "transit"},
    {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4, "k": 12,
     "role": "dwell"},
]


def find_floats(value, path="root"):
    found = []
    if isinstance(value, float):
        found.append(path)
    elif isinstance(value, dict):
        for key, child in value.items():
            found.extend(find_floats(child, f"{path}.{key}"))
    elif isinstance(value, list):
        for index, child in enumerate(value):
            found.extend(find_floats(child, f"{path}[{index}]"))
    return found


def sha_file(relative_path):
    return hashlib.sha256((REPO / relative_path).read_bytes()).hexdigest()


def load_json(relative_path):
    return json.loads((REPO / relative_path).read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def bundle():
    return load_json("orrery/src/generated/temporal-observatory.v1.json")


@pytest.fixture(scope="module")
def engine():
    return core.default_engine()


def test_generator_ast_zero_float_and_no_literal_pins():
    source = GENERATOR_PATH.read_text(encoding="utf-8")
    tree = ast.parse(source)
    float_constants = [
        node.value for node in ast.walk(tree)
        if isinstance(node, ast.Constant) and isinstance(node.value, float)]
    assert float_constants == []
    assert not any(
        isinstance(node, ast.BinOp) and isinstance(node.op, ast.Div)
        for node in ast.walk(tree))
    assert not any(
        isinstance(node, ast.BinOp) and isinstance(node.op, ast.Pow)
        for node in ast.walk(tree))
    for token in ("import math", "from math", "float(", "1e", ".0"):
        assert token not in source
    assert re.findall(r"[0-9a-fA-F]{64}", source) == []
    assert "DECISION_LEDGER" not in source
    assert "decisionLedger" not in source


def test_bundle_zero_float_vocabulary_fingerprint_and_freshness(bundle):
    assert find_floats(bundle) == []
    core.validate_machine_record_vocabulary(json.dumps(bundle, sort_keys=True))
    assert bundle["schemaVersion"] == "harmonic-orrery.temporal-observatory.v1"
    assert bundle["bundleId"] == "TEMPORAL_OBSERVATORY_V1"
    assert bundle["authorityBoundary"] == "planning_evidence"
    assert bundle["admissionEffect"] == "none"
    assert bundle["globalCHNull"] is True
    assert bundle["causationClaim"] is False
    assert bundle["physicalQuantityClaim"] is False
    assert bundle["gov517_correspondence_claimed"] is False
    assert bundle["tierClassifier"] is False
    assert bundle["llmCalls"] == 0
    core_doc = {
        key: value for key, value in bundle.items()
        if key != "bundleFingerprint"}
    canonical = json.dumps(
        core_doc, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    expected = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    assert bundle["bundleFingerprint"] == expected
    rebuilt = generator.serialize_bundle(generator.build_bundle(REPO))
    assert BUNDLE_PATH.read_text(encoding="utf-8") == rebuilt
    result = subprocess.run(
        [sys.executable, str(GENERATOR_PATH), "--check"],
        cwd=REPO, capture_output=True, text=True,
    )
    assert result.returncode == 0, result.stderr
    assert json.loads(result.stdout)["stale"] is False


def test_taxonomy_counts_and_boundary_discipline(bundle):
    summary = bundle["taxonomySummary"]
    masks = bundle["masks"]
    assert len(masks) == 462
    assert summary["maskCount"] == 462
    assert summary["liftedNodeCount"] == 5544
    assert bundle["constants"]["liftedNodeCount"] == 5544
    assert summary["playableMaskCount"] == 308
    assert summary["boundaryMaskCount"] == 154
    assert summary["distinct"] == {
        "weightVectors": 386, "dwellDurations": 289, "transitDurations": 30}
    assert summary["dwellSingletonCount"] == 202
    assert summary["chiralMirror"]["achiralMasks"] == 10
    assert summary["chiralMirror"]["chiralMasks"] == 452
    assert summary["chiralMirror"]["chiralMirrorDwellCollisions"] == 0
    assert len(bundle["subnodeCatalog"]) == 330
    assert len(bundle["q1Table"]) == 16
    assert bundle["q1Table"] == [
        7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 12, 13, 14, 15]
    assert bundle["traversalCycle"] == [
        0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5]
    playable = 0
    boundary = 0
    for key, record in masks.items():
        assert key == str(record["stateId"])
        assert str(record["stateId"]) in masks
        if record["playable"]:
            playable += 1
            assert record["role"] in ("anchor", "satellite")
            assert record["office"] is not None
            assert record["officeStatus"] == "available"
            assert record["baseProjection"] is not None
            assert record["canonicalPhase0Stacks"] is not None
            assert record["canonicalPhase0DwellTemplate"] is not None
            assert record["canonicalPhase0TransitTemplate"] is not None
            assert len(
                record["canonicalPhase0DwellTemplate"]["steps"]) == 12
            assert sum(
                record["canonicalPhase0DwellTemplate"]["stepTicks"]) == 24
            assert len(
                record["canonicalPhase0TransitTemplate"]["steps"]) == 5
            assert sum(
                record["canonicalPhase0TransitTemplate"]["stepTicks"]) == 12
        else:
            boundary += 1
            assert record["role"] == "boundary"
            assert record["office"] is None
            assert record["officeStatus"] == "withheld"
            assert record["baseProjection"] is None
            assert record["canonicalPhase0Stacks"] is None
            assert record["canonicalPhase0DwellTemplate"] is None
            assert record["canonicalPhase0TransitTemplate"] is None
        assert sum(record["dwellDuration"]) == 24
        assert len(record["dwellDuration"]) == 12
        assert sum(record["transitDuration"]) == 12
        assert len(record["transitDuration"]) == 5
        assert sum(record["transitLegacyDuration"]) == 10
        assert record["dwellMeter"]["meter"] == "12/8"
        assert record["dwellK8Meter"]["meter"] == "4/4"
        assert record["dwellK16Meter"]["meter"] == "8/4"
        assert record["transitMeter"]["meter"] == "3/4"
        assert record["transitK6Meter"]["meter"] == "6/8"
        assert record["transitLegacyMeter"]["meter"] == "5/8"
        for field in (
            "s16DwellTransfer", "s16TransitTransfer", "s16TransitK6Transfer",
            "s16DwellK8Transfer", "s16DwellK16Transfer",
        ):
            table = record[field]
            assert len(table) == 16
            assert all(isinstance(v, int) and 0 <= v <= 15 for v in table)
        assert record["dwellClusterSize"] >= 1
        assert record["isDwellSingleton"] is (record["dwellClusterSize"] == 1)
        mirror = masks[str(record["i0MirrorMask"])]
        assert mirror["i0MirrorMask"] == record["stateId"]
    assert playable == 308
    assert boundary == 154


def test_benchmark_schedule_parity_with_temporal_core(bundle, engine):
    expected_keys = {
        "andalusian_bridge", "modal_triangle", "elastic_k_arc"}
    assert set(bundle["benchmarks"]) == expected_keys
    for key in sorted(expected_keys):
        entry = bundle["benchmarks"][key]
        recompiled = core.compile_temporal_schedule(
            engine, entry["label"], entry["specs"])
        assert recompiled == entry["schedule"]
        summary = entry["schedule"]["summary"]
        assert summary["closureFailures"] == 0
        assert summary["modalColorPassSteps"] == 0
        assert summary["outOfMaskSteps"] == 0
        assert summary["outOfMaskLeadSteps"] == 0
        assert summary["dyadUnisonLeaks"] == 0
        assert summary["unsafeStructuralLandings"] == 0
        assert summary["unsafeLandingSteps"] == 0
        assert summary["prefixScanMatch"] is True
        for bar in entry["schedule"]["bars"]:
            assert sum(bar["stepTicks"]) == bar["durationTicks"]
            assert bar["closureOk"] is True
        midi_bytes, _end_tick = leaf.synthesize_temporal_midi(
            entry["schedule"])
        assert len(midi_bytes) > 0
    classic = core.compile_temporal_schedule(
        engine, "l42-classic-triangle", CLASSIC_TRIANGLE)
    assert classic["summary"]["sequentialQStates"] == [
        0, 0, 11, 11, 0, 0, 11]
    assert classic["summary"]["prefixScanStates"] == [
        0, 0, 11, 11, 0, 0, 11]
    assert classic["summary"]["prefixScanMatch"] is True


def test_qa_l42_receipts_zero_float():
    receipts = sorted(REPO.glob("qa/l42_*.json"))
    assert (REPO / "qa/l42_t0_receipt.json").is_file()
    assert len(receipts) >= 1
    for receipt in receipts:
        payload = json.loads(receipt.read_text(encoding="utf-8"))
        assert find_floats(payload) == [], receipt.name
    landing = REPO / "qa/l42_landing_receipt.json"
    if landing.is_file():
        payload = json.loads(landing.read_text(encoding="utf-8"))
        assert payload["status"] == "COMPLETE"


def test_crt347_teleology_suite_green():
    suite_path = REPO / "tests/test_fivefold_capability_teleology.py"
    result = subprocess.run(
        [sys.executable, "-m", "pytest", "-p", "no:cacheprovider", "-q",
         str(suite_path)],
        cwd=REPO, capture_output=True, text=True,
    )
    output = f"{result.stdout}\n{result.stderr}"
    assert result.returncode == 0, output
    assert "16 passed" in output


def test_frozen_upstream_pins_byte_identical():
    frozen = {
        "seven-governors-harmonic-invariants-v0.1.0/canonical/"
        "compression-namespace-guard.json":
            "74aa4024d80b89feeecb09ad7d77d9b520542737a9e00ded70e50267324ef2a5",
        "src/fivefold/quintessence.py":
            "eefd7e1e060189261c8063652d2ed73a09b16d3ffdcb9f259502a107ef9ceaa0",
        "tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py":
            "6be94eee1573dcfeabf6980331118acb3682a4925c1349eed78e61a3f8d29f23",
        "tools/governed-loop/node-observatory/mvp9_temporal.py":
            "b5ffdfc6de6d5e626a9ba0dc0b2a3628c311f4258684f14004543e7b4f45b9da",
        "tools/governed-loop/node-observatory/rhythmic_taxonomy.py":
            "7c71539e86dc417d828dc386b9712bcba44284b806e2f132ba35e54573c3914b",
        "tools/governed-loop/node-observatory/temporal_observatory_core.py":
            "84ff075dc16fbcb12357fcb54bded19ab7cd3153b7dcacf7662b13e84722fb71",
        "tools/governed-loop/node-observatory/node_observatory_temporal.py":
            "d3cd0fcdfb21544d79d24832e7adbd9f08a9b12883c6e73a308ab70f85a4c208",
        "docs/specs/fivefold_constructs_engine_spec.md":
            "55eb1779a4025da995771fc4519e67cd9f5d67ebedb53648c4192eddfa4d8990",
        "docs/specs/degree-ladder-v0.1.0.md":
            "7c3c403c9236c21f9c21d23018e6069023318f0bb765315743020cffca2228e6",
        "orrery/src/audio.ts":
            "e863b845c8f2709a0fe0e6fe706dce603e795b760c6561d110d240ddb1dfca88",
    }
    for relative_path, expected in frozen.items():
        assert sha_file(relative_path) == expected
    assert sha_file("orrery/src/harmony.ts") == (
        "aae18721cc52f9e7a81cbded65ea8422cf8de140cdd68ae2639293ebcea4f868")
    guard = load_json(
        "seven-governors-harmonic-invariants-v0.1.0/canonical/"
        "compression-namespace-guard.json")
    assert guard["compressionGuard"]["namespace"] == "harmonic.C_H"
    assert guard["compressionGuard"]["status"] == "unresolved"
    assert guard["compressionGuard"]["value"] is None
