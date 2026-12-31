#!/usr/bin/env python3
"""L41 temporal node observatory leaf renderer and acoustic gate driver.

Repo-relative leaf module: variable-duration SMF-1 MIDI, legato/faded WAV,
isolated stems, score-true MIDI audit, SeamMeter/terminal-silence gates, and
portable stem-isolated Law-3 STFT verification. All scratch writes stay under
GOVERNED_LOOP_SCRATCH or the system temporary directory.
"""
import argparse
import json
import os
import statistics
import struct
import sys
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True

_HERE = Path(__file__).resolve().parent
_REPO = _HERE.parents[2]
for _path in (
    _HERE,
    _REPO.joinpath("tools", "governed-loop", "mvp8"),
    _REPO.joinpath("tools", "governed-loop", "mvp8", "task-b"),
    _REPO.joinpath("tools", "governed-loop", "node-observatory"),
):
    if str(_path) not in sys.path:
        sys.path.insert(0, str(_path))

import mvp8_2_common as common  # noqa: E402
import temporal_observatory_core as core  # noqa: E402

SAMPLE_RATE = 44100
FFT_SIZE = 4096
HOP = 1024
REF_HZ = 440.0
BAND_LOW = 27.5
BAND_HIGH = 4186.01
MIN_POWER = 1e-12
FADE_SAMPLES = 2205
SR = SAMPLE_RATE

BENCHMARK_ANDALUSIAN = [
    {"node": "1453@0", "degree": 1, "stride": 2, "depth": 3, "k": 12, "role": "dwell"},
    {"node": "1453@0", "degree": 7, "stride": 2, "depth": 3, "k": 8, "role": "dwell"},
    {"node": "1453@0", "degree": 6, "stride": 2, "depth": 3, "k": 8, "role": "dwell"},
    {"node": "2477@0", "degree": 5, "stride": 1, "depth": 3, "k": 12, "role": "dwell"},
    {"node": "1453@2", "degree": 1, "stride": 2, "depth": 3, "k": 12, "role": "dwell"},
    {"node": "2477@2", "degree": 5, "stride": 1, "depth": 3, "k": 6, "role": "transit"},
    {"node": "1451@0", "degree": 1, "stride": 2, "depth": 3, "k": 12, "role": "dwell"},
    {"node": "1451@2", "degree": 4, "stride": 2, "depth": 3, "k": 8, "role": "dwell"},
    {"node": "1709@0", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "1709@2", "degree": 5, "stride": 2, "depth": 4, "k": 8, "role": "dwell"},
    {"node": "1387@0", "degree": 1, "stride": 2, "depth": 3, "k": 5, "role": "transit"},
    {"node": "1387@2", "degree": 4, "stride": 2, "depth": 3, "k": 16, "role": "dwell"},
]

BENCHMARK_TRIANGLE_TWO_PHASE = [
    {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2485@0", "degree": 5, "stride": 2, "depth": 3, "k": 5, "role": "transit"},
    {"node": "1717@0", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2485@0", "degree": 3, "stride": 2, "depth": 3, "k": 5, "role": "transit"},
    {"node": "2773@0", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2485@0", "degree": 5, "stride": 2, "depth": 3, "k": 5, "role": "transit"},
    {"node": "2741@7", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2485@7", "degree": 5, "stride": 2, "depth": 3, "k": 5, "role": "transit"},
    {"node": "1717@7", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2485@7", "degree": 3, "stride": 2, "depth": 3, "k": 5, "role": "transit"},
    {"node": "2773@7", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2485@7", "degree": 5, "stride": 2, "depth": 3, "k": 5, "role": "transit"},
    {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4, "k": 16, "role": "dwell"},
]

BENCHMARK_ELASTIC_K_ARC = [
    {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2485@0", "degree": 5, "stride": 2, "depth": 3, "k": 5, "role": "transit"},
    {"node": "1717@0", "degree": 1, "stride": 2, "depth": 4, "k": 8, "role": "dwell"},
    {"node": "1717@5", "degree": 4, "stride": 2, "depth": 4, "k": 6, "role": "transit"},
    {"node": "2773@0", "degree": 1, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2773@7", "degree": 5, "stride": 2, "depth": 4, "k": 8, "role": "dwell"},
    {"node": "1453@0", "degree": 1, "stride": 2, "depth": 3, "k": 12, "role": "dwell"},
    {"node": "2477@0", "degree": 5, "stride": 1, "depth": 3, "k": 6, "role": "transit"},
    {"node": "1453@7", "degree": 4, "stride": 2, "depth": 3, "k": 8, "role": "dwell"},
    {"node": "1387@0", "degree": 1, "stride": 2, "depth": 4, "k": 5, "role": "transit"},
    {"node": "1387@5", "degree": 4, "stride": 2, "depth": 4, "k": 12, "role": "dwell"},
    {"node": "2741@5", "degree": 4, "stride": 2, "depth": 4, "k": 8, "role": "dwell"},
    {"node": "2741@0", "degree": 1, "stride": 2, "depth": 4, "k": 16, "role": "dwell"},
]

BENCHMARKS = (
    ("l41-andalusian-multi-office", BENCHMARK_ANDALUSIAN),
    ("l41-triangle-two-phase", BENCHMARK_TRIANGLE_TWO_PHASE),
    ("l41-elastic-k-arc", BENCHMARK_ELASTIC_K_ARC),
)


def default_out_dir():
    env = os.environ.get("GOVERNED_LOOP_SCRATCH")
    if env:
        return Path(env).joinpath("l41_sessions")
    return Path("/tmp/opencode/l41_sessions")


def _steps_by_bar(schedule):
    grouped = {}
    for step in schedule["microSteps"]:
        grouped.setdefault(int(step["bar"]), []).append(step)
    return grouped


def synthesize_temporal_midi(schedule, label=None, fade=None):
    """Synthesize variable-duration SMF-1 MIDI with exact note events."""
    if fade is None:
        fade = common.load_fade()
    base = fade.base
    tempo_meta = base.meta_event(0x51, struct.pack(">I", 600000)[1:])
    conductor = [
        (0, 0, tempo_meta),
        (0, 0, base.text_event(f"L41 {label or schedule['label']}"[:127])),
    ]
    pad_events = []
    lead_events = []
    grouped = _steps_by_bar(schedule)
    for index, bar in enumerate(schedule["bars"]):
        start_tick = core.temporal.ms_to_midi_ticks(int(bar["startMs"]))
        end_tick = start_tick + core.temporal.ms_to_midi_ticks(
            int(bar["durationMs"]))
        if index == 0 or bar["meterChangedFromPrev"]:
            conductor.append((
                start_tick, 0,
                base.meta_event(0x58, bytes(bar["meter"]["smf58Bytes"]))))
        marker = (
            f"bar {bar['bar']} {bar['node']} {bar['office']} "
            f"deg {bar['degree']} rot {bar['rotation']} K {bar['k']} "
            f"meter {bar['meter']['meter']}")
        conductor.append((start_tick, 0, base.marker_event(marker[:127])))
        for note in list(bar["chordMidi"]) + [bar["bassMidi"]]:
            note = int(note)
            pad_events.append((start_tick, 2, bytes([0x90, note, 100])))
            pad_events.append((end_tick, 1, bytes([0x80, note, 0])))
        for step in grouped.get(int(bar["bar"]), []):
            tick = int(step["midiOnsetTick"])
            off_tick = int(step["midiOffTick"])
            velocity = 100 if step["projectionMode"] == "direct_orbit_pc" else 80
            primary = int(step["primaryMidi"])
            lead_events.append((tick, 2, bytes([0x91, primary, velocity])))
            lead_events.append((off_tick, 1, bytes([0x81, primary, 0])))
            partner = step["partnerMidi"]
            if partner is not None:
                partner = int(partner)
                lead_events.append((
                    tick, 2, bytes([0x91, partner, max(1, velocity - 20)])))
                lead_events.append((
                    off_tick, 1, bytes([0x81, partner, 0])))
    tracks = [
        base.encode_track(conductor),
        base.encode_track(pad_events),
        base.encode_track(lead_events),
    ]
    header = b"MThd" + struct.pack(
        ">IHHH", 6, 1, len(tracks), base.TICKS_PER_QUARTER)
    payload = bytearray(header)
    for track in tracks:
        payload.extend(b"MTrk")
        payload.extend(struct.pack(">I", len(track)))
        payload.extend(track)
    end_tick = core.temporal.ms_to_midi_ticks(
        int(schedule["summary"]["totalDurationMs"]))
    return bytes(payload), end_tick


def audit_temporal_midi(midi_bytes, schedule, fade=None):
    """Score-true audit of variable-duration pad, lead, dyad, and meter events."""
    if fade is None:
        fade = common.load_fade()
    base = fade.base
    parsed = base.parse_midi(midi_bytes)
    spans = []
    for bar in schedule["bars"]:
        start_tick = core.temporal.ms_to_midi_ticks(int(bar["startMs"]))
        spans.append({
            "bar": int(bar["bar"]),
            "start": start_tick,
            "end": start_tick + core.temporal.ms_to_midi_ticks(
                int(bar["durationMs"])),
            "container": set(int(pc) for pc in bar["pitchClasses"]),
            "expectedPad": sorted(
                [int(note) for note in bar["chordMidi"]]
                + [int(bar["bassMidi"])]),
        })

    def span_at(tick):
        for span in spans:
            if span["start"] <= tick < span["end"]:
                return span
        return None

    chunks = parsed["chunks"]
    if len(chunks) < 3:
        raise ValueError("expected conductor, pad, and lead MIDI tracks")
    conductor_events, pad_track, lead_track = chunks[0], chunks[1], chunks[2]

    pad_by_bar = {}
    out_of_mask_pad = 0
    pad_on_set = set()
    pad_off_set = set()
    for event in pad_track:
        if event.get("type") == "note-on":
            tick = int(event["tick"])
            note = int(event["note"])
            pad_on_set.add((tick, note))
            span = span_at(tick)
            if span is None:
                out_of_mask_pad += 1
                continue
            pad_by_bar.setdefault(span["bar"], []).append(note)
            if note % 12 not in span["container"]:
                out_of_mask_pad += 1
        elif event.get("type") == "note-off":
            pad_off_set.add((int(event["tick"]), int(event["note"])))

    pad_voiced_match = True
    pad_bass_root_match = True
    pad_duration_match = True
    for span, bar in zip(spans, schedule["bars"]):
        observed = sorted(pad_by_bar.get(span["bar"], []))
        expected = span["expectedPad"]
        match = observed == expected
        pad_voiced_match = pad_voiced_match and match
        if int(bar["bassPc"]) != int(bar["rootPc"]):
            pad_bass_root_match = False
        if not match:
            pad_bass_root_match = False
        start_tick = span["start"]
        end_tick = span["end"]
        for note in expected:
            if (start_tick, note) not in pad_on_set:
                pad_duration_match = False
            if (end_tick, note) not in pad_off_set:
                pad_duration_match = False

    expected_lead_on = {}
    expected_lead_off = {}
    expected_primary_on = set()
    expected_partner_on = set()
    out_of_mask_lead = 0
    dyad_unison_leaks = 0
    unsafe_structural_landings = 0
    expected_lead_note_ons = 0
    for bar in schedule["bars"]:
        span = next(row for row in spans if row["bar"] == int(bar["bar"]))
        grouped = [step for step in schedule["microSteps"]
                   if int(step["bar"]) == int(bar["bar"])]
        for step in grouped:
            if int(step["emittedPc"]) not in span["container"]:
                out_of_mask_lead += 1
            if int(step["primaryPc"]) not in span["container"]:
                out_of_mask_lead += 1
            if step["unsafeLanding"] and step["structural"]:
                unsafe_structural_landings += 1
            tick = int(step["midiOnsetTick"])
            off_tick = int(step["midiOffTick"])
            primary = int(step["primaryMidi"])
            expected_lead_on[(tick, primary)] = expected_lead_on.get(
                (tick, primary), 0) + 1
            expected_lead_off[(off_tick, primary)] = expected_lead_off.get(
                (off_tick, primary), 0) + 1
            expected_primary_on.add((tick, primary))
            expected_lead_note_ons += 1
            partner = step["partnerMidi"]
            if partner is not None:
                partner = int(partner)
                if partner % 12 not in span["container"]:
                    out_of_mask_lead += 1
                if partner == primary:
                    dyad_unison_leaks += 1
                expected_lead_on[(tick, partner)] = expected_lead_on.get(
                    (tick, partner), 0) + 1
                expected_lead_off[(off_tick, partner)] = expected_lead_off.get(
                    (off_tick, partner), 0) + 1
                expected_partner_on.add((tick, partner))
                expected_lead_note_ons += 1
    observed_lead_on = {}
    observed_lead_off = {}
    observed_lead_notes = []
    for event in lead_track:
        if event.get("type") == "note-on":
            key = (int(event["tick"]), int(event["note"]))
            observed_lead_on[key] = observed_lead_on.get(key, 0) + 1
            observed_lead_notes.append(event)
            span = span_at(key[0])
            if span is None:
                out_of_mask_lead += 1
            elif key[1] % 12 not in span["container"]:
                out_of_mask_lead += 1
        elif event.get("type") == "note-off":
            key = (int(event["tick"]), int(event["note"]))
            observed_lead_off[key] = observed_lead_off.get(key, 0) + 1
    lead_onset_match = observed_lead_on == expected_lead_on
    lead_duration_match = observed_lead_off == expected_lead_off
    lead_on_matches = sum(
        min(count, observed_lead_on.get(key, 0))
        for key, count in expected_lead_on.items())
    lead_off_matches = sum(
        min(count, observed_lead_off.get(key, 0))
        for key, count in expected_lead_off.items())
    observed_primary = set(observed_lead_on.keys())
    lead_primary_match = expected_primary_on <= observed_primary
    dyad_presence_match = expected_partner_on <= observed_primary

    expected_meter = []
    for index, bar in enumerate(schedule["bars"]):
        if index == 0 or bar["meterChangedFromPrev"]:
            tick = core.temporal.ms_to_midi_ticks(int(bar["startMs"]))
            expected_meter.append(
                (tick, bytes(bar["meter"]["smf58Bytes"])))
    observed_meter = [
        (int(event["tick"]), bytes(event["data"]))
        for event in conductor_events
        if event.get("type") == "meta" and event.get("metaType") == 0x58
    ]
    meter_meta_match = observed_meter == expected_meter

    return {
        "format": int(parsed["format"]),
        "trackChunks": int(parsed["tracks"]),
        "division": int(parsed["division"]),
        "padNoteOns": sum(len(rows) for rows in pad_by_bar.values()),
        "leadNoteOns": len(observed_lead_notes),
        "expectedLeadNoteOns": int(expected_lead_note_ons),
        "outOfMaskPadNotes": int(out_of_mask_pad),
        "outOfMaskLeadNotes": int(out_of_mask_lead),
        "padVoicedMatch": bool(pad_voiced_match),
        "padBassRootMatch": bool(pad_bass_root_match),
        "padDurationMatch": bool(pad_duration_match),
        "leadOnsetMatch": bool(lead_onset_match),
        "leadDurationMatch": bool(lead_duration_match),
        "leadOnsetMatches": int(lead_on_matches),
        "leadDurationMatches": int(lead_off_matches),
        "leadPrimaryMatch": bool(lead_primary_match),
        "dyadPresenceMatch": bool(dyad_presence_match),
        "dyadUnisonLeaks": int(dyad_unison_leaks),
        "unsafeStructuralLandings": int(unsafe_structural_landings),
        "meterMetaMatch": bool(meter_meta_match),
        "meterEvents": len(observed_meter),
        "expectedMeterEvents": len(expected_meter),
        "meterChangeBars": [
            int(bar["bar"]) for bar in schedule["bars"]
            if bar["meterChangedFromPrev"]],
    }


def _render_buffers(schedule, fade, palettes):
    base = fade.base
    legato = fade.legato
    total = int(schedule["summary"]["totalDurationMs"]) * SAMPLE_RATE // 1000
    mix_buf = [0.0] * total
    pad_buf = [0.0] * total
    lead_buf = [0.0] * total
    primary_buf = [0.0] * total
    grouped = _steps_by_bar(schedule)
    last_bar = int(schedule["bars"][-1]["bar"])
    for bar in schedule["bars"]:
        start = int(bar["startMs"]) * SAMPLE_RATE // 1000
        base_samples = min(
            total - start, int(bar["durationMs"]) * SAMPLE_RATE // 1000)
        preset = palettes[bar["office"]]
        release = int(round(float(preset["releaseSeconds"]) * SAMPLE_RATE))
        final = int(bar["bar"]) == last_bar
        pad_samples = (
            base_samples if final
            else min(base_samples + release, total - start))
        pad_gain = float(preset["gain"]) * fade.PAD_GAIN_SCALE
        for midi in list(bar["chordMidi"]) + [bar["bassMidi"]]:
            legato.add_legato_pad_voice(
                pad_buf, start, pad_samples, int(midi), preset, pad_gain)
            legato.add_legato_pad_voice(
                mix_buf, start, pad_samples, int(midi), preset, pad_gain)
        for step in grouped.get(int(bar["bar"]), []):
            step_start = int(step["startMs"]) * SAMPLE_RATE // 1000
            if step_start >= total:
                continue
            emphasis = 1.0 if step["projectionMode"] == "direct_orbit_pc" else 0.8
            gain = float(preset["gain"]) * emphasis
            primary = int(step["primaryMidi"])
            base.add_lead_voice(
                lead_buf, step_start, primary, preset, gain)
            base.add_lead_voice(
                mix_buf, step_start, primary, preset, gain)
            partner = step["partnerMidi"]
            if partner is not None:
                base.add_lead_voice(
                    lead_buf, step_start, int(partner), preset, gain * 0.75)
                base.add_lead_voice(
                    mix_buf, step_start, int(partner), preset, gain * 0.75)
            base.add_lead_voice(
                primary_buf, step_start, int(step["emittedMidi"]),
                preset, gain)
    return {
        "mix": mix_buf,
        "pad": pad_buf,
        "lead": lead_buf,
        "lead_primary": primary_buf,
    }


def _finalize_variants(buffers, fade):
    results = {}
    for name, buffer in buffers.items():
        stats = fade.finalize(buffer)
        faded = fade.apply_master_fade(stats["wav"], FADE_SAMPLES)
        results[name] = {
            "wavBytes": faded,
            "samples": int(stats["samples"]),
            "expectedSamples": int(len(buffer)),
            "rmsMilli": int(stats["rmsMilli"]),
            "peakQ15": int(stats["peakQ15"]),
            "clippedSamples": int(stats["clippedSamples"]),
            "nonFiniteSamples": int(stats["nonFiniteSamples"]),
            "wavSha256": common.sha256_bytes(faded),
        }
    return results


def _render_all_once(schedule, fade, palettes):
    variants = _finalize_variants(
        _render_buffers(schedule, fade, palettes), fade)
    midi_bytes, _end_tick = synthesize_temporal_midi(
        schedule, schedule["label"], fade=fade)
    return {"variants": variants, "midiBytes": midi_bytes}


def seam_gate(wav_bytes, boundaries_ms, fade=None):
    """SeamMeter and terminal-silence gate with integer milli-unit outputs."""
    if fade is None:
        fade = common.load_fade()
    _params, samples = fade.decode_wav(wav_bytes)
    float_samples = [int(sample) / 32768.0 for sample in samples]
    meter = fade.legato.SeamMeter(float_samples)
    measured = meter.measure(boundaries_ms)
    rows = [
        {
            "timeMs": int(row["timeMs"]),
            "depthMilliDb": int(round(row["depthDb"] * 1000.0)),
        }
        for row in measured["rows"]
    ]
    median_milli = int(round(measured["medianDepthDb"] * 1000.0))
    max_milli = int(round(measured["maxDepthDb"] * 1000.0))
    min_milli = int(round(measured["minDepthDb"] * 1000.0))
    last32 = max((abs(int(sample)) for sample in samples[-32:]), default=0)
    pcm_clipped = sum(
        1 for sample in samples if int(sample) >= 32767 or int(sample) <= -32768)
    return {
        "boundaries": len(rows),
        "medianDepthMilliDb": median_milli,
        "maxDepthMilliDb": max_milli,
        "minDepthMilliDb": min_milli,
        "rows": rows,
        "terminalMaxAbsLast32": int(last32),
        "pcmClippedSamples": int(pcm_clipped),
        "medianPass": bool(median_milli < 6000),
        "maxPass": bool(max_milli < 12000),
        "terminalSilencePass": bool(last32 < 10),
        "pass": bool(median_milli < 6000 and max_milli < 12000 and last32 < 10),
    }


def _load_wav_float(wav_bytes, fade):
    _params, samples = fade.decode_wav(wav_bytes)
    return np.asarray(samples, dtype=np.float64) / 32768.0


def window_centroids(wav_bytes, fade=None):
    if fade is None:
        fade = common.load_fade()
    samples = _load_wav_float(wav_bytes, fade)
    hann = np.hanning(FFT_SIZE)
    frequencies = np.arange(FFT_SIZE // 2 + 1) * SAMPLE_RATE / FFT_SIZE
    band = (frequencies >= BAND_LOW) & (frequencies <= BAND_HIGH)
    log_freq = np.log2(frequencies[band] / REF_HZ)
    rows = []
    for start in range(0, len(samples) - FFT_SIZE + 1, HOP):
        frame = samples[start:start + FFT_SIZE]
        spectrum = np.fft.rfft(frame * hann)
        power = (np.abs(spectrum) ** 2)[band]
        total_power = float(power.sum())
        center_ms = (start + FFT_SIZE / 2.0) / SAMPLE_RATE * 1000.0
        if total_power <= MIN_POWER:
            rows.append((center_ms, None))
        else:
            weights = power / total_power
            centroid = float((weights * log_freq).sum())
            rows.append((center_ms, centroid))
    return rows


def _bar_centroid(windows, start_ms, end_ms):
    values = [centroid for center, centroid in windows
              if centroid is not None and start_ms <= center < end_ms]
    if not values:
        return None
    return float(statistics.fmean(values))


def _centered_by_office(values, offices):
    groups = {}
    for value, office in zip(values, offices):
        groups.setdefault(office, []).append(value)
    means = {
        office: statistics.fmean(rows) for office, rows in groups.items()}
    return [value - means[office] for value, office in zip(values, offices)]


def _pearson(left, right):
    first = np.asarray(left, dtype=np.float64)
    second = np.asarray(right, dtype=np.float64)
    if len(first) < 3 or np.std(first) == 0 or np.std(second) == 0:
        return None
    return float(np.corrcoef(first, second)[0, 1])


def _to_micro(value):
    if value is None:
        return None
    return int(round(value * 1000000.0))


def evaluate_stem_law3(lead_primary_wav, schedule, fade=None):
    """Standalone portable STFT Law-3 evaluator on isolated primary stem."""
    if fade is None:
        fade = common.load_fade()
    windows = window_centroids(lead_primary_wav, fade=fade)
    grouped_steps = _steps_by_bar(schedule)
    rows = []
    office_sequences = {}
    for bar in schedule["bars"]:
        centroid = _bar_centroid(
            windows, int(bar["startMs"]),
            int(bar["startMs"]) + int(bar["durationMs"]))
        if centroid is None:
            continue
        numerator, denominator = bar["emittedPcWeightedPair"]
        mean_pc = float(numerator) / float(denominator)
        office = bar["office"]
        sequence = tuple(
            int(step["emittedPc"])
            for step in grouped_steps.get(int(bar["bar"]), []))
        office_sequences.setdefault(office, set()).add(sequence)
        rows.append({
            "bar": int(bar["bar"]),
            "office": office,
            "centroidOct": centroid,
            "meanEmittedPc": mean_pc,
            "containerPcSum": int(sum(bar["pitchClasses"])),
        })
    if not rows:
        return {
            "bars": 0,
            "windows": len(windows),
            "offices": 0,
            "officeBarCounts": {},
            "officeDistinctSequences": {},
            "b4aMicroR": None,
            "rContainerMicroR": None,
            "b4bMarginMicroR": None,
            "b4aPass": False,
            "b4bPass": False,
            "allOfficesAtLeastTwoBars": False,
            "allOfficesDistinctPitchContent": False,
        }
    centroids = [row["centroidOct"] for row in rows]
    offices = [row["office"] for row in rows]
    mean_pcs = [row["meanEmittedPc"] for row in rows]
    container_sums = [float(row["containerPcSum"]) for row in rows]
    centered_centroids = _centered_by_office(centroids, offices)
    r_lead = _pearson(
        centered_centroids, _centered_by_office(mean_pcs, offices))
    r_container = _pearson(
        centered_centroids, _centered_by_office(container_sums, offices))
    margin = None
    if r_lead is not None and r_container is not None:
        margin = r_lead - r_container
    office_bar_counts = {}
    for office in offices:
        office_bar_counts[office] = office_bar_counts.get(office, 0) + 1
    office_distinct = {
        office: len(sequences)
        for office, sequences in sorted(office_sequences.items())}
    b4a_pass = bool(r_lead is not None and r_lead >= 0.90)
    b4b_pass = bool(margin is not None and margin > 0)
    return {
        "bars": len(rows),
        "windows": len(windows),
        "offices": len(office_bar_counts),
        "officeBarCounts": dict(sorted(office_bar_counts.items())),
        "officeDistinctSequences": office_distinct,
        "b4aMicroR": _to_micro(r_lead),
        "rContainerMicroR": _to_micro(r_container),
        "b4bMarginMicroR": _to_micro(margin),
        "b4aPass": b4a_pass,
        "b4bPass": b4b_pass,
        "allOfficesAtLeastTwoBars": bool(
            all(count >= 2 for count in office_bar_counts.values())),
        "allOfficesDistinctPitchContent": bool(
            all(count >= 2 for count in office_distinct.values())),
    }


def render_temporal_package(
        label,
        specs,
        out_dir=None,
        save=True,
        engine=None,
        fade=None,
        palettes=None):
    """Compile, two-pass render, audit, and gate one variable-duration piece."""
    if engine is None:
        engine = core.default_engine()
    if fade is None or palettes is None:
        fade, palettes, _office_lookup = common.palettes_and_offices(engine)
    schedule = core.compile_temporal_schedule(
        engine, label, specs, bar_mode="z12", voice_lead=True,
        lead_mode="governed_dyads_chord_responsive")
    sheet = core.session_sheet_text(schedule)
    first = _render_all_once(schedule, fade, palettes)
    second = _render_all_once(schedule, fade, palettes)
    variant_names = ("mix", "pad", "lead", "lead_primary")
    re_render_match = True
    artifacts = {}
    for variant in variant_names:
        first_var = first["variants"][variant]
        second_var = second["variants"][variant]
        match = first_var["wavBytes"] == second_var["wavBytes"]
        re_render_match = re_render_match and match
        artifacts[variant] = {
            "wavSha256": first_var["wavSha256"],
            "wavSha256Second": second_var["wavSha256"],
            "wavSha256Match": bool(match),
            "samples": first_var["samples"],
            "expectedSamples": first_var["expectedSamples"],
            "rmsMilli": first_var["rmsMilli"],
            "peakQ15": first_var["peakQ15"],
            "clippedSamples": first_var["clippedSamples"],
            "nonFiniteSamples": first_var["nonFiniteSamples"],
        }
    midi_match = first["midiBytes"] == second["midiBytes"]
    re_render_match = re_render_match and midi_match
    midi_digest = common.sha256_bytes(first["midiBytes"])
    midi_digest_second = common.sha256_bytes(second["midiBytes"])
    audit = audit_temporal_midi(first["midiBytes"], schedule, fade=fade)
    boundaries = [int(bar["startMs"]) for bar in schedule["bars"][1:]]
    seam = seam_gate(first["variants"]["mix"]["wavBytes"], boundaries, fade=fade)
    law3 = evaluate_stem_law3(
        first["variants"]["lead_primary"]["wavBytes"], schedule, fade=fade)
    stems_clean = all(
        artifacts[variant]["clippedSamples"] == 0
        and artifacts[variant]["nonFiniteSamples"] == 0
        for variant in variant_names)
    result = {
        "label": label,
        "directive": "L41-TEMPORAL-NODE-OBSERVATORY",
        "schedule": schedule,
        "sessionSheet": sheet,
        "sessionSheetSha256": common.sha256_text(sheet),
        "artifacts": artifacts,
        "midiSha256": midi_digest,
        "midiSha256Second": midi_digest_second,
        "midiSha256Match": bool(midi_match),
        "reRenderMatch": bool(re_render_match),
        "stemsClean": bool(stems_clean),
        "midiAudit": audit,
        "seam": seam,
        "law3": law3,
        "pass": bool(
            re_render_match
            and stems_clean
            and schedule["summary"]["closureFailures"] == 0
            and schedule["summary"]["modalColorPassSteps"] == 0
            and schedule["summary"]["outOfMaskSteps"] == 0
            and schedule["summary"]["outOfMaskLeadSteps"] == 0
            and schedule["summary"]["dyadUnisonLeaks"] == 0
            and schedule["summary"]["unsafeStructuralLandings"] == 0
            and audit["outOfMaskPadNotes"] == 0
            and audit["outOfMaskLeadNotes"] == 0
            and audit["padVoicedMatch"]
            and audit["padBassRootMatch"]
            and audit["padDurationMatch"]
            and audit["leadOnsetMatch"]
            and audit["leadDurationMatch"]
            and audit["leadPrimaryMatch"]
            and audit["dyadPresenceMatch"]
            and audit["dyadUnisonLeaks"] == 0
            and audit["unsafeStructuralLandings"] == 0
            and audit["meterMetaMatch"]
            and seam["pass"]
            and seam["pcmClippedSamples"] == 0
            and law3["b4aPass"]
            and law3["b4bPass"]),
    }
    if save:
        target = Path(out_dir) if out_dir is not None else default_out_dir()
        target.mkdir(parents=True, exist_ok=True)
        schedule_path = target.joinpath(f"{label}.json")
        sheet_path = target.joinpath(f"{label}_session_sheet.md")
        midi_path = target.joinpath(f"{label}.mid")
        mix_path = target.joinpath(f"{label}.wav")
        pad_path = target.joinpath(f"{label}-pad.wav")
        lead_path = target.joinpath(f"{label}-lead.wav")
        primary_path = target.joinpath(f"{label}-primary.wav")
        schedule_path.write_text(
            core.schedule_json_text(schedule), encoding="utf-8")
        sheet_path.write_text(sheet, encoding="utf-8")
        midi_path.write_bytes(first["midiBytes"])
        mix_path.write_bytes(first["variants"]["mix"]["wavBytes"])
        pad_path.write_bytes(first["variants"]["pad"]["wavBytes"])
        lead_path.write_bytes(first["variants"]["lead"]["wavBytes"])
        primary_path.write_bytes(first["variants"]["lead_primary"]["wavBytes"])
        result["paths"] = {
            "schedule": str(schedule_path),
            "sessionSheet": str(sheet_path),
            "midi": str(midi_path),
            "mixWav": str(mix_path),
            "padStem": str(pad_path),
            "leadStem": str(lead_path),
            "primaryStem": str(primary_path),
        }
    return result


def run_benchmarks(out_dir=None, engine=None):
    """Render and audit all three predeclared multi-office benchmarks."""
    target = Path(out_dir) if out_dir is not None else default_out_dir()
    if engine is None:
        engine = core.default_engine()
    fade, palettes, _office_lookup = common.palettes_and_offices(engine)
    benchmarks = []
    for label, specs in BENCHMARKS:
        package = render_temporal_package(
            label, specs, out_dir=target, save=True, engine=engine,
            fade=fade, palettes=palettes)
        summary = package["schedule"]["summary"]
        benchmarks.append({
            "label": label,
            "schemaVersion": package["schedule"]["schemaVersion"],
            "barCount": summary["barCount"],
            "microStepCount": summary["microStepCount"],
            "totalTicks": summary["totalTicks"],
            "totalDurationMs": summary["totalDurationMs"],
            "closureFailures": summary["closureFailures"],
            "modalColorPassSteps": summary["modalColorPassSteps"],
            "outOfMaskSteps": summary["outOfMaskSteps"],
            "outOfMaskLeadSteps": summary["outOfMaskLeadSteps"],
            "dyadSteps": summary["dyadSteps"],
            "dyadUnisonLeaks": summary["dyadUnisonLeaks"],
            "unsafeStructuralLandings": summary["unsafeStructuralLandings"],
            "meterChangeCount": summary["meterChangeCount"],
            "prefixScanMatch": summary["prefixScanMatch"],
            "artifacts": package["artifacts"],
            "midiSha256": package["midiSha256"],
            "midiSha256Second": package["midiSha256Second"],
            "midiSha256Match": package["midiSha256Match"],
            "sessionSheetSha256": package["sessionSheetSha256"],
            "reRenderMatch": package["reRenderMatch"],
            "stemsClean": package["stemsClean"],
            "midiAudit": package["midiAudit"],
            "seam": package["seam"],
            "law3": package["law3"],
            "pass": package["pass"],
            "paths": package.get("paths", {}),
        })
    receipt = {
        "schemaVersion": "governed-loop.l41-benchmarks.v1",
        "directive": "L41-TEMPORAL-NODE-OBSERVATORY",
        "guardFlags": common.GUARD,
        "benchmarks": benchmarks,
        "benchmarkCount": len(benchmarks),
        "allPass": all(row["pass"] for row in benchmarks),
        "llmCalls": 0,
    }
    core.validate_machine_record_vocabulary(
        json.dumps(receipt, sort_keys=True))
    receipt_path = target.joinpath("l41_benchmarks_receipt.json")
    common.write_json(receipt_path, receipt)
    receipt["receiptPath"] = str(receipt_path)
    receipt["receiptSha256"] = common.sha256_file(receipt_path)
    return receipt


def main():
    parser = argparse.ArgumentParser(
        description="L41 temporal node observatory leaf renderer")
    parser.add_argument("--out-dir", default=None)
    args = parser.parse_args()
    receipt = run_benchmarks(args.out_dir)
    print(json.dumps({
        "status": "COMPLETE" if receipt["allPass"] else "FAIL",
        "benchmarkCount": receipt["benchmarkCount"],
        "allPass": receipt["allPass"],
        "receiptPath": receipt["receiptPath"],
        "receiptSha256": receipt["receiptSha256"],
        "benchmarks": [
            {
                "label": row["label"],
                "bars": row["barCount"],
                "offices": row["law3"]["offices"],
                "medianDepthMilliDb": row["seam"]["medianDepthMilliDb"],
                "maxDepthMilliDb": row["seam"]["maxDepthMilliDb"],
                "b4aMicroR": row["law3"]["b4aMicroR"],
                "b4bMarginMicroR": row["law3"]["b4bMarginMicroR"],
                "pass": row["pass"],
            }
            for row in receipt["benchmarks"]
        ],
    }, indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
