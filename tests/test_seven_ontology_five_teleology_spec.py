#!/usr/bin/env python3
"""Pin suite for the 7-Ontology & 5-Teleology architecture draft spec.

Pins the document guard block, the classical 7-to-12 governor expansion, the
four-plus-quintessence substrate, the 5,544-node lifted lattice and L37
pitch-class conservation identities, the L36/L38 four-tier duration law and
``2741@0`` worked example, the AST zero-float/zero-division boundary, and
random-access bar closure.
"""
import ast
import hashlib
import json
import os
import re
import sys
from pathlib import Path

import yaml

REPO = Path(os.environ.get("SEVEN_GOVERNORS_SPEC_REPO",
                           Path(__file__).resolve().parents[1]))
SPEC_PATH = REPO / "docs/specs/seven-ontology-five-teleology-architecture-v0.1.0.md"
BLUEPRINT_PATH = REPO / "docs/ARCHITECTURAL_BLUEPRINT.md"
LOOKUP_PATH = REPO / "tools/governed-loop/mvp8/task-a/mvp8_pentatonic_lookup_v1.json"
GUARD_PATH = (REPO / "seven-governors-harmonic-invariants-v0.1.0/canonical/"
                     "compression-namespace-guard.json")

sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8"))
sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8/task-b"))
sys.path.insert(0, str(REPO / "tools/governed-loop/node-observatory"))

import mvp8_common as common  # noqa: E402
import mvp9_temporal as temporal  # noqa: E402
from mvp8_pentatonic_q_engine import PentatonicEngine  # noqa: E402

ENGINE = None
LOOKUP = None
PLANNER = None


def engine():
    global ENGINE
    if ENGINE is None:
        ENGINE = PentatonicEngine()
    return ENGINE


def lookup():
    global LOOKUP
    if LOOKUP is None:
        LOOKUP = json.loads(LOOKUP_PATH.read_text(encoding="utf-8"))
    return LOOKUP


def planner():
    global PLANNER
    if PLANNER is None:
        PLANNER = common.build_planner()
    return PLANNER


def load_quintessence():
    return common.load_module("spec_pin_quintessence",
                              REPO / "src/fivefold/quintessence.py")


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


def ast_purity(relative_path):
    source = (REPO / relative_path).read_text(encoding="utf-8")
    tree = ast.parse(source)
    float_constants = [
        node.value for node in ast.walk(tree)
        if isinstance(node, ast.Constant) and isinstance(node.value, float)
    ]
    div_functions = []
    pow_functions = []
    for function in [n for n in ast.walk(tree)
                     if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]:
        for node in ast.walk(function):
            if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Div):
                div_functions.append(function.name)
            if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Pow):
                pow_functions.append(function.name)
    total_div = sum(1 for node in ast.walk(tree)
                    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Div))
    total_pow = sum(1 for node in ast.walk(tree)
                    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Pow))
    return float_constants, total_div, div_functions, total_pow, pow_functions


def phase_vector(mask, phase, k=12):
    eng = engine()
    node = f"{mask}@{phase}"
    row = eng.nodes[node]
    container = temporal.container_from_pcs(row["pitchClasses"], row["phase"])
    focal = eng.resolve_focal(node, q_in=0, role="dwell")
    q_state = 0
    labels = []
    weights = []
    actions = []
    for sub in range(k):
        z_step = 0 if sub == 0 else 1
        position = "initiation" if sub == 0 else "orbit"
        record = eng.project(q_state, z_step, node, focal, position)
        label, weight = temporal.classify_step(record, container)
        labels.append(label)
        weights.append(weight)
        actions.append(record["governanceAction"])
        q_state = record["nextQ"]
    return container, labels, weights, actions


def test_spec_guard_block_and_frozen_guard():
    text = SPEC_PATH.read_text(encoding="utf-8")
    blocks = re.findall(r"```json\s*(\{.*?\})\s*```", text, flags=re.S)
    assert len(blocks) == 1
    guard = json.loads(blocks[0])
    assert find_floats(guard) == []
    assert guard["specId"] == "SEVEN-ONTOLOGY-FIVE-TELEOLOGY-V0.1.0"
    assert guard["causationClaim"] is False
    assert guard["physicalQuantityClaim"] is False
    assert guard["tierClassifier"] is False
    assert guard["globalCHNull"] is True
    assert guard["gov517_correspondence_claimed"] is False
    assert guard["qEngineAdmitted"] is False
    assert guard["temporalEngineAdmitted"] is False
    assert guard["specStatus"] == "draft_proposed"
    assert guard["llmCalls"] == 0
    assert guard["bipartiteEvidenceStatus"] == "planning_evidence"

    repo_guard = json.loads(GUARD_PATH.read_text(encoding="utf-8"))
    compression = repo_guard["compressionGuard"]
    assert compression["namespace"] == "harmonic.C_H"
    assert compression["status"] == "unresolved"
    assert compression["value"] is None

    blueprint = BLUEPRINT_PATH.read_text(encoding="utf-8")
    assert "docs/specs/seven-ontology-five-teleology-architecture-v0.1.0.md" in blueprint


def test_seven_governors_expand_to_twelve_zodiac_domiciles():
    document = yaml.safe_load((REPO / "schemas/governors.yaml").read_text(encoding="utf-8"))
    governors = document["governors"]
    assert len(governors) == 7
    monopolar = [g for g in governors.values() if g["type"] == "monopolar_luminary"]
    bipolar = [g for g in governors.values() if g["type"] == "bipolar_engine_governor"]
    assert len(monopolar) == 2
    assert len(bipolar) == 5
    monodomiciles = sum(len(g["zodiacal_systems"]) for g in monopolar)
    bidomiciles = sum(len(g["zodiacal_systems"]) for g in bipolar)
    assert monodomiciles == (2 * 1) == 2
    assert bidomiciles == (5 * 2) == 10
    zodiac = [name for g in governors.values() for name in g["zodiacal_systems"]]
    assert len(zodiac) == 12
    assert len(set(zodiac)) == 12


def test_quintessence_is_four_elements_plus_dynamic_operator():
    quintessence = load_quintessence()
    assert set(quintessence.ELEMENTS) == {"Fire", "Air", "Water", "Earth"}
    assert sorted(quintessence.AXES.values()) == [0, 1, 2, 3]
    assert len(quintessence.ELEMENTS) == 4
    assert len(quintessence.GENERATIVE_WINDOW) == 5
    assert quintessence.GENERATIVE_WINDOW == quintessence.TRAVERSAL_CYCLE[:5]
    assert len(quintessence.TRAVERSAL_CYCLE) == 12
    assert len(quintessence.STILL_SET) == 4
    assert len(quintessence.q_table()) == 12 * 16
    for state in range(16):
        assert quintessence.q_power(12, state) == state


def test_lifted_lattice_counts_and_l37_conservation_identities():
    nodes = lookup()["nodes"]
    assert len(nodes) == 5544
    masks = sorted({row["mask"] for row in nodes.values()})
    assert len(masks) == 462

    planner_roles = planner().role
    boundary = sum(1 for row in nodes.values()
                   if planner_roles.get(row["mask"]) == "boundary")
    governed = len(nodes) - boundary
    assert boundary == 1848
    assert governed == 3696

    phase_zero_sum = 0
    phase_eleven_sum = 0
    for mask in masks:
        phase_zero_sum += sum(nodes[f"{mask}@0"]["pitchClasses"])
        phase_eleven_sum += sum(nodes[f"{mask}@11"]["pitchClasses"])
        base = nodes[f"{mask}@0"]["pitchClasses"]
        inverted = 0
        for pc in base:
            inverted |= 1 << ((-pc) % 12)
        cycle_sum = 0
        for phase in range(12):
            pcs = nodes[f"{mask}@{phase}"]["pitchClasses"]
            assert len(pcs) == 7
            assert phase in pcs
            assert nodes[f"{mask}@{phase}"]["phase"] == phase
            container = temporal.container_from_pcs(pcs, phase)
            assert container[0] == phase
            cycle_sum += sum(pcs)
            mirror_sum = sum(nodes[f"{inverted}@{11 - phase}"]["pitchClasses"])
            assert sum(pcs) + mirror_sum == 77
        assert cycle_sum == 462
    assert phase_zero_sum == 462 * 36
    assert phase_eleven_sum == 462 * 41
    assert 36 + 41 == 77


def test_d2a_weights_worked_example_and_bar_budgets():
    assert temporal.TICK_MS == 150
    assert temporal.TIER_WEIGHTS == {
        temporal.TIER_FOCAL_ANCHOR: 4,
        temporal.TIER_STRUCTURAL_PILLAR: 3,
        temporal.TIER_INTERIOR_STEP: 2,
        temporal.TIER_LEADING_PASSING: 1,
    }
    assert temporal.ms_to_midi_ticks(150) == 120
    assert temporal.ms_to_midi_ticks(300) == 240
    assert temporal.ms_to_midi_ticks(450) == 360
    assert temporal.ms_to_midi_ticks(600) == 480
    assert temporal.ms_to_midi_ticks(3600) == 2880

    assert temporal.bar_budget_ticks(12, "z12") == 24
    assert temporal.bar_budget_ticks(12, "legacy") == 24
    assert temporal.bar_budget_ticks(5, "z12") == 12
    assert temporal.bar_budget_ticks(5, "canonical") == 12
    assert temporal.bar_budget_ticks(5, "legacy") == 10
    assert temporal.bar_budget_ticks(6, "z12") == 12
    assert temporal.bar_budget_ticks(16, "z12") == 32

    container, labels, weights, actions = phase_vector(2741, 0)
    assert container == (0, 2, 4, 5, 7, 9, 11)
    assert weights == [4, 3, 2, 2, 2, 1, 1, 4, 2, 2, 1, 1]
    assert labels == [
        "focal_anchor", "structural_pillar", "interior_step", "interior_step",
        "interior_step", "leading_passing_tension", "leading_passing_tension",
        "focal_anchor", "interior_step", "interior_step",
        "leading_passing_tension", "leading_passing_tension",
    ]
    assert all(action != "modal_color_pass" for action in actions)
    durations = temporal.normalize_bar_durations(weights, 24)
    assert durations == [4, 3, 2, 2, 2, 1, 1, 4, 2, 1, 1, 1]
    assert sum(durations) == 24


def test_ast_zero_float_and_division_boundary():
    for relative_path in (
        "src/fivefold/quintessence.py",
        "tools/governed-loop/node-observatory/degree_ladder.py",
        "tools/governed-loop/node-observatory/mvp9_temporal.py",
    ):
        floats, div_count, div_functions, pow_count, _pow_functions = ast_purity(relative_path)
        assert floats == [], relative_path
        assert div_count == 0, relative_path
        assert div_functions == [], relative_path
        assert pow_count == 0, relative_path

    floats, div_count, div_functions, pow_count, pow_functions = ast_purity(
        "tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py")
    assert floats == []
    assert pow_count == 0
    assert pow_functions == []
    assert div_count == 2
    assert set(div_functions) == {"summarize"}

    assert sha_file("tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py") == (
        "6be94eee1573dcfeabf6980331118acb3682a4925c1349eed78e61a3f8d29f23")
    assert sha_file("src/fivefold/quintessence.py") == (
        "eefd7e1e060189261c8063652d2ed73a09b16d3ffdcb9f259502a107ef9ceaa0")
    assert sha_file("tools/governed-loop/node-observatory/mvp9_temporal.py") == (
        "b5ffdfc6de6d5e626a9ba0dc0b2a3628c311f4258684f14004543e7b4f45b9da")


def test_phase_invariant_fingerprints_and_random_access_bar_closure():
    expected_2741 = [4, 3, 2, 2, 2, 1, 1, 4, 2, 1, 1, 1]
    for mask in (2741, 2773, 1717):
        reference = None
        for phase in range(12):
            _container, _labels, weights, _actions = phase_vector(mask, phase)
            durations = tuple(temporal.normalize_bar_durations(weights, 24))
            signature = (tuple(weights), durations)
            if reference is None:
                reference = signature
            else:
                assert signature == reference
        if mask == 2741:
            assert list(reference[1]) == expected_2741

    eng = engine()
    specs = [
        {"node": "2741@0", "k": 12, "role": "dwell"},
        {"node": "1717@0", "k": 12, "role": "dwell"},
        {"node": "2773@0", "k": 12, "role": "dwell"},
    ]
    trace = eng.build_trace("spec-pin-random-access", specs, "spec pin")
    governed = temporal.govern_trace_temporal(trace)
    assert governed["summary"]["closureFailures"] == 0
    assert governed["tickMs"] == 150
    for bar in governed["bars"]:
        assert bar["durationTicks"] == 24
        assert sum(bar["stepTicks"]) == bar["durationTicks"]
        assert bar["closureOk"] is True
    assert [bar["startTick"] for bar in governed["bars"]] == [0, 24, 48]

    standalone_trace = eng.build_trace(
        "spec-pin-standalone", [specs[2]], "spec pin standalone")
    standalone = temporal.govern_trace_temporal(standalone_trace)
    assert standalone["summary"]["closureFailures"] == 0
    standalone_bar = standalone["bars"][0]
    itinerary_bar = governed["bars"][2]
    assert standalone_bar["durationTicks"] == itinerary_bar["durationTicks"] == 24
    assert standalone_bar["stepTicks"] == itinerary_bar["stepTicks"]
    assert standalone_bar["weights"] == itinerary_bar["weights"]
    assert standalone_bar["startTick"] == 0
    assert itinerary_bar["startTick"] == (
        governed["bars"][0]["durationTicks"] + governed["bars"][1]["durationTicks"])
