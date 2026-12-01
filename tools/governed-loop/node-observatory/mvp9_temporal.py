#!/usr/bin/env python3
"""MVP-9 temporal governance: closed-compute integer tick algebra (L38).

This module implements the re-authored section 5.1 duration law on top of the
landed L36 Q engine without touching it. Every symbolic duration is an exact
positive integer tick count; every degree reference is phase-rooted
(``c_1 = phase``). There are no floats: all arithmetic is integer floor,
modulo, addition, and multiplication.

Public API:

- ``container_from_pcs(pitch_classes, phase)``: phase-rooted container
  ``(c_1, ..., c_7)`` with ``c_1 = phase``.
- ``phase_rooted_degree(container, pc)``: degree in ``1..7``.
- ``classify_step(step, container)``: ``(tier_label, weight)`` under the
  endorsed action-aware four-tier law.
- ``bar_budget_ticks(k, mode)``: integer bar tick budget.
- ``normalize_bar_durations(weights, budget_ticks)``: exact min-1 integer
  ``d``-vector with ``sum(d_i) == budget_ticks``.
- ``govern_trace_temporal(trace, mode, tick_ms)``: pure copy-and-enrich
  derivation of a Q-engine trace with integer tick schedules.
- ``ms_to_midi_ticks(ms)``: exact integer MIDI-tick conversion.

No repository writes; no admission; ``harmonic.C_H`` is not consulted.
"""

TICK_MS = 150
TICKS_PER_QUARTER = 480
MS_PER_QUARTER = 600

DWELL_BUDGET_TICKS = 24
TRANSIT_BUDGET_TICKS = 12
LEGACY_TRANSIT_BUDGET_TICKS = 10

TIER_FOCAL_ANCHOR = "focal_anchor"
TIER_STRUCTURAL_PILLAR = "structural_pillar"
TIER_INTERIOR_STEP = "interior_step"
TIER_LEADING_PASSING = "leading_passing_tension"

TIER_WEIGHTS = {
    TIER_FOCAL_ANCHOR: 4,
    TIER_STRUCTURAL_PILLAR: 3,
    TIER_INTERIOR_STEP: 2,
    TIER_LEADING_PASSING: 1,
}

TIER_ORDER = (
    TIER_FOCAL_ANCHOR,
    TIER_STRUCTURAL_PILLAR,
    TIER_INTERIOR_STEP,
    TIER_LEADING_PASSING,
)

SNAPPED_ACTION = "snapped_to_focal"

BAR_MODES = ("z12", "canonical", "legacy")


def container_from_pcs(pitch_classes, phase):
    """Phase-rooted container ``(c_1, ..., c_7)`` with ``c_1 = phase``."""
    pcs = sorted(int(pc) for pc in pitch_classes)
    if len(pcs) != 7:
        raise ValueError(f"container is not heptatonic: {pcs}")
    phase = int(phase)
    try:
        start = pcs.index(phase)
    except ValueError as error:
        raise ValueError(f"phase {phase} not in container {pcs}") from error
    return tuple(pcs[(start + k) % 7] for k in range(7))


def phase_rooted_degree(container, pc):
    """Degree ``1..7`` of ``pc`` relative to the rooted container."""
    pc = int(pc)
    if pc not in container:
        raise ValueError(f"pitch class {pc} outside container {tuple(container)}")
    return container.index(pc) + 1


def classify_step(step, container):
    """Classify one governed micro step under the endorsed four-tier law.

    Tier order of precedence is the endorsed D2-A rule: a snapped step (the
    post-L36 replacement for the retired tail-color pass) or a leading degree
    takes the shortest weight; otherwise the phase-rooted emitted degree is
    anchored to the structural role.
    """
    degree = phase_rooted_degree(container, step["emittedPc"])
    action = step.get("governanceAction")
    if action == SNAPPED_ACTION or degree == 7:
        return TIER_LEADING_PASSING, TIER_WEIGHTS[TIER_LEADING_PASSING]
    if degree == 1:
        return TIER_FOCAL_ANCHOR, TIER_WEIGHTS[TIER_FOCAL_ANCHOR]
    if degree in (4, 5):
        return TIER_STRUCTURAL_PILLAR, TIER_WEIGHTS[TIER_STRUCTURAL_PILLAR]
    if degree in (2, 3, 6):
        return TIER_INTERIOR_STEP, TIER_WEIGHTS[TIER_INTERIOR_STEP]
    raise ValueError(f"unclassified degree {degree}")


def bar_budget_ticks(k, mode="z12"):
    """Integer bar budget in ticks.

    ``z12``/``canonical`` uses ``2K`` for dwell-class bars (``K >= 6``) and the
    canonical ``12``-tick budget for short transit bars; ``legacy`` uses the
    historical ``2K`` formula (``10`` ticks for ``K = 5``).
    """
    k = int(k)
    if k < 1:
        raise ValueError(f"bar steps must be positive: {k}")
    if mode == "legacy":
        return 2 * k
    if mode not in ("z12", "canonical"):
        raise ValueError(f"unknown bar mode {mode!r}")
    if k >= 6:
        return 2 * k
    return TRANSIT_BUDGET_TICKS


def normalize_bar_durations(weights, budget_ticks):
    """Exact integer ``d``-vector with ``sum(d) == budget_ticks``.

    Every event reserves one tick; the remaining budget is shared in integer
    proportion to ``w_i - 1`` and the deterministic remainder is allocated by
    focal rank (``-w_i``) and then earliest metric index.
    """
    weights = [int(w) for w in weights]
    n = len(weights)
    budget = int(budget_ticks)
    if n == 0:
        raise ValueError("empty bar")
    if any(w < 1 for w in weights):
        raise ValueError(f"weights must be positive: {weights}")
    if budget < n:
        raise ValueError(f"budget {budget} smaller than step count {n}")
    b_rem = budget - n
    units = [w - 1 for w in weights]
    unit_sum = sum(units)
    if unit_sum == 0:
        share = b_rem // n
        durations = [1 + share] * n
        remainder = b_rem - share * n
        order = list(range(n))
    else:
        durations = [1 + (b_rem * unit) // unit_sum for unit in units]
        remainder = budget - sum(durations)
        order = sorted(range(n), key=lambda index: (-weights[index], index))
    for index in order[:remainder]:
        durations[index] += 1
    if sum(durations) != budget:
        raise AssertionError(f"closure failure: {sum(durations)} != {budget}")
    if any(value < 1 for value in durations):
        raise AssertionError(f"non-positive duration: {durations}")
    return durations


def step_schedule(durations, tick_ms=TICK_MS):
    """Integer schedule rows for one bar's duration vector."""
    tick_ms = int(tick_ms)
    rows = []
    start = 0
    for duration in durations:
        duration = int(duration)
        rows.append({
            "startTickInBar": start,
            "durationTicks": duration,
            "startMsInBar": start * tick_ms,
            "durationMs": duration * tick_ms,
        })
        start += duration
    return rows


def ms_to_midi_ticks(ms):
    """Exact integer MIDI-tick conversion at the pinned 100 BPM timebase."""
    return int(ms) * TICKS_PER_QUARTER // MS_PER_QUARTER


def govern_trace_temporal(trace, mode="z12", tick_ms=TICK_MS):
    """Derive an integer temporal schedule from a Q-engine trace.

    The input trace is not mutated. Output carries ``bars`` (integer bar
    timeline), ``microSteps`` (each original step enriched with tier, weight,
    and tick schedule), optional ``rests``, and a closure summary.
    """
    if mode not in BAR_MODES:
        raise ValueError(f"unknown bar mode {mode!r}")
    tick_ms = int(tick_ms)
    if tick_ms < 1:
        raise ValueError(f"tick_ms must be positive: {tick_ms}")
    bars = list(trace.get("bars", []))
    micro = list(trace.get("microSteps", []))
    steps_by_bar = {}
    for step in micro:
        steps_by_bar.setdefault(int(step["bar"]), []).append(step)
    rests_by_after = {}
    for rest in trace.get("rests", []):
        rests_by_after.setdefault(int(rest.get("afterBar", 0)), []).append(rest)

    timeline_ticks = 0
    temporal_bars = []
    temporal_steps = []
    temporal_rests = []
    closure_failures = 0
    tier_counts = {label: 0 for label in TIER_ORDER}
    for bar in bars:
        bar_index = int(bar["bar"])
        bar_steps = sorted(steps_by_bar.get(bar_index, []),
                           key=lambda step: int(step["sub"]))
        container = container_from_pcs(bar["pitchClasses"], bar["phase"])
        classified = [classify_step(step, container) for step in bar_steps]
        weights = [weight for _label, weight in classified]
        k = int(bar.get("k", len(bar_steps)))
        budget = bar_budget_ticks(k, mode)
        durations = normalize_bar_durations(weights, budget)
        if sum(durations) != budget:
            closure_failures += 1
        schedule = step_schedule(durations, tick_ms)
        for step, (label, weight), row in zip(bar_steps, classified, schedule):
            enriched = dict(step)
            enriched.update({
                "tierLabel": label,
                "temporalWeight": int(weight),
                "barStartTick": timeline_ticks,
                "barBudgetTicks": budget,
                "startTickInBar": row["startTickInBar"],
                "durationTicks": row["durationTicks"],
                "startTick": timeline_ticks + row["startTickInBar"],
                "startMs": timeline_ticks * tick_ms + row["startMsInBar"],
                "durationMs": row["durationMs"],
            })
            temporal_steps.append(enriched)
            tier_counts[label] += 1
        temporal_bars.append({
            "bar": bar_index,
            "node": bar.get("node"),
            "role": bar.get("role"),
            "phase": int(bar.get("phase", 0)),
            "pitchClasses": [int(pc) for pc in bar.get("pitchClasses", [])],
            "k": k,
            "startTick": timeline_ticks,
            "durationTicks": budget,
            "startMs": timeline_ticks * tick_ms,
            "durationMs": budget * tick_ms,
            "stepTicks": durations,
            "weights": weights,
            "tierLabels": [label for label, _weight in classified],
            "closureOk": sum(durations) == budget,
        })
        timeline_ticks += budget
        for rest in rests_by_after.get(bar_index, []):
            rest_ms = int(rest.get("durationMs", 0))
            if rest_ms % tick_ms:
                raise ValueError(f"rest {rest_ms} ms is not a whole tick")
            rest_ticks = rest_ms // tick_ms
            temporal_rests.append({
                "recordType": "rest",
                "afterBar": bar_index,
                "startTick": timeline_ticks,
                "durationTicks": rest_ticks,
                "startMs": timeline_ticks * tick_ms,
                "durationMs": rest_ticks * tick_ms,
                "source": rest.get("source"),
                "target": rest.get("target"),
            })
            timeline_ticks += rest_ticks

    return {
        "schemaVersion": "governed-loop.mvp9-temporal-trace.v1",
        "tickMs": tick_ms,
        "barMode": mode,
        "sourceName": trace.get("name"),
        "sourceMode": trace.get("mode"),
        "bars": temporal_bars,
        "microSteps": temporal_steps,
        "rests": temporal_rests,
        "totalTicks": timeline_ticks,
        "totalDurationMs": timeline_ticks * tick_ms,
        "summary": {
            "bars": len(temporal_bars),
            "microSteps": len(temporal_steps),
            "totalTicks": timeline_ticks,
            "tierCounts": tier_counts,
            "closureFailures": closure_failures,
            "distinctNodes": len({bar.get("node") for bar in bars}),
        },
    }
