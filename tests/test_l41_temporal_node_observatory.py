#!/usr/bin/env python3
"""Focus pin suite for L41 in-tree temporal node observatory."""
import ast
import hashlib
import json
import os
import re
import sys
import tempfile
from pathlib import Path

import pytest

REPO = Path(os.environ.get(
    "L41_TEST_REPO", Path(__file__).resolve().parents[1]))
CORE_PATH = REPO / (
    "tools/governed-loop/node-observatory/temporal_observatory_core.py")
LEAF_PATH = REPO / (
    "tools/governed-loop/node-observatory/node_observatory_temporal.py")

sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8"))
sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8/task-b"))
sys.path.insert(0, str(REPO / "tools/governed-loop/node-observatory"))

import mvp9_temporal as temporal  # noqa: E402
import node_observatory_temporal as leaf  # noqa: E402
import temporal_observatory_core as core  # noqa: E402

_CACHE = {}
BENCHMARK_CACHE = None


def load(relative_path):
    return json.loads((REPO / relative_path).read_text(encoding="utf-8"))


def sha_file(relative_path):
    return hashlib.sha256((REPO / relative_path).read_bytes()).hexdigest()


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


def engine():
    if "engine" not in _CACHE:
        _CACHE["engine"] = core.default_engine()
    return _CACHE["engine"]


def rendered_benchmarks():
    global BENCHMARK_CACHE
    if BENCHMARK_CACHE is None:
        out_dir = Path(tempfile.mkdtemp(prefix="l41_test_sessions_"))
        BENCHMARK_CACHE = leaf.run_benchmarks(out_dir, engine=engine())
    return BENCHMARK_CACHE


def test_core_ast_zero_float_and_no_math_tokens():
    source = CORE_PATH.read_text(encoding="utf-8")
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
        "docs/specs/fivefold_constructs_engine_spec.md":
            "55eb1779a4025da995771fc4519e67cd9f5d67ebedb53648c4192eddfa4d8990",
        "docs/specs/degree-ladder-v0.1.0.md":
            "7c3c403c9236c21f9c21d23018e6069023318f0bb765315743020cffca2228e6",
    }
    for relative_path, expected in frozen.items():
        assert sha_file(relative_path) == expected
    guard = load(
        "seven-governors-harmonic-invariants-v0.1.0/canonical/"
        "compression-namespace-guard.json")
    assert guard["compressionGuard"]["namespace"] == "harmonic.C_H"
    assert guard["compressionGuard"]["status"] == "unresolved"
    assert guard["compressionGuard"]["value"] is None


def test_elastic_progression_parser_and_budgets():
    text = (
        "2741@0:1/2/4/0@12;"
        "2485@0:5/2/3@5;"
        "1717@0:1/2/4@8;"
        "2773@0:1/2/4@16;"
        "1453@0:1/2/3@6"
    )
    specs = core.parse_elastic_progression(text)
    assert [spec["k"] for spec in specs] == [12, 5, 8, 16, 6]
    assert [spec["role"] for spec in specs] == [
        "dwell", "transit", "dwell", "dwell", "transit"]
    assert specs[0]["rotation"] == 0
    assert "rotation" not in specs[1]
    expected_budgets = {5: 12, 6: 12, 8: 16, 12: 24, 16: 32}
    for k, budget in expected_budgets.items():
        assert temporal.bar_budget_ticks(k) == budget
    assert temporal.bar_budget_ticks(5, "legacy") == 10
    with pytest.raises(ValueError):
        core.parse_elastic_progression("2741@0:1/2/4@7")
    with pytest.raises(ValueError):
        core.parse_elastic_progression("2741@0:1/2/4", default_k=9)


def test_deterministic_integer_meter_mapping():
    cases = [
        ((10, 5, "5-35"), (5, 8, 3), 2, 5, "5/8"),
        ((12, 5, "5-35"), (3, 4, 2), 4, 3, "3/4"),
        ((12, 6, "5-35"), (6, 8, 3), 6, 2, "6/8"),
        ((16, 8, "5-35"), (4, 4, 2), 4, 4, "4/4"),
        ((24, 12, "5-35"), (12, 8, 3), 6, 4, "12/8"),
        ((24, 12, "5-27"), (12, 8, 3), 12, 2, "12/8"),
        ((32, 16, "5-35"), (8, 4, 2), 8, 4, "8/4"),
    ]
    for (budget, k, focal), meter, accent, groups, label in cases:
        derived = core.derive_bar_meter(budget, k, focal)
        assert (
            derived["numerator"],
            derived["denominator"],
            derived["denomPow2"],
        ) == meter
        assert derived["meter"] == label
        assert derived["accentSubdivisionTicks"] == accent
        assert derived["accentGroupCount"] == groups
        assert derived["smf58Bytes"] == [meter[0], meter[2], 24, 8]
        assert derived["barBudgetTicks"] == (
            meter[0] * (16 // (1 << meter[2])))
    with pytest.raises(ValueError):
        core.derive_bar_meter(13, 5, "5-35")
    with pytest.raises(ValueError):
        core.derive_bar_meter(12, 7, "5-35")


def test_elastic_k_schedule_closure_meter_and_vocabulary():
    schedule = core.compile_temporal_schedule(
        engine(), "l41-elastic-closure", leaf.BENCHMARK_ELASTIC_K_ARC)
    summary = schedule["summary"]
    assert summary["closureFailures"] == 0
    assert summary["modalColorPassSteps"] == 0
    assert summary["outOfMaskSteps"] == 0
    assert summary["outOfMaskLeadSteps"] == 0
    assert summary["dyadUnisonLeaks"] == 0
    assert summary["unsafeStructuralLandings"] == 0
    assert summary["prefixScanMatch"] is True
    assert summary["prefixScanStates"] == summary["sequentialQStates"]
    assert {bar["k"] for bar in schedule["bars"]} == set(core.ELASTIC_K)
    assert {bar["meter"]["meter"] for bar in schedule["bars"]} == {
        "12/8", "3/4", "4/4", "6/8", "8/4"}
    for bar in schedule["bars"]:
        assert sum(bar["stepTicks"]) == bar["durationTicks"]
        assert bar["durationTicksDen"] == bar["durationTicks"]
        assert bar["emittedPcWeightedPair"][1] == bar["durationTicks"]
        assert bar["primaryPcWeightedPair"][1] == bar["durationTicks"]
        assert bar["bassPc"] == bar["rootPc"]
        if bar["k"] == 8:
            assert bar["role"] == "dwell"
        if bar["k"] == 5:
            assert bar["role"] == "transit"
    durations = {
        step["midiDurationTicks"] for step in schedule["microSteps"]}
    assert len(durations) > 1
    assert any(value != temporal.ms_to_midi_ticks(300) for value in durations)
    for step in schedule["microSteps"]:
        assert step["midiOnsetTick"] == temporal.ms_to_midi_ticks(
            step["startMs"])
        assert step["midiDurationTicks"] == temporal.ms_to_midi_ticks(
            step["durationMs"])
        assert step["midiOffTick"] == (
            step["midiOnsetTick"] + step["midiDurationTicks"])
        assert step["durationTicks"] >= 1
    assert find_floats(schedule) == []
    sheet = core.session_sheet_text(schedule)
    serialized = core.schedule_json_text(schedule)
    for text in (sheet, serialized):
        core.validate_machine_record_vocabulary(text)
        assert core.TEMPLATE_RE.findall(text) == []
        assert core.ROMAN_NUMERAL_RE.findall(text) == []
        assert core.TONAL_QUALITY_RE.findall(text) == []
    assert "Elastic K bar table" in sheet


def test_legacy_meter_and_classic_triangle_prefix_scan():
    legacy_specs = [
        {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4, "k": 5,
         "role": "transit"},
        {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4, "k": 5,
         "role": "transit"},
    ]
    legacy = core.compile_temporal_schedule(
        engine(), "l41-legacy-meter", legacy_specs, bar_mode="legacy")
    assert all(bar["meter"]["meter"] == "5/8" for bar in legacy["bars"])
    assert all(bar["durationTicks"] == 10 for bar in legacy["bars"])
    assert legacy["summary"]["closureFailures"] == 0

    classic = [
        {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4,
         "k": 12, "role": "dwell"},
        {"node": "2485@0", "degree": 5, "stride": 2, "depth": 3,
         "k": 5, "role": "transit"},
        {"node": "1717@0", "degree": 1, "stride": 2, "depth": 4,
         "k": 12, "role": "dwell"},
        {"node": "2485@0", "degree": 3, "stride": 2, "depth": 3,
         "k": 5, "role": "transit"},
        {"node": "2773@0", "degree": 1, "stride": 2, "depth": 4,
         "k": 12, "role": "dwell"},
        {"node": "2485@0", "degree": 5, "stride": 2, "depth": 3,
         "k": 5, "role": "transit"},
        {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4,
         "k": 12, "role": "dwell"},
    ]
    schedule = core.compile_temporal_schedule(
        engine(), "l41-classic-triangle", classic)
    assert schedule["summary"]["sequentialQStates"] == [
        0, 0, 11, 11, 0, 0, 11]
    assert schedule["summary"]["prefixScanMatch"] is True


def test_e2e_benchmark_two_pass_midi_seam_and_law3_gates():
    receipt = rendered_benchmarks()
    assert receipt["allPass"] is True
    assert receipt["benchmarkCount"] == 3
    assert find_floats(receipt) == []
    for row in receipt["benchmarks"]:
        assert row["barCount"] >= 12
        assert row["closureFailures"] == 0
        assert row["modalColorPassSteps"] == 0
        assert row["outOfMaskSteps"] == 0
        assert row["outOfMaskLeadSteps"] == 0
        assert row["dyadUnisonLeaks"] == 0
        assert row["unsafeStructuralLandings"] == 0
        assert row["prefixScanMatch"] is True
        assert row["reRenderMatch"] is True
        assert row["midiSha256Match"] is True
        assert row["midiSha256"] == row["midiSha256Second"]
        assert row["stemsClean"] is True
        assert row["pass"] is True
        audit = row["midiAudit"]
        assert audit["outOfMaskPadNotes"] == 0
        assert audit["outOfMaskLeadNotes"] == 0
        assert audit["padVoicedMatch"] is True
        assert audit["padBassRootMatch"] is True
        assert audit["padDurationMatch"] is True
        assert audit["leadOnsetMatch"] is True
        assert audit["leadDurationMatch"] is True
        assert audit["leadOnsetMatches"] == audit["expectedLeadNoteOns"]
        assert audit["leadDurationMatches"] == audit["expectedLeadNoteOns"]
        assert audit["leadPrimaryMatch"] is True
        assert audit["dyadPresenceMatch"] is True
        assert audit["dyadUnisonLeaks"] == 0
        assert audit["unsafeStructuralLandings"] == 0
        assert audit["meterMetaMatch"] is True
        assert audit["meterEvents"] == audit["expectedMeterEvents"]
        seam = row["seam"]
        assert seam["medianDepthMilliDb"] < 6000
        assert seam["maxDepthMilliDb"] < 12000
        assert seam["terminalMaxAbsLast32"] < 10
        assert seam["pcmClippedSamples"] == 0
        assert seam["pass"] is True
        for variant in ("mix", "pad", "lead", "lead_primary"):
            artifact = row["artifacts"][variant]
            assert artifact["wavSha256Match"] is True
            assert artifact["wavSha256"] == artifact["wavSha256Second"]
            assert artifact["clippedSamples"] == 0
            assert artifact["nonFiniteSamples"] == 0
        law3 = row["law3"]
        assert law3["offices"] >= 3
        assert law3["allOfficesAtLeastTwoBars"] is True
        assert law3["allOfficesDistinctPitchContent"] is True
        assert law3["b4aMicroR"] >= 900000
        assert law3["b4bMarginMicroR"] > 0
        assert law3["b4aPass"] is True
        assert law3["b4bPass"] is True
        paths = row["paths"]
        for key in ("schedule", "sessionSheet", "midi", "mixWav",
                    "padStem", "leadStem", "primaryStem"):
            assert Path(paths[key]).is_file()
        assert hashlib.sha256(
            Path(paths["mixWav"]).read_bytes()).hexdigest() == (
                row["artifacts"]["mix"]["wavSha256"])
        sheet_text = Path(paths["sessionSheet"]).read_text(encoding="utf-8")
        core.validate_machine_record_vocabulary(sheet_text)


def test_l41_receipts_and_prose_closure():
    t0 = load("qa/l41_t0_receipt.json")
    assert t0["status"] == "COMPLETE"
    assert t0["base"]["baseCommit"] == (
        "f9f5a08d84a58743cd8cda30380674836052b92b")
    assert t0["base"]["baseLabel"] == "L40"
    assert t0["base"]["ledgerSha256"] == (
        "ef53d2bcb2584a6c6bc9e7a3a7247b9797ebafe0c7111e629fd109303cf4444e")
    assert t0["base"]["manifestFileCount"] == 2116
    assert t0["base"]["manifestTotalBytes"] == 306280199
    assert t0["base"]["checksumsSha256"] == (
        "5bbf6b9766a23aa9da1e21fb4dcfb53a1b87c9d46d07d6b608795c862eaf52a5")
    assert t0["guards"]["globalCHNull"] is True
    assert t0["guards"]["llmCalls"] == 0
    assert find_floats(t0) == []
    fence = load("qa/l41_fence_audit.json")
    assert fence["pass"] is True
    assert fence["pinsPass"] is True
    assert fence["guards"]["globalCHNull"] is True
    assert fence["guards"]["llmCalls"] == 0
    assert find_floats(fence) == []
    landing = load("qa/l41_landing_receipt.json")
    assert landing["status"] == "COMPLETE"
    assert landing["ledger"]["prefixIdentity"] is True
    assert landing["closure"]["release"]["verdict"] == "PASS"
    assert landing["closure"]["release"]["checksPassed"] == 418
    assert landing["closure"]["release"]["checksFailed"] == 0
    assert landing["closure"]["prose"]["verdict"] == "PASS"
    assert landing["closure"]["prose"]["violations"] == 0
    assert landing["guardFlags"]["globalCHNull"] is True
    assert landing["llmCalls"] == 0
    assert find_floats(landing) == []
    report = load("qa/validation-prose-consistency.json")
    assert report["verdict"] == "PASS"
    assert report["violations"] == []
    assert report["statistics"]["violations"] == 0
