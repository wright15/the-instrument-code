#!/usr/bin/env python3
"""Pin suite for L40 architecture synthesis and rhythmic taxonomy."""
import ast
import hashlib
import json
import os
import re
import sys
from pathlib import Path

REPO = Path(os.environ.get(
    "L40_TEST_REPO", Path(__file__).resolve().parents[1]))
SYNTHESIS_PATH = REPO / "docs/SYSTEM_ARCHITECTURE_SYNTHESIS.md"
ARCHITECTURE_MAP_PATH = REPO / "docs/ARCHITECTURE_MAP.md"
BLUEPRINT_PATH = REPO / "docs/ARCHITECTURAL_BLUEPRINT.md"
TAXONOMY_PATH = (REPO / "tools/governed-loop/node-observatory/"
                      "rhythmic_taxonomy.py")

sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8"))
sys.path.insert(0, str(REPO / "tools/governed-loop/mvp8/task-b"))
sys.path.insert(0, str(REPO / "tools/governed-loop/node-observatory"))

import rhythmic_taxonomy as taxonomy  # noqa: E402

ENGINE = None
TAXONOMY = None


def engine():
    global ENGINE
    if ENGINE is None:
        from mvp8_pentatonic_q_engine import PentatonicEngine
        ENGINE = PentatonicEngine()
    return ENGINE


def taxonomy_data():
    global TAXONOMY
    if TAXONOMY is None:
        TAXONOMY = taxonomy.build_rhythmic_taxonomy(engine())
    return TAXONOMY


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


def test_synthesis_guard_block_and_cross_links():
    text = SYNTHESIS_PATH.read_text(encoding="utf-8")
    blocks = re.findall(r"```json\s*(\{.*?\})\s*```", text, flags=re.S)
    assert len(blocks) == 1
    guard = json.loads(blocks[0])
    assert find_floats(guard) == []
    assert guard["documentId"] == "DOC-SYSTEM-ARCHITECTURE-SYNTHESIS-V0.1.0"
    assert guard["causationClaim"] is False
    assert guard["physicalQuantityClaim"] is False
    assert guard["tierClassifier"] is False
    assert guard["globalCHNull"] is True
    assert guard["gov517_correspondence_claimed"] is False
    assert guard["llmCalls"] == 0
    assert "docs/SYSTEM_ARCHITECTURE_SYNTHESIS.md" in (
        ARCHITECTURE_MAP_PATH.read_text(encoding="utf-8"))
    assert "docs/SYSTEM_ARCHITECTURE_SYNTHESIS.md" in (
        BLUEPRINT_PATH.read_text(encoding="utf-8"))


def test_taxonomy_module_ast_zero_float_and_frozen_pins():
    source = TAXONOMY_PATH.read_text(encoding="utf-8")
    tree = ast.parse(source)
    float_constants = [node.value for node in ast.walk(tree)
                       if isinstance(node, ast.Constant)
                       and isinstance(node.value, float)]
    assert float_constants == []
    assert not any(isinstance(node, ast.BinOp) and isinstance(node.op, ast.Div)
                   for node in ast.walk(tree))
    assert not any(isinstance(node, ast.BinOp) and isinstance(node.op, ast.Pow)
                   for node in ast.walk(tree))
    for token in ("import math", "from math", "float(", "1e", ".0"):
        assert token not in source
    frozen = {
        "seven-governors-harmonic-invariants-v0.1.0/canonical/compression-namespace-guard.json":
            "74aa4024d80b89feeecb09ad7d77d9b520542737a9e00ded70e50267324ef2a5",
        "src/fivefold/quintessence.py":
            "eefd7e1e060189261c8063652d2ed73a09b16d3ffdcb9f259502a107ef9ceaa0",
        "tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py":
            "6be94eee1573dcfeabf6980331118acb3682a4925c1349eed78e61a3f8d29f23",
        "tools/governed-loop/node-observatory/mvp9_temporal.py":
            "b5ffdfc6de6d5e626a9ba0dc0b2a3628c311f4258684f14004543e7b4f45b9da",
        "docs/specs/fivefold_constructs_engine_spec.md":
            "55eb1779a4025da995771fc4519e67cd9f5d67ebedb53648c4192eddfa4d8990",
        "docs/specs/degree-ladder-v0.1.0.md":
            "7c3c403c9236c21f9c21d23018e6069023318f0bb765315743020cffca2228e6",
    }
    for relative_path, expected in frozen.items():
        assert sha_file(relative_path) == expected


def test_taxonomy_reduction_counts_and_cluster_histograms():
    data = taxonomy_data()
    assert data["maskCount"] == 462
    assert data["liftedNodeCount"] == 5544
    assert data["distinct"] == {
        "weightVectors": 386,
        "dwellDurations": 289,
        "transitDurations": 30,
    }
    assert data["dwellClusterSizeHistogram"] == {
        "1": 202, "2": 54, "3": 16, "4": 3, "5": 3,
        "6": 5, "7": 4, "8": 1, "11": 1,
    }
    assert data["transitClusterSizeHistogram"] == {
        "1": 4, "2": 1, "3": 2, "4": 1, "5": 1, "6": 3, "7": 2,
        "9": 2, "11": 1, "12": 2, "13": 1, "14": 1, "22": 1, "26": 1,
        "28": 1, "31": 1, "33": 1, "35": 1, "45": 1, "54": 1, "55": 1,
    }
    assert data["dwellSingletonCount"] == 202


def test_diatonic_modes_and_transit_archetypes():
    data = taxonomy_data()
    modes = data["diatonicModes"]
    assert set(modes) == {
        "1387", "1451", "1453", "1709", "1717", "2741", "2773"}
    assert modes["2741"]["name"] == "Ionian"
    assert modes["2741"]["dwellDuration"] == [4, 3, 2, 2, 2, 1, 1, 4, 2, 1, 1, 1]
    assert modes["1387"]["dwellDuration"] == [5, 1, 2, 3, 1, 2, 1, 1, 2, 2, 1, 3]
    assert modes["1451"]["dwellDuration"] == [4, 3, 2, 3, 3, 1, 1, 1, 1, 1, 1, 3]
    assert modes["1453"]["dwellDuration"] == [4, 3, 1, 3, 2, 1, 1, 4, 1, 1, 1, 2]
    assert modes["1709"]["dwellDuration"] == [4, 3, 1, 1, 3, 1, 1, 4, 1, 1, 1, 3]
    assert modes["1717"]["dwellDuration"] == [4, 3, 2, 2, 2, 2, 1, 4, 1, 1, 1, 1]
    assert modes["2773"]["dwellDuration"] == [4, 3, 2, 2, 1, 1, 1, 4, 1, 1, 1, 3]
    cluster_sizes = {
        mask: record["dwellClusterSize"] for mask, record in modes.items()}
    assert cluster_sizes == {
        "1387": 1, "1451": 8, "1453": 5, "1709": 7,
        "1717": 5, "2741": 1, "2773": 3,
    }
    assert modes["2741"]["dwellClusterSize"] == 1
    assert modes["1387"]["dwellClusterSize"] == 1

    archetypes = data["diatonicTransitArchetypes"]
    names_by_key = {
        key: sorted(item["name"] for item in items)
        for key, items in archetypes.items()
    }
    assert names_by_key == {
        "5,1,2,3,1": ["Locrian"],
        "4,3,1,2,2": ["Aeolian", "Phrygian"],
        "4,3,1,1,3": ["Dorian"],
        "4,3,2,2,1": ["Ionian", "Lydian", "Mixolydian"],
    }
    assert modes["2741"]["transitDuration"] == [4, 3, 2, 2, 1]
    assert modes["1717"]["transitDuration"] == [4, 3, 2, 2, 1]
    assert modes["2773"]["transitDuration"] == [4, 3, 2, 2, 1]
    assert modes["1453"]["transitDuration"] == [4, 3, 1, 2, 2]
    assert modes["1451"]["transitDuration"] == [4, 3, 1, 2, 2]
    assert modes["1709"]["transitDuration"] == [4, 3, 1, 1, 3]
    assert modes["1387"]["transitDuration"] == [5, 1, 2, 3, 1]


def test_chiral_mirror_zero_fixed_point_and_conservation():
    data = taxonomy_data()
    chiral = data["chiralMirror"]
    assert chiral["achiralMasks"] == 10
    assert chiral["chiralMasks"] == 452
    assert chiral["sameDwellAsI0"] == 10
    assert chiral["chiralMirrorDwellCollisions"] == 0
    assert chiral["sameTransitAsI0"] == 32
    assert data["qZeroFixedPointMasks"] == 462
    assert data["tieBreakQinSensitiveDwellNodes"] == 852
    totals = data["coordinateTotals"]
    assert totals["phase0PcSumTotal"] == 462 * 36
    assert totals["phase11PcSumTotal"] == 462 * 41
    assert totals["phase0Mean"] == 36
    assert totals["phase11Mean"] == 41
    assert totals["phase0Mean"] + totals["phase11Mean"] == 77


def test_phase_invariance_and_s16_prefix_scan_random_access():
    eng = engine()
    for mask in (2741, 2773, 1717):
        reference = None
        for phase in range(12):
            signature = taxonomy.mask_rhythmic_signature(eng, mask, phase=phase)
            key = (
                tuple(signature["weights"]),
                tuple(signature["dwellDuration"]),
                tuple(signature["transitDuration"]),
            )
            if reference is None:
                reference = key
            else:
                assert key == reference

    specs = [
        {"node": "2741@0", "k": 12, "role": "dwell"},
        {"node": "2485@0", "k": 5, "role": "transit"},
        {"node": "1717@0", "k": 12, "role": "dwell"},
        {"node": "2485@0", "k": 5, "role": "transit"},
        {"node": "2773@0", "k": 12, "role": "dwell"},
        {"node": "2485@0", "k": 5, "role": "transit"},
        {"node": "2741@0", "k": 12, "role": "dwell"},
    ]
    trace = eng.build_trace("l40-prefix-scan", specs, "L40 pin")
    sequential = [bar["qStateIn"] for bar in trace["bars"]]
    assert sequential == [0, 0, 11, 11, 0, 0, 11]
    tables = []
    for spec, bar in zip(specs, trace["bars"]):
        tables.append(taxonomy.bar_transfer_table(
            eng, spec["node"], spec["k"], role=spec["role"],
            focal_override=bar["focalContext"]))
    assert all(len(table) == 16 for table in tables)
    assert taxonomy.prefix_scan_q_states(tables) == sequential

    dwell_table = taxonomy.bar_transfer_table(eng, "2741@0", 12, role="dwell")
    assert dwell_table[0] == 0
    assert taxonomy.prefix_scan_q_states([dwell_table] * 3) == [0, 0, 0]

    assert taxonomy.bar_budget_sequence(specs) == [24, 12, 24, 12, 24, 12, 24]
    assert taxonomy.bar_start_ticks(specs) == [0, 24, 36, 60, 72, 96, 108]
    for index, expected in enumerate([0, 24, 36, 60, 72, 96, 108]):
        assert taxonomy.bar_start_tick(specs, index) == expected
    try:
        taxonomy.bar_start_tick(specs, len(specs))
    except ValueError:
        pass
    else:
        raise AssertionError("out-of-range bar index must fail closed")
