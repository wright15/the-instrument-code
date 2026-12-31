#!/usr/bin/env python3
"""L40 rhythmic taxonomy and S_16 prefix-scan helpers (zero-float).

Read-only overlay over the frozen L36 Q engine and L38 temporal governance
modules. All arithmetic is integer add/floor-divide/modulo/comparison; no float
literals, division nodes, or exponentiation nodes appear in this module.
"""
import json
import sys
from collections import Counter
from pathlib import Path

_HERE = Path(__file__).resolve().parent
_REPO = _HERE.parents[2]
for _path in (
    _REPO.joinpath("tools", "governed-loop", "mvp8"),
    _REPO.joinpath("tools", "governed-loop", "mvp8", "task-b"),
    _HERE,
):
    if str(_path) not in sys.path:
        sys.path.insert(0, str(_path))

import mvp9_temporal as temporal  # noqa: E402

LEDGER_PATH = _REPO.joinpath("canonical", "universal-heptatonic-ledger.json")
S16_SIZE = 16
K_TRANSIT = 5
K_DWELL = 12


def _default_engine():
    from mvp8_pentatonic_q_engine import PentatonicEngine
    return PentatonicEngine()


def _ledger_metadata():
    document = json.loads(LEDGER_PATH.read_text(encoding="utf-8"))
    if isinstance(document, dict):
        for key in ("records", "states", "ledger"):
            if isinstance(document.get(key), list):
                document = document[key]
                break
    return {int(row["id"]): row for row in document}


def mask_rhythmic_signature(engine, mask, phase=0, q_in=0, k=K_DWELL):
    """Integer rhythmic fingerprint for one lifted mask node."""
    mask = int(mask)
    phase = int(phase)
    node = f"{mask}@{phase}"
    row = engine.nodes[node]
    container = temporal.container_from_pcs(row["pitchClasses"], int(row["phase"]))
    focal = engine.resolve_focal(node, q_in=int(q_in), role="dwell")
    q_state = int(q_in)
    weights = []
    labels = []
    degrees = []
    actions = []
    for sub in range(int(k)):
        z_step = 0 if sub == 0 else 1
        position = "initiation" if sub == 0 else "orbit"
        record = engine.project(q_state, z_step, node, focal, position)
        label, weight = temporal.classify_step(record, container)
        labels.append(label)
        weights.append(int(weight))
        degrees.append(temporal.phase_rooted_degree(container, record["emittedPc"]))
        actions.append(record["governanceAction"])
        q_state = record["nextQ"]
    dwell_duration = temporal.normalize_bar_durations(
        weights, temporal.DWELL_BUDGET_TICKS)
    transit_weights = weights[:K_TRANSIT]
    transit_duration = temporal.normalize_bar_durations(
        transit_weights, temporal.TRANSIT_BUDGET_TICKS)
    legacy_duration = temporal.normalize_bar_durations(
        transit_weights, temporal.LEGACY_TRANSIT_BUDGET_TICKS)
    return {
        "mask": mask,
        "phase": phase,
        "node": node,
        "container": [int(pc) for pc in container],
        "focalSetClass": focal["setClassId"],
        "focalSelectionMode": focal["selectionMode"],
        "weights": weights,
        "tierLabels": labels,
        "degrees": degrees,
        "governanceActions": actions,
        "dwellDuration": dwell_duration,
        "transitDuration": transit_duration,
        "transitLegacyDuration": legacy_duration,
        "qCarried": int(engine.advance(q_state)),
        "snaps": actions.count(temporal.SNAPPED_ACTION),
    }


def bar_transfer_table(engine, node, k, role="dwell", focal_override=None,
                       prev_focal=None, prev_node=None):
    """Return the 16-entry S_16 bar-transfer table T_b[q_in] = q_carried."""
    table = []
    for q_in in range(S16_SIZE):
        if focal_override is not None:
            focal = dict(focal_override)
        else:
            focal = engine.resolve_focal(
                node, q_in=q_in, role=role,
                prev_focal=prev_focal, prev_node=prev_node)
        q_state = q_in
        for sub in range(int(k)):
            z_step = 0 if sub == 0 else 1
            position = "initiation" if sub == 0 else "orbit"
            record = engine.project(q_state, z_step, node, focal, position)
            q_state = record["nextQ"]
        table.append(int(engine.advance(q_state)))
    return tuple(table)


def identity_transfer_table():
    return tuple(range(S16_SIZE))


def compose_transfer_tables(first, second):
    """Associative composition: apply first, then second."""
    if len(first) != S16_SIZE or len(second) != S16_SIZE:
        raise ValueError("transfer tables must have 16 entries")
    return tuple(int(second[int(first[q])]) for q in range(S16_SIZE))


def prefix_scan_q_states(tables, q_init=0):
    """List each bar's q_in from associative 16-state table composition."""
    q_init = int(q_init)
    states = []
    composed = identity_transfer_table()
    for table in tables:
        states.append(composed[q_init])
        composed = compose_transfer_tables(composed, table)
    return states


def bar_budget_sequence(bar_specs, mode="z12"):
    """Integer bar budgets for a declared itinerary (no pitch/Q evaluation)."""
    budgets = []
    for spec in bar_specs:
        k = int(spec.get("k", K_TRANSIT))
        budgets.append(temporal.bar_budget_ticks(k, mode))
    return budgets


def bar_start_ticks(bar_specs, mode="z12"):
    """Integer start ticks by prefix sum of closed bar budgets."""
    ticks = []
    current = 0
    for budget in bar_budget_sequence(bar_specs, mode):
        ticks.append(current)
        current += budget
    return ticks


def bar_start_tick(bar_specs, bar_index, mode="z12"):
    """O(1)-offset start tick for a bar index via integer budget prefix sum."""
    bar_index = int(bar_index)
    if bar_index < 0 or bar_index >= len(bar_specs):
        raise ValueError(f"bar index outside itinerary: {bar_index}")
    return sum(bar_budget_sequence(bar_specs[:bar_index], mode))


def build_rhythmic_taxonomy(engine=None):
    """Compile the 462-mask rhythmic taxonomy from the frozen L36/L38 layers."""
    if engine is None:
        engine = _default_engine()
    metadata = _ledger_metadata()
    masks = sorted({int(row["mask"]) for row in engine.nodes.values()})
    by_weights = {}
    by_dwell = {}
    by_transit = {}
    records = {}
    phase0_total = 0
    phase11_total = 0
    for mask in masks:
        signature = mask_rhythmic_signature(engine, mask, phase=0, q_in=0)
        weights = tuple(signature["weights"])
        dwell = tuple(signature["dwellDuration"])
        transit = tuple(signature["transitDuration"])
        by_weights.setdefault(weights, []).append(mask)
        by_dwell.setdefault(dwell, []).append(mask)
        by_transit.setdefault(transit, []).append(mask)
        meta = metadata.get(mask, {})
        records[str(mask)] = {
            "mask": mask,
            "name": meta.get("name"),
            "forte": meta.get("forte"),
            "role": meta.get("role"),
            "tier": meta.get("tier"),
            "office": meta.get("office"),
            "chirality": meta.get("chirality"),
            "focalSetClass": signature["focalSetClass"],
            "focalSelectionMode": signature["focalSelectionMode"],
            "weights": list(weights),
            "dwellDuration": list(dwell),
            "transitDuration": list(transit),
            "transitLegacyDuration": signature["transitLegacyDuration"],
            "snaps": signature["snaps"],
            "qCarried": signature["qCarried"],
        }
        phase0_total += sum(int(pc) for pc in engine.nodes[f"{mask}@0"]["pitchClasses"])
        phase11_total += sum(int(pc) for pc in engine.nodes[f"{mask}@11"]["pitchClasses"])
    for dwell, members in by_dwell.items():
        for mask in members:
            records[str(mask)]["dwellClusterSize"] = len(members)
    for transit, members in by_transit.items():
        for mask in members:
            records[str(mask)]["transitClusterSize"] = len(members)
    dwell_histogram = Counter(len(members) for members in by_dwell.values())
    transit_histogram = Counter(len(members) for members in by_transit.values())
    diatonic = {}
    transit_archetypes = {}
    for mask in masks:
        record = records[str(mask)]
        if record["forte"] == "7-35":
            diatonic[str(mask)] = {
                "mask": mask,
                "name": record["name"],
                "office": record["office"],
                "weights": record["weights"],
                "dwellDuration": record["dwellDuration"],
                "transitDuration": record["transitDuration"],
                "dwellClusterSize": record["dwellClusterSize"],
                "transitClusterSize": record["transitClusterSize"],
            }
            key = ",".join(str(value) for value in record["transitDuration"])
            transit_archetypes.setdefault(key, []).append({
                "mask": mask,
                "name": record["name"],
                "office": record["office"],
            })
    achiral = []
    same_dwell = 0
    same_transit = 0
    for mask in masks:
        pcs = engine.nodes[f"{mask}@0"]["pitchClasses"]
        inverted = 0
        for pc in pcs:
            inverted += 1 << ((-int(pc)) % 12)
        if inverted == mask:
            achiral.append(mask)
        if records[str(mask)]["dwellDuration"] == records[str(inverted)]["dwellDuration"]:
            same_dwell += 1
        if records[str(mask)]["transitDuration"] == records[str(inverted)]["transitDuration"]:
            same_transit += 1
    zero_fixed = sum(1 for mask in masks if records[str(mask)]["qCarried"] == 0)
    sensitive_dwell_nodes = 0
    for node in sorted(engine.nodes):
        reference = engine.resolve_focal(node, q_in=0, role="dwell")["subnodeId"]
        for q_in in range(1, S16_SIZE):
            if engine.resolve_focal(node, q_in=q_in, role="dwell")["subnodeId"] != reference:
                sensitive_dwell_nodes += 1
                break
    return {
        "schemaVersion": "governed-loop.rhythmic-taxonomy.v1",
        "phaseRoot": "c_1 = phase",
        "maskCount": len(masks),
        "liftedNodeCount": len(engine.nodes),
        "distinct": {
            "weightVectors": len(by_weights),
            "dwellDurations": len(by_dwell),
            "transitDurations": len(by_transit),
        },
        "dwellClusterSizeHistogram": {
            str(size): int(count) for size, count in sorted(dwell_histogram.items())
        },
        "transitClusterSizeHistogram": {
            str(size): int(count) for size, count in sorted(transit_histogram.items())
        },
        "dwellSingletonCount": sum(
            1 for members in by_dwell.values() if len(members) == 1),
        "diatonicModes": diatonic,
        "diatonicTransitArchetypes": transit_archetypes,
        "chiralMirror": {
            "achiralMasks": len(achiral),
            "achiralMaskIds": achiral,
            "chiralMasks": len(masks) - len(achiral),
            "sameDwellAsI0": same_dwell,
            "chiralMirrorDwellCollisions": same_dwell - len(achiral),
            "sameTransitAsI0": same_transit,
        },
        "qZeroFixedPointMasks": zero_fixed,
        "tieBreakQinSensitiveDwellNodes": sensitive_dwell_nodes,
        "coordinateTotals": {
            "phase0PcSumTotal": phase0_total,
            "phase11PcSumTotal": phase11_total,
            "phase0Mean": phase0_total // len(masks),
            "phase11Mean": phase11_total // len(masks),
        },
        "records": records,
    }
