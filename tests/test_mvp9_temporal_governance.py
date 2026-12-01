#!/usr/bin/env python3
"""Regression tests for MVP-9 temporal governance (closed-compute integer time).

Pins the re-authored section 5.1 law: phase-rooted degree addressing
(``c_1 = phase``), the action-aware four-tier weights ``{4, 3, 2, 1}``, exact
integer bar closure, full-lattice phase invariance across all 462 masks x 12
phases, zero floats, the frozen guards, and the two-pass determinism receipt.
"""
import ast
import hashlib
import json
import os
import sys
from pathlib import Path

REPO = Path(os.environ.get("MVP9_TEST_REPO", Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8"))
sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8/task-b"))
sys.path.insert(0, str(REPO / "tools/governed-loop/node-observatory"))

import mvp9_temporal as temporal  # noqa: E402
from mvp8_pentatonic_q_engine import PentatonicEngine  # noqa: E402

ENGINE = None
MASKS = None


def engine():
    global ENGINE, MASKS
    if ENGINE is None:
        ENGINE = PentatonicEngine()
        MASKS = sorted({row["mask"] for row in ENGINE.nodes.values()})
    return ENGINE


def phase_stream(mask, phase, k=12):
    """The governed step stream for one lifted node (no boundary bar gate)."""
    eng = engine()
    node = f"{mask}@{phase}"
    row = eng.nodes[node]
    container = temporal.container_from_pcs(row["pitchClasses"], row["phase"])
    focal = eng.resolve_focal(node, q_in=0, role="dwell")
    q_state = 0
    steps = []
    for sub in range(k):
        z_step = 0 if sub == 0 else 1
        position = "initiation" if sub == 0 else "orbit"
        record = eng.project(q_state, z_step, node, focal, position)
        record["sub"] = sub
        steps.append(record)
        q_state = record["nextQ"]
    return container, steps


def vector_for(mask, phase):
    container, steps = phase_stream(mask, phase)
    labels = []
    weights = []
    for step in steps:
        label, weight = temporal.classify_step(step, container)
        labels.append(label)
        weights.append(weight)
    return labels, weights, steps


def sha_file(relative_path):
    return hashlib.sha256((REPO / relative_path).read_bytes()).hexdigest()


def load(relative_path):
    return json.loads((REPO / relative_path).read_text(encoding="utf-8"))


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


def test_engine_has_no_floats():
    source = (REPO / "tools/governed-loop/node-observatory/mvp9_temporal.py"
              ).read_text(encoding="utf-8")
    tree = ast.parse(source)
    float_constants = [node.value for node in ast.walk(tree)
                       if isinstance(node, ast.Constant)
                       and isinstance(node.value, float)]
    assert float_constants == []
    assert not any(isinstance(node, ast.Div) for node in ast.walk(tree))
    assert not any(isinstance(node, ast.Pow) for node in ast.walk(tree))
    for token in ("import math", "from math", "float(", "1e", ".0"):
        assert token not in source


def test_phase_rooted_container_and_degree():
    eng = engine()
    row = eng.nodes["2741@0"]
    container = temporal.container_from_pcs(row["pitchClasses"], row["phase"])
    assert container[0] == 0
    assert container == (0, 2, 4, 5, 7, 9, 11)
    assert temporal.phase_rooted_degree(container, 0) == 1
    assert temporal.phase_rooted_degree(container, 5) == 4
    assert temporal.phase_rooted_degree(container, 11) == 7
    shifted = temporal.container_from_pcs(eng.nodes["2741@5"]["pitchClasses"], 5)
    assert shifted[0] == 5
    assert list(shifted) == [(pc + 5) % 12 for pc in container]
    assert temporal.phase_rooted_degree(shifted, 10) == 4


def test_weights_match_endorsed_d2a_vector():
    labels, weights, _steps = vector_for(2741, 0)
    assert weights == [4, 3, 2, 2, 2, 1, 1, 4, 2, 2, 1, 1]
    assert labels == [
        "focal_anchor", "structural_pillar", "interior_step", "interior_step",
        "interior_step", "leading_passing_tension", "leading_passing_tension",
        "focal_anchor", "interior_step", "interior_step",
        "leading_passing_tension", "leading_passing_tension",
    ]
    durations = temporal.normalize_bar_durations(weights, 24)
    assert durations == [4, 3, 2, 2, 2, 1, 1, 4, 2, 1, 1, 1]
    assert sum(durations) == 24


def test_classification_uses_snapped_action_or_degree_seven():
    container = (0, 2, 4, 5, 7, 9, 11)
    snapped = {"emittedPc": 2, "governanceAction": "snapped_to_focal"}
    assert temporal.classify_step(snapped, container) == (
        "leading_passing_tension", 1)
    leading = {"emittedPc": 11, "governanceAction": "direct_focal"}
    assert temporal.classify_step(leading, container) == (
        "leading_passing_tension", 1)
    root = {"emittedPc": 0, "governanceAction": "direct_focal"}
    assert temporal.classify_step(root, container) == ("focal_anchor", 4)
    fifth = {"emittedPc": 7, "governanceAction": "direct_focal"}
    assert temporal.classify_step(fifth, container) == (
        "structural_pillar", 3)
    interior = {"emittedPc": 9, "governanceAction": "direct_focal"}
    assert temporal.classify_step(interior, container) == ("interior_step", 2)


def test_bar_budget_modes():
    assert temporal.bar_budget_ticks(12) == 24
    assert temporal.bar_budget_ticks(12, "z12") == 24
    assert temporal.bar_budget_ticks(5, "z12") == 12
    assert temporal.bar_budget_ticks(5, "legacy") == 10
    assert temporal.bar_budget_ticks(6) == 12
    assert temporal.bar_budget_ticks(16) == 32


def test_normalization_is_min_one_floor_with_focal_priority():
    cases = (
        ([1, 1, 1, 1], 4),
        ([1, 1, 1, 1], 9),
        ([4, 4, 4, 4], 12),
        ([4, 3, 2, 1], 24),
        ([2] * 12, 24),
        ([1] * 5, 12),
        ([3, 1, 2, 1, 4, 2], 7),
        ([4] * 16, 20),
    )
    for weights, budget in cases:
        durations = temporal.normalize_bar_durations(weights, budget)
        assert len(durations) == len(weights)
        assert all(value >= 1 for value in durations)
        assert sum(durations) == budget
        assert durations == temporal.normalize_bar_durations(weights, budget)
    # Remainder goes to the highest weight first, ties to the earliest index.
    assert temporal.normalize_bar_durations([1, 1, 1, 1], 5) == [2, 1, 1, 1]
    assert temporal.normalize_bar_durations([4, 1, 1, 1], 5) == [2, 1, 1, 1]
    try:
        temporal.normalize_bar_durations([2, 2, 2], 2)
    except ValueError:
        pass
    else:  # pragma: no cover
        raise AssertionError("budget below step count must fail closed")


def test_full_lattice_closure_and_phase_invariance_462x12():
    eng = engine()
    closure_failures = 0
    invariance_failures = 0
    evaluated_nodes = 0
    for mask in MASKS:
        reference = None
        for phase in range(12):
            labels, weights, steps = vector_for(mask, phase)
            durations_dwell = temporal.normalize_bar_durations(weights, 24)
            durations_transit = temporal.normalize_bar_durations(
                weights[:5], 12)
            if sum(durations_dwell) != 24 or sum(durations_transit) != 12:
                closure_failures += 1
            signature = (tuple(labels), tuple(weights),
                         tuple(durations_dwell), tuple(durations_transit))
            if reference is None:
                reference = signature
            elif signature != reference:
                invariance_failures += 1
            for step in steps:
                assert step["governanceAction"] != "modal_color_pass"
            evaluated_nodes += 1
    assert evaluated_nodes == 5544
    assert closure_failures == 0
    assert invariance_failures == 0


def test_govern_trace_derivation_is_pure_and_closed():
    eng = engine()
    specs = [{"node": "2741@0", "k": 12, "role": "dwell"}] * 2
    trace = eng.build_trace("mvp9-test", specs, "MVP-9 purity test")
    before = json.dumps(trace, sort_keys=True)
    governed = temporal.govern_trace_temporal(trace)
    after = json.dumps(trace, sort_keys=True)
    assert before == after
    assert governed["tickMs"] == 150
    assert governed["totalDurationMs"] == 7200
    assert governed["summary"]["closureFailures"] == 0
    assert all(step["governanceAction"] != "modal_color_pass"
               for step in governed["microSteps"])
    for bar in governed["bars"]:
        assert sum(bar["stepTicks"]) == bar["durationTicks"]
        assert bar["stepTicks"] == governed["bars"][0]["stepTicks"]
    first_bar = governed["bars"][0]
    assert first_bar["stepTicks"] == [4, 3, 2, 2, 2, 1, 1, 4, 2, 1, 1, 1]
    starts = [bar["startTick"] for bar in governed["bars"]]
    assert starts == [0, 24]
    second = temporal.govern_trace_temporal(trace)
    assert json.dumps(governed, sort_keys=True) == json.dumps(second, sort_keys=True)


def test_receipts_m1_m2_m3_m4():
    t0 = load("qa/mvp9_t0_receipt.json")
    assert t0["status"] == "COMPLETE"
    assert t0["base"]["head"] == "d75220a19c228dab8f5c6e3f815d22ca24c544f9"
    assert t0["base"]["headMatch"] is True
    assert t0["release"]["verdict"] == "PASS"
    assert t0["release"]["checksFailed"] == 0
    assert t0["predeclaredChecks"] == ["M1", "M2", "M3", "M4"]
    assert t0["guards"]["globalCHNull"] is True
    assert find_floats(t0) == []
    predecl = load("tools/governed-loop/node-observatory/mvp9_predeclared_bets.json")
    assert predecl["status"] == "locked-before-evaluation"
    task_a = load("qa/mvp9_task_a_receipt.json")
    assert task_a["status"] == "COMPLETE"
    assert task_a["section51ChecksPass"] is True
    assert find_floats(task_a) == []
    task_b = load("qa/mvp9_task_b_receipt.json")
    assert task_b["status"] == "COMPLETE"
    assert task_b["M1"]["closurePass"] is True
    assert task_b["M1"]["floatScanClean"] is True
    assert task_b["M2"]["pass"] is True
    assert task_b["M2"]["evaluatedNodes"] == 5544
    assert task_b["M2"]["invarianceFailures"] == 0
    assert task_b["M2"]["closureFailures"] == 0
    assert task_b["M3"]["pass"] is True
    assert task_b["M4"]["pass"] is True
    assert task_b["M4"]["twoPassByteIdentical"] is True
    for fixture in task_b["fixtures"]:
        assert fixture["wavSha256"] == fixture["wavSha256Second"]
        assert fixture["midiSha256"] == fixture["midiSha256Second"]
        assert fixture["traceSha256"] == fixture["traceSha256Second"]
        assert fixture["closureOk"] is True
        assert fixture["modalColorPassSteps"] == 0
    assert find_floats(task_b) == []
    ear = load("qa/mvp9_ear_manifest.json")
    scorecard = load("qa/mvp9_ear_scorecard.json")
    for document in (ear, scorecard):
        assert document["status"] == "SIGNED"
        assert document["signed"] is True
        assert document["signedBy"] == "Erick"
        assert document["signedAt"] == "2026-12-01"
        assert document["overallVerdict"] == "adopt"
        for arm in ("A", "B", "C"):
            assert document["arms"][arm]["verdict"] == "adopt"
            assert document["arms"][arm]["verbatim"]


def test_frozen_pins_and_fences():
    expected = {
        "seven-governors-harmonic-invariants-v0.1.0/canonical/compression-namespace-guard.json":
            "74aa4024d80b89feeecb09ad7d77d9b520542737a9e00ded70e50267324ef2a5",
        "tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py":
            "6be94eee1573dcfeabf6980331118acb3682a4925c1349eed78e61a3f8d29f23",
        "src/fivefold/quintessence.py":
            "eefd7e1e060189261c8063652d2ed73a09b16d3ffdcb9f259502a107ef9ceaa0",
        "docs/specs/fivefold_constructs_engine_spec.md":
            "55eb1779a4025da995771fc4519e67cd9f5d67ebedb53648c4192eddfa4d8990",
        "docs/specs/degree-ladder-v0.1.0.md":
            "7c3c403c9236c21f9c21d23018e6069023318f0bb765315743020cffca2228e6",
    }
    for relative_path, sha in expected.items():
        assert sha_file(relative_path) == sha
    guard = load(
        "seven-governors-harmonic-invariants-v0.1.0/canonical/compression-namespace-guard.json")
    assert guard["compressionGuard"]["namespace"] == "harmonic.C_H"
    assert guard["compressionGuard"]["status"] == "unresolved"
    assert guard["compressionGuard"]["value"] is None


def test_prose_sanction_and_zero_violations():
    source = (REPO / "scripts/validate-validation-prose-consistency.mjs"
              ).read_text(encoding="utf-8")
    assert "ADJ-PLANNING-SEAT-20261201-PROSE-L36" in source
    for sha in ("a4505b9728d5e52c2c23ed8422d5230aafa42fa449ad7f5a7a3e37573e0b3f6d",
                "21b0c60e9c489fe744b32140fc17fa0150a487ac9b93437b11fef4a147db1041"):
        assert sha in source
    report = load("qa/validation-prose-consistency.json")
    assert report["verdict"] == "PASS"
    assert report["violations"] == []
    assert report["statistics"]["violations"] == 0
