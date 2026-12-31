# System Architecture Synthesis — Falsifiability Rings, Coordinate Frames, Prefix Scan, and Provenance DAG

- **Document ID:** `DOC-SYSTEM-ARCHITECTURE-SYNTHESIS-V0.1.0`
- **Document Class:** canonical architecture reference (`docs/`)
- **Status:** draft synthesis at `L40` (`L40-ARCHITECTURE-SYNTHESIS-AND-TAXONOMY`). Read-only documentation and zero-float taxonomy module; admits nothing, changes no frozen upstream byte, and leaves `harmonic.C_H` unresolved.
- **Grounded In:** `L37` (`d75220a1`, coordinate conservation), `L38` (`9f63ab5`, closed-compute integer temporal governance), and `L39` (`8e192d7`, 7-ontology / 5-teleology specification).
- **Primary Surfaces:** `tools/governed-loop/node-observatory/mvp9_temporal.py`, `tools/governed-loop/node-observatory/rhythmic_taxonomy.py`, `tools/governed-loop/node-observatory/degree_ladder.py`, `tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py`, `src/fivefold/quintessence.py`, `docs/analysis/ORBIT_SPECTRAL_CATALOG.md`, `docs/analysis/ch-invariant-and-phase-moment-prework.md`, `docs/verification/FINGERPRINT_BLAST_RADIUS.md`, and `provenance/DECISION_LEDGER.md`.
- **Guard Block:**

```json
{"documentId":"DOC-SYSTEM-ARCHITECTURE-SYNTHESIS-V0.1.0","layer":"architecture synthesis over frozen CONSTRUCTS and governed-loop overlays","causationClaim":false,"physicalQuantityClaim":false,"tierClassifier":false,"globalCHNull":true,"gov517_correspondence_claimed":false,"bipartiteEvidenceStatus":"planning_evidence","specStatus":"draft_proposed","llmCalls":0}
```

---

## 1. The Four Concentric Falsifiability Rings

The repository enforces architectural boundaries as four nested, fail-closed rings. Each layer may read upstream artifacts and never rewrite or reinterpret them.

| Ring | Enforcing Artifacts | Mechanical Check | Failure Mode Caught |
| --- | --- | --- | --- |
| **1. Namespace & Epistemic Guard** | `seven-governors-harmonic-invariants-v0.1.0/canonical/compression-namespace-guard.json` (`74aa4024…`); JSON Guard Blocks in `docs/specs/*.md` and `qa/*_fence_audit.json` | `harmonic.C_H == null` (`status: "unresolved"`); `forbiddenEquivalences` (`C_P`, `C_S`, `kappa_court`, `temperature`, `entropy`, `enthalpy`, `freeEnergy`); `causationClaim: false`, `physicalQuantityClaim: false`, `tierClassifier: false`, `llmCalls: 0`. | Category collapse and smuggled authority: blocks local sidecars (`W_A012`, `W_D17`), register sums (`pcSum`), and photonic or thermodynamic vocabulary from becoming a global scalar or physical claim. |
| **2. AST & Receipt Zero-Float Boundary** | `tests/test_mvp9_temporal_governance.py`; `tests/test_seven_ontology_five_teleology_spec.py`; `tests/test_l40_architecture_synthesis_and_taxonomy.py` | `ast.parse` rejects float literals, `ast.Div`, `ast.Pow`, and tokens `import math`, `from math`, `float(`, `1e`, `.0` in symbolic modules; `find_floats` scans JSON receipts. | IEEE-754 rounding drift, cross-CPU/GPU float divergence, and Modality-2 FFT floats leaking into symbolic governance. |
| **3. Frozen Upstream SHA-256 Pins** | `qa/mvp9_fence_audit.json`; `qa/l39_fence_audit.json`; `tests/test_mvp9_temporal_governance.py` | Hard-pins bytes of `compression-namespace-guard.json` (`74aa4024…`), `quintessence.py` (`eefd7e1e…`), `mvp8_pentatonic_q_engine.py` (`6be94eee…`), `mvp9_temporal.py` (`b5ffdfc6…`), `fivefold_constructs_engine_spec.md` (`55eb1779…`), and `degree-ladder-v0.1.0.md` (`7c3c403c…`). | Retroactive curve-fitting and silent admission creep: temporal and taxonomy layers remain pure read-only overlays over frozen `Layer 0–2` inputs. |
| **4. Full-Lattice, Prose & Release Closure** | `validate-release.mjs`; `validate-validation-prose-consistency.mjs`; `validate-ledger-pins.py`; pytest lattice suites | Exhaustive `462 × 12 = 5,544` lifted-node evaluation; two-pass byte identity; `0` legacy `modal_color_pass` rows; cross-package parity; release closure `418/0 PASS`; prose consistency `0` violations; `MANIFEST.json` / `CHECKSUMS.sha256` parity. | Sample bias, stale prose claims, literal ledger pins in scripts, and unmanifested byte changes. |

---

## 2. Coordinate Frames: Extrinsic `pcSum` / Log Dual vs. Intrinsic `c_1 = phase` `d`-Vector

The repository separates two coordinate frames that must not be conflated:

### 2.1 Extrinsic Register Frame (`pcSum`, `L22` / `L37`)
* Across all `462` census masks and all `10` governed orbits, the arithmetic mean of pitch-class sums is exactly **`36` at phase `0`** and **`41` at phase `11`** (`36 + 41 = 77`).
* The exact wrap-count step law is `pcSum(T_p(M)) = pcSum(T_0(M)) + 7p - 12w(M, p)` with zero failures on all `5,544` lifted nodes. Because every census mask contains pitch class `0` once, phase `11` always has wrap count `6`, giving a universal `+5` shift from phase `0` to phase `11`.
* The full-cycle checksum is `sum over p in 0..11 of pcSum(T_p(M)) = 7 × 66 = 462` for every rooted seven-note mask.
* The inversion-reflection identity is `pcSum(T_p(M)) + pcSum(T_(11-p)(I_0(M))) = 77` on all `5,544` nodes. The poles resolve as `41@0 ↔ 36@11` and `40@0 ↔ 37@11` under `I_0`; no mask has both `41` (or `42`) at phase `0` and `37` at phase `11`, because every mask gains `+5` across the cycle. The `42` values in `ORBIT_SPECTRAL_CATALOG.md` are `ORBIT-D6` `p=10` and individual lifted nodes such as `1741@11` and `1837@11`.
* Under `E = hν`, the additive 12-TET frequency sum is refuted (`B1`, minimum cross-orbit spread `15.227700… Hz`); the multiplicative and logarithmic-geometric dual (`B2`) holds within diagnostic precision. The logarithmic dual is what licenses additive integer addressing on `Z_12`.

### 2.2 Intrinsic Rhythmic Frame (`c_1 = phase`, `L38` / `L40`)
* `mvp9_temporal.py` roots every container at the active phase (`c_1 = phase`) and measures emitted degrees relative to that root.
* Under a transposition `T_p`, the phase-rooted container, focal classification, raw `{4, 3, 2, 1}` weights, and normalized `d`-vectors are 100% invariant across all `12` phases for every mask (`462 × 12 = 5,544` nodes, `0` invariance failures, `0` closure failures across `11,088` evaluated bars).
* The earlier phase-moment family changes by design under transposition and averages to a constant (`462`) per mask; it therefore carries no intrinsic mask fingerprint. By contrast, the `L38` `d`-vector separates masks internally: across the `462` masks at `q_in = 0`, the census yields **`386` distinct weight vectors**, **`289` distinct 24-tick dwell durations**, and **`30` distinct 12-tick transit durations**.

---

## 3. Random-Access Bar Closure and the `S_16` Parallel Prefix Scan

### 3.1 Temporal Offsets Are Strictly $O(1)$ Random-Access
`bar_budget_ticks(k, mode)` depends only on step count `K` and mode (`24` ticks for `K = 12` dwell, `12` ticks for short canonical transit `K <= 5`, `10` ticks in legacy parity). Because `normalize_bar_durations` guarantees `sum(d_i) = B_bar`, bar `N`'s start tick is an integer prefix sum of closed bar budgets; no pitch or Q-state simulation is required.

### 3.2 Pitch / Q-State Carry Has Two Regimes
`PentatonicEngine.build_trace()` carries `q_carried = advance(q_out)` across bars. The bar transfer is:

`q_in(b+1) = Q_1^K_b( init(q_in(b), M_b@p_b, F_b) )`

* **Regime 1 — Pure `K = 12` dwell itineraries starting at `q_in = 0`:** Every lifted node has an anchored focal subnode containing `phase`, and station `0` emits `phase`; no initiation jump occurs and the `+11` in-bar steps plus `+1` carry advance sum to `12 ≡ 0 (mod 12)`. Thus `q_in = 0 → q_carried = 0` is an exact fixed point on **`462 / 462` masks (`5,544 / 5,544` nodes)**. Bar `N` pitch and rhythm are independently computable in $O(1)$.
* **Regime 2 — Mixed itineraries with `K != 12` transit bars:** Transit bars rotate `q_carried` away from `0`, and `_initiate_q` may jump to the nearest focal station when the rotated `q_in` is non-focal. `resolve_focal(..., role="transit")` can also borrow `prev_focal` / `prev_node`; `dwell` resolution resets that memory. Live witness `tools/governed-loop/node-observatory/sessions/p2-p2c-triangle.jsonl` shows the carried sequence `qStateIn = [0, 0, 11, 11, 0, 0, 11]`, including a Bar 4 jump `qStateIn = 11 → qStateUsed = 1`.
* **Q3 Tier-2 sensitivity:** Across `5,544` lifted nodes in `role="dwell"`, `852` nodes (`71` masks without a phase-rooted subnode) consult `q_in` in Tier-2 head containment. Because `S_16` has only `16` states, each bar's transfer map is a 16-entry lookup table `T_b : S_16 → S_16`; evaluating each row with its own `q_in` makes `T_b` self-contained. Composition of 16-entry tables is associative, so all bar inputs across an itinerary resolve by parallel prefix scan (`prefix_scan_q_states`) in $O(log N)$ depth, verified exact against sequential `build_trace()`.

---

## 4. The `462 → 386 → 289 → 30` Rhythmic Taxonomy (`L40`)

`tools/governed-loop/node-observatory/rhythmic_taxonomy.py` computes the taxonomy in pure integer arithmetic (`0` AST floats, `0` `ast.Div`, `0` `ast.Pow`). All `462` masks are evaluated at `c_1 = phase`, `q_in = 0`.

### 4.1 Reduction and Cluster Structure
* **Raw spectral diversity:** `462` masks -> `386` distinct 12-step raw weight vectors -> `289` distinct 24-tick dwell `d`-vectors + `30` distinct 12-tick transit `d`-vectors.
* **Dwell cluster sizes:** `{1: 202, 2: 54, 3: 16, 4: 3, 5: 3, 6: 5, 7: 4, 8: 1, 11: 1}`. There are `202` singleton dwell grooves.
* **Transit cluster sizes:** `{1: 4, 2: 1, 3: 2, 4: 1, 5: 1, 6: 3, 7: 2, 9: 2, 11: 1, 12: 2, 13: 1, 14: 1, 22: 1, 26: 1, 28: 1, 31: 1, 33: 1, 35: 1, 45: 1, 54: 1, 55: 1}`. The transit taxonomy is a compact connector alphabet; the largest classes are `5`-step words `[4, 1, 1, 3, 3]` (size `55`), `[4, 3, 1, 1, 3]` (size `54`), and `[6, 2, 2, 1, 1]` (size `45`).

### 4.2 The Seven `7-35` Diatonic Modes
| Mask | Mode (Office) | 24-Tick Dwell `d`-Vector | Dwell Cluster Size | 12-Tick Transit `d`-Vector |
| --- | --- | --- | ---: | --- |
| `2741` | Ionian (Moon) | `[4, 3, 2, 2, 2, 1, 1, 4, 2, 1, 1, 1]` | 1 | `[4, 3, 2, 2, 1]` |
| `1387` | Locrian (Saturn) | `[5, 1, 2, 3, 1, 2, 1, 1, 2, 2, 1, 3]` | 1 | `[5, 1, 2, 3, 1]` |
| `1453` | Aeolian (Jupiter) | `[4, 3, 1, 3, 2, 1, 1, 4, 1, 1, 1, 2]` | 5 | `[4, 3, 1, 2, 2]` |
| `1451` | Phrygian (Venus) | `[4, 3, 2, 3, 3, 1, 1, 1, 1, 1, 1, 3]` | 8 | `[4, 3, 1, 2, 2]` |
| `1709` | Dorian (Mercury) | `[4, 3, 1, 1, 3, 1, 1, 4, 1, 1, 1, 3]` | 7 | `[4, 3, 1, 1, 3]` |
| `1717` | Mixolydian (Mars) | `[4, 3, 2, 2, 2, 2, 1, 4, 1, 1, 1, 1]` | 5 | `[4, 3, 2, 2, 1]` |
| `2773` | Lydian (Sun) | `[4, 3, 2, 2, 1, 1, 1, 4, 1, 1, 1, 3]` | 3 | `[4, 3, 2, 2, 1]` |

* **Dwell:** `7 / 7` diatonic modes have distinct 24-tick `d`-vectors. `Ionian 2741` and `Locrian 1387` are `1`-of-`462` universal singletons.
* **Transit:** the `7` modes collapse into `4` classical archetypes: the major triangle (`Ionian`, `Mixolydian`, `Lydian` share `[4, 3, 2, 2, 1]`), the minor pair (`Aeolian`, `Phrygian` share `[4, 3, 1, 2, 2]`), the median `Dorian` (`[4, 3, 1, 1, 3]`), and `Locrian` (`[5, 1, 2, 3, 1]`, where the absent fifth at station 1 forces an early snap and raises the downbeat anchor to `5`).

### 4.3 Chiral Mirror Law
* Exactly `10` masks are achiral under `I_0(M) = M`; `452` are chiral.
* `10 / 462` masks share a dwell `d`-vector with `I_0(M)`; all `10` are the achiral masks. Thus **`0` of the `452` chiral masks collide with their inversion mirror in 24-tick dwell rhythm**. The `Q_z = Q_1^z` fifth-stack traversal is directional, making the dwell `d`-vector a chiral-orienting invariant.
* `32 / 462` masks share a transit `d`-vector with `I_0(M)`, showing that chirality separation lives mainly in the full 12-step dwell bar.

---

## 5. Five-Layer One-Way Dependency & Provenance DAG

```text
Layer 0 — Canonical & Admitted Ontology (frozen ground)
  schemas/governors.yaml (7 -> 12)
  canonical/universal-heptatonic-ledger.json + universal-network-data.json (462 masks)
  compression-namespace-guard.json (harmonic.C_H = null)
  degree-ladder-v0.1.0.md + degree_ladder.py (c_1 = phase)
        │ read-only
        ▼
Layer 1 — Bipartite Hypergraph & Quintessence Substrate (frozen inputs)
  derived/hypergraph/bipartite-inclusion-v1.json (330 P <-> 462 H, 70 bridges)
    -> mvp8_pentatonic_lookup_v1.json (5,544 lifted nodes)
  SPEC-001 §1.3 + src/fivefold/quintessence.py (4-bit register + Q_z = Q_1^z)
        │ read-only
        ▼
Layer 2 — Macro Planner & L36 Pitch Projector (frozen unadmitted overlay)
  mvp2.py gate + mvp4_symbolic_planner.py + mvp8_task_c.py (S000 routes)
  mvp8_pentatonic_q_engine.py (6be94eee…)
    -> focal kernel + snapped_to_focal (0 modal_color_pass)
    -> immutable integer trace: bars[] + microSteps[]
        │ pure copy-and-enrich, no mutation
        ▼
Layer 3 — L38 Closed-Compute Temporal Governance & L40 Taxonomy/Render Sinks
  mvp9_temporal.py (b5ffdfc6…) -> D2-A {4,3,2,1}, sum(d_i) = B_bar (24/12/10)
  rhythmic_taxonomy.py -> 462 -> 386 -> 289 -> 30 census + S_16 prefix scan
  leaf sinks only: MIDI / WAV renderers, Modality-2 FFT lenses
        │ verified by pytest + qa/*_t0 + fence_audit + landing_receipt
        ▼
Layer 4 — Append-Only Ledger & One-Way Cascade Closure
  1. provenance/DECISION_LEDGER.md (prefix-closed, payload SHAs, no self-hash)
  2. five direct sidecars + three candidate validation reports:
     fifth-space-census, twin-hub-convergence, shadow-ladder,
     pentatonic-binding-audit-closure, fivefold-engine-promotion-evidence
  3. three downstream Orrery projections:
     taxonomy-read-model -> d-tier-taxonomy-dataset; field-derivation-bundle
  4. qa/*_landing_receipt.json -> MANIFEST.json + CHECKSUMS.sha256
  5. excluded terminal reports: qa/integrated-release-validation.json (418/0 PASS)
     and qa/validation-prose-consistency.json (0 violations)
```

**Why the DAG is cycle-free:** payload code and specs never read the decision ledger; `provenance/DECISION_LEDGER.md` appends payload pins once without carrying its own digest; sidecars hash the ledger; Orrery bundles hash sidecars and their QA receipts; `MANIFEST.json` and `CHECKSUMS.sha256` bind the tracked tree while excluding the two top-level validation reports that audit them. See `docs/verification/FINGERPRINT_BLAST_RADIUS.md` for the full blast-radius table.

---

## 6. Open `L41+` (`MVP-10`) Decision Matrix

This matrix records candidate tracks for review after `L40` lands; none is authorized here.

| Track | Scope | Falsifiability Gate Fit | Open Questions |
| --- | --- | --- | --- |
| **Track A — Portable Compute Kernel** | Minimal zero-float Rust or C/WASM port of `mvp9_temporal.py` and the `S_16` bar-transfer tables; prove bit-exact parity against all `5,544` lifted nodes and JSON receipts. | Strong: exercises AST zero-float, exact closure, cross-architecture bit identity; no Layer 0–2 byte changes. | Toolchain and parity harness location; whether parity covers full traces or catalog receipts first. |
| **Track B — Observatory & Audio Expansion** | Wire `mvp9_temporal.py` into Node Observatory and `post-mvp8-architecture-and-mvp9-roadmap.md` §5.2–5.4: variable-duration degree renders, subnode metric groupings (`5/8`, `3×4`, `4×3`, `2×6`), elastic `K in {5, 6, 8, 12, 16}` phrasing, `SeamMeter` and stem Law 3 gates. | Moderate: requires fresh predeclared bets, signed ear gate, and audio evidence receipts; temporal output remains exact integers. | Rendering scope, syllable/voice coupling, and whether elastics stay read-only over frozen Layer 2. |
| **Governance Option — Spec Admission** | Promote `SEVEN-ONTOLOGY-FIVE-TELEOLOGY-V0.1.0` and/or the `L38` temporal duration law from draft to admitted observatory standard via `L31` precedent. | Documentation-only governance; preserves all frozen pins. | Whether Track A or Track B evidence should precede admission. |

---

## 7. Verification Surface and Non-Claims

Pinned by `tests/test_l40_architecture_synthesis_and_taxonomy.py`: guard block and cross-links, zero-float AST boundary for `rhythmic_taxonomy.py`, frozen upstream pins, exact `462 → 386 → 289 → 30` counts and cluster histograms, the `7-35` dwell/transit tables, the `10/452/0` chiral mirror law, the phase-0 and phase-11 coordinate totals (`36` and `41`, sum `77`), the `462`-mask `q_in = 0` fixed point, the `852`-node Tier-2 sensitivity count, and exact `S_16` prefix-scan and random-access start-tick parity.

**Non-claims.** This synthesis admits nothing, clears no release gate, changes no runtime or canonical topology, and leaves `harmonic.C_H` unresolved (`value: null`). All photonic and harmonic names are authored structural correspondence only.
