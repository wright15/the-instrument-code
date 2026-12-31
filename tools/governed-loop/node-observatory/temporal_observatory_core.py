#!/usr/bin/env python3
"""L41 temporal node observatory: zero-float elastic K schedule core.

Pure integer arithmetic read-only overlay over the frozen L36/L38/L40 layers.
No float literals, no division nodes, no exponentiation nodes, and no math
imports. Every duration, meter ratio, and weighted pitch numerator is exact.
"""
import json
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True

_HERE = Path(__file__).resolve().parent
_REPO = _HERE.parents[2]
for _path in (
    _REPO.joinpath("tools", "governed-loop", "mvp8"),
    _REPO.joinpath("tools", "governed-loop", "mvp8", "task-b"),
    _HERE,
):
    if str(_path) not in sys.path:
        sys.path.insert(0, str(_path))

import degree_ladder as ladder  # noqa: E402
import mvp9_temporal as temporal  # noqa: E402
import rhythmic_taxonomy as taxonomy  # noqa: E402
from mvp8_pentatonic_q_engine import BAND, PentatonicEngine  # noqa: E402

ELASTIC_K = (5, 6, 8, 12, 16)
DWELL_ELASTIC_K = (8, 12, 16)
TRANSIT_ELASTIC_K = (5, 6)
DEFAULT_K = 12
LEAD_MODES = (
    "off",
    "governed",
    "governed_dyads_downbeat",
    "governed_dyads_structural",
    "governed_dyads_alternating",
    "governed_dyads_chord_responsive",
)
DYAD_MODES = (
    "governed_dyads_downbeat",
    "governed_dyads_structural",
    "governed_dyads_alternating",
    "governed_dyads_chord_responsive",
)
TEMPLATE_TOKENS = (
    "full",
    "bare",
    "shell",
    "triad",
    "triad_9",
    "seventh",
    "ninth_drop5",
    "rootless_13th",
    "cycle",
)
TEMPLATE_RE = re.compile(
    r"\b(" + "|".join(re.escape(token) for token in TEMPLATE_TOKENS) + r")\b")
TONAL_QUALITY_RE = re.compile(r"\b(major|minor|diminished|augmented)\b")
ROMAN_NUMERAL_RE = re.compile(r"\b(I|II|III|IV|V|VI|VII)\b")
REGISTER_OFFSETS = dict(BAND)


def default_engine():
    """Return the frozen L36 pentatonic Q engine."""
    return PentatonicEngine()


def parse_elastic_progression(text, default_k=DEFAULT_K):
    """Parse node:degree/stride/depth[/rotation][@k] clauses separated by ';'."""
    default_k = int(default_k)
    if default_k not in ELASTIC_K:
        raise ValueError(f"default K outside elastic set: {default_k}")
    specs = []
    for piece in str(text).split(";"):
        piece = piece.strip()
        if not piece:
            continue
        if ":" not in piece:
            raise ValueError(f"missing node separator in clause: {piece}")
        node, numbers = piece.split(":", 1)
        node = node.strip()
        body = numbers.strip()
        k = default_k
        if "@" in body:
            body, k_text = body.rsplit("@", 1)
            k = int(k_text)
        if k not in ELASTIC_K:
            raise ValueError(f"K outside elastic set: {k}")
        values = [int(value) for value in body.split("/")]
        if len(values) not in (3, 4):
            raise ValueError(f"degree clause needs 3 or 4 integers: {piece}")
        spec = {
            "node": node,
            "degree": values[0],
            "stride": values[1],
            "depth": values[2],
            "k": k,
            "role": "dwell" if k in DWELL_ELASTIC_K else "transit",
        }
        if len(values) == 4:
            spec["rotation"] = values[3]
        specs.append(spec)
    if not specs:
        raise ValueError("empty elastic progression")
    return specs


def derive_bar_meter(bar_budget_ticks, k, focal_set_class="5-35"):
    """Deterministic integer meter and accent grouping from bar geometry."""
    budget = int(bar_budget_ticks)
    k = int(k)
    focal_set_class = "" if focal_set_class is None else str(focal_set_class)
    if k not in ELASTIC_K:
        raise ValueError(f"K outside elastic set: {k}")
    if k == 5 and budget == 10:
        numerator, denominator, denom_pow2, accent = 5, 8, 3, 2
    elif k == 5 and budget == 12:
        numerator, denominator, denom_pow2, accent = 3, 4, 2, 4
    elif k == 6 and budget == 12:
        numerator, denominator, denom_pow2, accent = 6, 8, 3, 6
    elif k == 8 and budget == 16:
        numerator, denominator, denom_pow2, accent = 4, 4, 2, 4
    elif k == 12 and budget == 24:
        numerator, denominator, denom_pow2 = 12, 8, 3
        accent = 6 if focal_set_class == "5-35" else 12
    elif k == 16 and budget == 32:
        numerator, denominator, denom_pow2, accent = 8, 4, 2, 8
    else:
        raise ValueError(
            f"unsupported elastic bar budget {budget} for K={k}")
    closed = numerator * (16 // (1 << denom_pow2))
    if closed != budget:
        raise ValueError(
            f"meter {numerator}/{denominator} closes {closed} != {budget}")
    return {
        "numerator": numerator,
        "denominator": denominator,
        "denomPow2": denom_pow2,
        "meter": f"{numerator}/{denominator}",
        "barBudgetTicks": budget,
        "elasticK": k,
        "focalSetClass": focal_set_class,
        "accentSubdivisionTicks": accent,
        "accentGroupCount": budget // accent,
        "smf58Bytes": [numerator, denom_pow2, 24, 8],
        "quarterBeats": numerator,
        "closingTicks": closed,
    }


def assert_no_template_names(text):
    hits = sorted(set(TEMPLATE_RE.findall(str(text))))
    if hits:
        raise ValueError(f"template names leaked into machine record: {hits}")


def validate_machine_record_vocabulary(text):
    """Fail closed on template names, Roman numerals, and tonal quality names."""
    text = str(text)
    assert_no_template_names(text)
    roman = sorted(set(ROMAN_NUMERAL_RE.findall(text)))
    if roman:
        raise ValueError(f"Roman numeral labels leaked: {roman}")
    tonal = sorted(set(TONAL_QUALITY_RE.findall(text)))
    if tonal:
        raise ValueError(f"tonal quality names leaked: {tonal}")


def _normalize_bar_specs(bar_specs):
    normalized = []
    for spec in bar_specs:
        row = dict(spec)
        if "node" not in row:
            raise ValueError("bar spec missing node")
        k = int(row.get("k", DEFAULT_K))
        if k not in ELASTIC_K:
            raise ValueError(f"K outside elastic set: {k}")
        row["k"] = k
        if "role" not in row or row["role"] is None:
            row["role"] = "dwell" if k in DWELL_ELASTIC_K else "transit"
        normalized.append(row)
    if not normalized:
        raise ValueError("empty bar itinerary")
    return normalized


def _bar_candidates(engine, spec, explicit_rotation=None):
    node = spec["node"]
    row = engine.nodes[node]
    mask = int(node.split("@")[0])
    office = engine.planner.office.get(mask)
    offset = int(REGISTER_OFFSETS.get(office, 0))
    container = ladder.container_from_row(row)
    depth = int(spec["depth"])
    stride = int(spec["stride"])
    degree = int(spec["degree"])
    explicit = spec.get("rotation")
    if explicit is None:
        explicit = explicit_rotation
    if explicit is not None:
        rotations = [int(explicit) % depth]
    else:
        rotations = list(range(depth))
    candidates = []
    for rotation in rotations:
        stack = ladder.stack_voicing(
            container, degree, stride, depth, rotation, offset)
        candidates.append({
            "rotation": rotation,
            "chordMidi": list(stack["chordMidi"]),
            "pitchClasses": list(stack["pitchClasses"]),
            "stack": stack,
            "office": office,
            "registerOffset": offset,
            "node": node,
        })
    return candidates


def build_temporal_plans(engine, bar_specs, voice_lead=True):
    """Degree-ladder chord and stack-root bass plans with DP rotation solver."""
    specs = _normalize_bar_specs(bar_specs)
    candidates = []
    for spec in specs:
        candidates.append(_bar_candidates(engine, spec))
    if voice_lead:
        rotation_path, total_cost = ladder.solve_rotation_path(candidates)
        solver = {
            "mode": "voice_lead",
            "rotationPath": [int(value) for value in rotation_path],
            "totalDisplacement": int(total_cost),
        }
    else:
        rotation_path = [rows[0]["rotation"] for rows in candidates]
        total_cost = 0
        previous = None
        for rows in candidates:
            total_cost += ladder.voice_lead_cost(
                previous, rows[0]["chordMidi"])
            previous = rows[0]["chordMidi"]
        solver = {
            "mode": "explicit",
            "rotationPath": [int(value) for value in rotation_path],
            "totalDisplacement": int(total_cost),
        }
    plans = []
    for index, (spec, rows) in enumerate(zip(specs, candidates)):
        chosen = rows[0]
        for row in rows:
            if row["rotation"] == rotation_path[index]:
                chosen = row
                break
        stack = chosen["stack"]
        chord_midi = [int(note) for note in stack["chordMidi"]]
        root_pc = int(stack["rootPc"])
        notes_pc = [note % 12 for note in chord_midi]
        inversion = notes_pc.index(root_pc) if root_pc in notes_pc else 0
        plans.append({
            "bar": index + 1,
            "node": chosen["node"],
            "office": chosen["office"],
            "registerOffset": int(chosen["registerOffset"]),
            "degree": int(stack["degree"]),
            "stride": int(stack["stride"]),
            "depth": int(stack["depth"]),
            "rotation": int(stack["rotation"]),
            "rootDegree": int(stack["rootDegree"]),
            "rootPc": root_pc,
            "chaldeanDegree": int(ladder.chaldean_degree(stack["degree"])),
            "shape": [int(value) for value in stack["shape"]],
            "orbitCode": stack.get("orbitCode"),
            "orderedPcs": [int(value) for value in stack["orderedPcs"]],
            "pitchClasses": [int(value) for value in stack["pitchClasses"]],
            "chordPcs": sorted(set(int(value) for value in stack["pitchClasses"])),
            "chordMidi": chord_midi,
            "inversion": int(inversion),
            "bassPc": int(stack["bassPc"]),
            "bassMidi": int(stack["bassMidi"]),
            "candidateRotations": [int(row["rotation"]) for row in rows],
        })
    return plans, solver


def _is_dyad_step(step, lead_mode):
    sub = int(step["sub"])
    if lead_mode == "governed_dyads_downbeat":
        return sub == 0
    if lead_mode == "governed_dyads_alternating":
        return sub % 2 == 0
    if lead_mode == "governed_dyads_structural":
        orbit = step.get("orbitIndex")
        return sub == 0 or orbit in (0, 2, 4)
    return False


def _dyad_partner(emitted, focal_pcs, container):
    if not focal_pcs:
        return None
    focal = sorted(int(pc) for pc in focal_pcs)
    if emitted in focal:
        index = focal.index(emitted)
        partner = focal[(index + 2) % 5]
    else:
        partner = None
        for interval in (3, 4, 8, 9, 7, 5):
            candidates = [pc for pc in focal
                          if (pc - emitted) % 12 == interval]
            if candidates:
                partner = min(candidates)
                break
    if partner is None or partner == emitted or partner not in container:
        return None
    return int(partner)


def select_lead_events(raw_trace, plans, lead_mode):
    """Pure-integer chord-responsive lead primary and optional partner selection."""
    if lead_mode not in LEAD_MODES:
        raise ValueError(f"unknown lead mode {lead_mode!r}")
    bar_by_number = {int(bar["bar"]): bar for bar in raw_trace["bars"]}
    plan_by_bar = {int(plan["bar"]): plan for plan in plans}
    events = []
    for step in raw_trace["microSteps"]:
        bar_number = int(step["bar"])
        bar = bar_by_number[bar_number]
        container = set(int(pc) for pc in bar["pitchClasses"])
        focal_context = bar.get("focalContext") or {}
        focal = focal_context.get("pitchClasses") or []
        primary = int(step["emittedPc"])
        partner = None
        unsafe = False
        snapped = False
        structural = False
        if lead_mode == "governed_dyads_chord_responsive":
            if bar_number not in plan_by_bar:
                raise ValueError(
                    f"chord responsive lead requires plan for bar {bar_number}")
            clock_chord = sorted(
                set(int(pc) for pc in plan_by_bar[bar_number]["chordPcs"]))
            structural = (int(step["sub"]) == 0
                          or step.get("orbitIndex") in (0, 2, 4))
            if structural:
                if primary not in clock_chord:
                    emitted = primary

                    def distance(candidate):
                        forward = (candidate - emitted) % 12
                        backward = (emitted - candidate) % 12
                        return forward if forward < backward else backward

                    primary = min(
                        clock_chord,
                        key=lambda candidate: (
                            distance(candidate), candidate))
                    snapped = True
                index = clock_chord.index(primary)
                partner = int(clock_chord[(index + 1) % len(clock_chord)])
                unsafe = False
            else:
                safe = set(clock_chord) | set(int(pc) for pc in focal)
                unsafe = primary not in safe
        elif lead_mode in DYAD_MODES and _is_dyad_step(step, lead_mode):
            partner = _dyad_partner(primary, focal, container)
        if partner is not None and (partner == primary or partner not in container):
            if partner == primary:
                unsafe = True
            else:
                partner = None
        events.append({
            "bar": bar_number,
            "sub": int(step["sub"]),
            "primaryPc": int(primary),
            "partnerPc": partner,
            "emittedPc": int(step["emittedPc"]),
            "projectionMode": step["projectionMode"],
            "orbitIndex": step.get("orbitIndex"),
            "snapped": bool(snapped),
            "structural": bool(structural),
            "unsafeLanding": bool(unsafe),
        })
    return events


def compile_temporal_schedule(
        engine,
        label,
        bar_specs,
        bar_mode="z12",
        voice_lead=True,
        lead_mode="governed_dyads_chord_responsive",
        tick_ms=temporal.TICK_MS):
    """Compile a closed integer temporal schedule with metrical and dyad rows."""
    if bar_mode not in temporal.BAR_MODES:
        raise ValueError(f"unknown bar mode {bar_mode!r}")
    if lead_mode not in LEAD_MODES:
        raise ValueError(f"unknown lead mode {lead_mode!r}")
    tick_ms = int(tick_ms)
    if tick_ms < 1:
        raise ValueError(f"tick_ms must be positive: {tick_ms}")
    specs = _normalize_bar_specs(bar_specs)
    plans, solver = build_temporal_plans(engine, specs, voice_lead=voice_lead)

    trace_specs = []
    for spec in specs:
        row = dict(spec)
        row["k"] = int(spec["k"])
        trace_specs.append(row)
    focal_mode = "none" if lead_mode == "naked_q" else "governed"
    raw_trace = engine.build_trace(
        label, trace_specs, "L41 temporal node observatory",
        focal_mode=focal_mode)
    temporal_trace = temporal.govern_trace_temporal(
        raw_trace, mode=bar_mode, tick_ms=tick_ms)

    raw_bars = [bar for bar in raw_trace["bars"]]
    if len(raw_bars) != len(plans):
        raise ValueError("plan and trace bar counts differ")
    raw_bar_by_number = {int(bar["bar"]): bar for bar in raw_bars}
    plan_by_bar = {int(plan["bar"]): plan for plan in plans}
    lead_events = select_lead_events(raw_trace, plans, lead_mode)
    event_by_key = {
        (int(event["bar"]), int(event["sub"])): event
        for event in lead_events
    }

    micro_steps = []
    for step in temporal_trace["microSteps"]:
        bar_number = int(step["bar"])
        sub = int(step["sub"])
        plan = plan_by_bar[bar_number]
        event = event_by_key.get((bar_number, sub))
        if event is None:
            event = {
                "bar": bar_number,
                "sub": sub,
                "primaryPc": int(step["emittedPc"]),
                "partnerPc": None,
                "emittedPc": int(step["emittedPc"]),
                "projectionMode": step["projectionMode"],
                "orbitIndex": step.get("orbitIndex"),
                "snapped": False,
                "structural": False,
                "unsafeLanding": False,
            }
        offset = int(plan["registerOffset"])
        emitted_pc = int(step["emittedPc"])
        primary_pc = int(event["primaryPc"])
        partner_pc = event["partnerPc"]
        emitted_midi = 60 + emitted_pc + max(0, offset) + 12
        primary_midi = 60 + primary_pc + max(0, offset) + 12
        partner_midi = None
        if partner_pc is not None:
            partner_midi = primary_midi + ((int(partner_pc) - primary_pc) % 12)
        start_ms = int(step["startMs"])
        duration_ms = int(step["durationMs"])
        onset_tick = temporal.ms_to_midi_ticks(start_ms)
        duration_midi_ticks = temporal.ms_to_midi_ticks(duration_ms)
        micro_steps.append({
            "bar": bar_number,
            "sub": sub,
            "node": step["node"],
            "office": plan["office"],
            "startTick": int(step["startTick"]),
            "durationTicks": int(step["durationTicks"]),
            "startMs": start_ms,
            "durationMs": duration_ms,
            "tierLabel": step["tierLabel"],
            "temporalWeight": int(step["temporalWeight"]),
            "emittedPc": emitted_pc,
            "primaryPc": primary_pc,
            "partnerPc": None if partner_pc is None else int(partner_pc),
            "emittedMidi": int(emitted_midi),
            "primaryMidi": int(primary_midi),
            "partnerMidi": None if partner_midi is None else int(partner_midi),
            "midiOnsetTick": int(onset_tick),
            "midiDurationTicks": int(duration_midi_ticks),
            "midiOffTick": int(onset_tick + duration_midi_ticks),
            "projectionMode": step["projectionMode"],
            "governanceAction": step["governanceAction"],
            "focalHit": bool(step["focalHit"]),
            "orbitIndex": step.get("orbitIndex"),
            "snapped": bool(event["snapped"]),
            "structural": bool(event["structural"]),
            "unsafeLanding": bool(event["unsafeLanding"]),
        })

    steps_by_bar = {}
    for step in micro_steps:
        steps_by_bar.setdefault(int(step["bar"]), []).append(step)

    bars = []
    previous_meter = None
    for index, (bar, plan) in enumerate(zip(temporal_trace["bars"], plans)):
        bar_number = int(bar["bar"])
        raw_bar = raw_bar_by_number[bar_number]
        focal_context = raw_bar.get("focalContext") or {}
        focal_set_class = focal_context.get("setClassId")
        meter = derive_bar_meter(
            int(bar["durationTicks"]), int(bar["k"]), focal_set_class)
        meter_key = (meter["numerator"], meter["denomPow2"])
        meter_changed = index == 0 or meter_key != previous_meter
        previous_meter = meter_key
        bar_steps = steps_by_bar.get(bar_number, [])
        emitted_weighted_num = sum(
            int(step["durationTicks"]) * int(step["emittedPc"])
            for step in bar_steps)
        primary_weighted_num = sum(
            int(step["durationTicks"]) * int(step["primaryPc"])
            for step in bar_steps)
        duration_den = sum(int(step["durationTicks"]) for step in bar_steps)
        bars.append({
            "bar": bar_number,
            "node": bar["node"],
            "office": plan["office"],
            "role": bar["role"],
            "k": int(bar["k"]),
            "phase": int(bar["phase"]),
            "focalSetClass": focal_set_class,
            "pitchClasses": [int(pc) for pc in bar["pitchClasses"]],
            "degree": int(plan["degree"]),
            "stride": int(plan["stride"]),
            "depth": int(plan["depth"]),
            "rotation": int(plan["rotation"]),
            "rootDegree": int(plan["rootDegree"]),
            "rootPc": int(plan["rootPc"]),
            "chaldeanDegree": int(plan["chaldeanDegree"]),
            "shape": [int(value) for value in plan["shape"]],
            "chordPcs": [int(value) for value in plan["chordPcs"]],
            "chordMidi": [int(value) for value in plan["chordMidi"]],
            "inversion": int(plan["inversion"]),
            "bassPc": int(plan["bassPc"]),
            "bassMidi": int(plan["bassMidi"]),
            "startTick": int(bar["startTick"]),
            "durationTicks": int(bar["durationTicks"]),
            "startMs": int(bar["startMs"]),
            "durationMs": int(bar["durationMs"]),
            "startMidiTick": temporal.ms_to_midi_ticks(int(bar["startMs"])),
            "durationMidiTicks": temporal.ms_to_midi_ticks(int(bar["durationMs"])),
            "stepTicks": [int(value) for value in bar["stepTicks"]],
            "weights": [int(value) for value in bar["weights"]],
            "tierLabels": list(bar["tierLabels"]),
            "closureOk": bool(bar["closureOk"]),
            "meter": meter,
            "meterChangedFromPrev": bool(meter_changed),
            "emittedPcWeightedNum": int(emitted_weighted_num),
            "primaryPcWeightedNum": int(primary_weighted_num),
            "durationTicksDen": int(duration_den),
            "emittedPcWeightedPair": [
                int(emitted_weighted_num), int(duration_den)],
            "primaryPcWeightedPair": [
                int(primary_weighted_num), int(duration_den)],
            "qStateIn": int(raw_bar["qStateIn"]),
            "qStateOut": int(raw_bar["qStateOut"]),
        })

    prefix_scan_states = None
    prefix_scan_match = None
    if focal_mode == "governed":
        tables = []
        for spec, raw_bar in zip(trace_specs, raw_bars):
            tables.append(taxonomy.bar_transfer_table(
                engine, spec["node"], spec["k"], role=spec["role"],
                focal_override=raw_bar["focalContext"]))
        prefix_scan_states = [int(value) for value in
                              taxonomy.prefix_scan_q_states(tables, q_init=0)]
        sequential_states = [int(bar["qStateIn"]) for bar in raw_bars]
        prefix_scan_match = prefix_scan_states == sequential_states
    else:
        sequential_states = [int(bar["qStateIn"]) for bar in raw_bars]

    closure_failures = sum(
        1 for bar in bars
        if not bar["closureOk"] or sum(bar["stepTicks"]) != bar["durationTicks"])
    modal_color_passes = sum(
        1 for step in micro_steps
        if step["governanceAction"] == "modal_color_pass")
    bar_container = {int(bar["bar"]): set(bar["pitchClasses"]) for bar in bars}
    out_of_mask_steps = 0
    out_of_mask_lead_steps = 0
    dyad_steps = 0
    dyad_unison_leaks = 0
    unsafe_structural_landings = 0
    unsafe_landing_steps = 0
    tier_counts = {}
    for step in micro_steps:
        container = bar_container[int(step["bar"])]
        if int(step["emittedPc"]) not in container:
            out_of_mask_steps += 1
        if int(step["primaryPc"]) not in container:
            out_of_mask_lead_steps += 1
        if step["partnerPc"] is not None:
            dyad_steps += 1
            if int(step["partnerPc"]) not in container:
                out_of_mask_lead_steps += 1
            if int(step["partnerPc"]) == int(step["primaryPc"]):
                dyad_unison_leaks += 1
        if step["unsafeLanding"]:
            unsafe_landing_steps += 1
            if step["structural"]:
                unsafe_structural_landings += 1
        label_key = step["tierLabel"]
        tier_counts[label_key] = int(tier_counts.get(label_key, 0)) + 1

    schedule = {
        "schemaVersion": "governed-loop.l41-temporal-observatory.v1",
        "label": str(label),
        "directive": "L41-TEMPORAL-NODE-OBSERVATORY",
        "tickMs": tick_ms,
        "barMode": bar_mode,
        "leadMode": lead_mode,
        "elasticK": list(ELASTIC_K),
        "solver": solver,
        "bars": bars,
        "microSteps": micro_steps,
        "summary": {
            "barCount": len(bars),
            "microStepCount": len(micro_steps),
            "totalTicks": int(temporal_trace["totalTicks"]),
            "totalDurationMs": int(temporal_trace["totalDurationMs"]),
            "closureFailures": int(closure_failures),
            "modalColorPassSteps": int(modal_color_passes),
            "outOfMaskSteps": int(out_of_mask_steps),
            "outOfMaskLeadSteps": int(out_of_mask_lead_steps),
            "dyadSteps": int(dyad_steps),
            "dyadUnisonLeaks": int(dyad_unison_leaks),
            "unsafeStructuralLandings": int(unsafe_structural_landings),
            "unsafeLandingSteps": int(unsafe_landing_steps),
            "meterChangeCount": sum(
                1 for bar in bars if bar["meterChangedFromPrev"]),
            "prefixScanMatch": prefix_scan_match,
            "prefixScanStates": (
                [] if prefix_scan_states is None else prefix_scan_states),
            "sequentialQStates": sequential_states,
            "tierCounts": dict(sorted(tier_counts.items())),
        },
    }
    validate_machine_record_vocabulary(json.dumps(schedule, sort_keys=True))
    return schedule


def session_sheet_text(schedule):
    """Container-native Markdown session sheet with vocabulary enforcement."""
    summary = schedule["summary"]
    lines = [
        f"# Session {schedule['label']}",
        "",
        f"- **Directive:** `{schedule['directive']}`",
        "- **Path:** degree-native (`S^(m)(C,d,s,k)`)",
        f"- **Lead layer:** `{schedule['leadMode']}`",
        f"- **Nodes:** {', '.join(bar['node'] for bar in schedule['bars'])}",
        f"- **Bars / duration:** {summary['barCount']} / "
        f"{summary['totalDurationMs']} ms",
        f"- **Bar mode:** `{schedule['barMode']}`",
        f"- **Rotation solver:** `{schedule['solver']['mode']}` / "
        f"path `{schedule['solver']['rotationPath']}` / "
        f"displacement `{schedule['solver']['totalDisplacement']}`",
        "",
        "## Elastic K bar table",
        "",
        "| Bar | Node | Office | Degree | Stride | Depth | Rotation | Root pc | "
        "Chord pcs | Bass pc | Bass MIDI | K | Role | Budget ticks | Duration ms | "
        "Meter | Accent ticks | Accent groups | Step ticks | Emitted weighted | "
        "Primary weighted |",
        "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
    ]
    for bar in schedule["bars"]:
        lines.append(
            f"| {bar['bar']} | {bar['node']} | {bar['office']} | "
            f"{bar['degree']} | {bar['stride']} | {bar['depth']} | "
            f"{bar['rotation']} | {bar['rootPc']} | {bar['chordPcs']} | "
            f"{bar['bassPc']} | {bar['bassMidi']} | {bar['k']} | "
            f"{bar['role']} | {bar['durationTicks']} | {bar['durationMs']} | "
            f"{bar['meter']['meter']} | "
            f"{bar['meter']['accentSubdivisionTicks']} | "
            f"{bar['meter']['accentGroupCount']} | {bar['stepTicks']} | "
            f"{bar['emittedPcWeightedPair']} | "
            f"{bar['primaryPcWeightedPair']} |")
    lines.extend([
        "",
        "## Machine checks",
        "",
        f"- Closure failures: {summary['closureFailures']}",
        f"- Modal color pass steps: {summary['modalColorPassSteps']}",
        f"- Out-of-mask steps (emitted / lead): "
        f"{summary['outOfMaskSteps']} / {summary['outOfMaskLeadSteps']}",
        f"- Dyad unison leaks: {summary['dyadUnisonLeaks']}",
        f"- Unsafe structural dyad landings: "
        f"{summary['unsafeStructuralLandings']}",
        f"- Meter change bars: {summary['meterChangeCount']}",
        f"- Prefix scan match: {summary['prefixScanMatch']}",
        "",
    ])
    text = "\n".join(lines)
    validate_machine_record_vocabulary(text)
    return text


def schedule_json_text(schedule):
    text = json.dumps(schedule, indent=2, sort_keys=True) + "\n"
    validate_machine_record_vocabulary(text)
    return text
