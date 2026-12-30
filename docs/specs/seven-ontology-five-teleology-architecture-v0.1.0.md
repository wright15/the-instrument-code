# The 7-Ontology & 5-Teleology Architecture — Photonic Quantization, Temporal Governance, and Closed-Compute Closure

- **Spec ID:** `SEVEN-ONTOLOGY-FIVE-TELEOLOGY-V0.1.0`
- **Document Class:** Architectural & philosophical specification (`docs/specs/`)
- **Version:** `0.1.0`
- **Status:** DRAFT (proposed synthesis record). This document is manifest-bound documentation only; it makes no admission, appends no decision-ledger entry, changes no runtime behavior, formulates no `harmonic.C_H`, and claims no physical quantity or causal effect.
- **Grounded In:** L36 (`51ac1ef`, strict focal-kernel snapping), L37 (`d75220a1`, `DOC-CH-INVARIANT-RECORD`), and L38 (`9f63ab5`, `MVP-9-TEMPORAL-GOVERNANCE`).
- **Primary Repository Surfaces:** `tools/governed-loop/node-observatory/degree_ladder.py`, `tools/governed-loop/node-observatory/mvp9_temporal.py`, `src/fivefold/quintessence.py`, `tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py`, `schemas/governors.yaml`, `docs/ARCHITECTURAL_BLUEPRINT.md`, `docs/specs/degree-ladder-v0.1.0.md`, `docs/specs/fivefold_constructs_engine_spec.md`, `docs/specs/fivefold-court-engagement-correspondence-v0.1.0.md`, and `docs/analysis/ch-invariant-and-phase-moment-prework.md`.
- **Hard Guard Constraints:** `harmonic.C_H = null` (`globalCHNull: true`); zero floating-point literals in all symbolic governance modules; zero true-division (`/`) and zero exponentiation (`**`) operations in the symbolic closed-compute modules (`quintessence.py`, `degree_ladder.py`, `mvp9_temporal.py`) and in all projection/governance execution paths of the Q engine.
- **Guard Block:**

```json
{"specId":"SEVEN-ONTOLOGY-FIVE-TELEOLOGY-V0.1.0","layer":"SPEC-001 §1.3 overlay dynamics + closed-compute integer temporal governance synthesis","causationClaim":false,"physicalQuantityClaim":false,"tierClassifier":false,"globalCHNull":true,"gov517_correspondence_claimed":false,"bipartiteEvidenceStatus":"planning_evidence","bipartiteAdmissionEffect":"none","bipartiteGraphScope":"detached_audit_only","qEngineAdmitted":false,"temporalEngineAdmitted":false,"specStatus":"draft_proposed","llmCalls":0}
```

**Reading discipline.** This synthesis distinguishes three claim classes used across the repository: (i) landed machine-verified structural facts of the governed-loop tooling and admitted records; (ii) authored structural correspondences (for example the photonic and elemental vocabularies), which carry `physicalQuantityClaim: false` and `causationClaim: false`; and (iii) proposed synthesis language, which carries no admission. The global harmonic compression namespace `harmonic.C_H` remains unresolved (`value: null`) per `seven-governors-harmonic-invariants-v0.1.0/canonical/compression-namespace-guard.json`.

---

## 1. Executive Thesis: From Harmonic Debugger to Executable Ontology–Teleology Engine

At first glance, this repository appears to be a harmonic debugger and generative music engine. With the landing of **L36** (strict focal-kernel snapping) and **L38** (`mvp9_temporal.py`, pure-integer temporal governance), the system has crossed an architectural threshold: the governed-loop observatory is now a **deterministic, float-free spatiotemporal state machine** in which the framework's philosophical categories—*what exists* (Ontology) and *how it moves toward resolution* (Teleology)—are directly executable and formally verifiable as observatory records.

The framework is built upon an exact, asymmetric structural split already distinguished in `docs/ARCHITECTURAL_BLUEPRINT.md` (`:16-23`):

* **Ontology is the 7 (Expanding to the 12):** The stationary ground of *being*—the complete, quantized state space of what can exist.
* **Teleology is the 5 (4 Classical Elements + Quintessence, with $+/-$ Polarity):** The active, directional attractor—the operator that exerts pull, establishes polarity, and converts structural tension into rhythmic momentum.

Rather than bolting continuous time or ad-hoc musical heuristics onto a pitch table, both pitch space ($\mathbb{Z}_{12}$) and time space ($\mathbb{Z}_{24} / \mathbb{Z}_{12}$) are governed by closed integer rings. Every ontological state carries an intrinsic, transposition-invariant temporal signature, and every teleological pull is mathematically conserved inside the bar.

---

## 2. Ontology: The Seven Governors Expanding to the Twelve

In the classical foundation of this framework, **Ontology** answers the question: *What is the complete, fixed-point universe of states?*

### 2.1 The Classical 7-to-12 Expansion

The ontological fixed point is defined by the **Seven Governors** (`schemas/governors.yaml`), which divide structurally by polarity into two distinct classes:

1. **Two Monopolar Luminaries (2 × 1 = 2):** The **Sun** and the **Moon**. Each expresses a single, undivided domicile (`type: monopolar_luminary`: Leo and Cancer).
2. **Five Bipolar Governors (5 × 2 = 10):** **Mars, Venus, Saturn, Jupiter, and Mercury**. Each governor expresses a dual polarity—two distinct domiciles (for example, Mars expressing through both Aries and Scorpio; `type: bipolar_engine_governor`).

Together, the Seven Governors expand identically into the **12-fold Zodiac** (`docs/ARCHITECTURAL_BLUEPRINT.md` Part 3):

$$(2 \times 1) + (5 \times 2) = 12$$

This is not merely symbolic; it is the exact combinatorial geometry of the repository's pitch-class universe.

### 2.2 The Computational Mapping (`degree_ladder.py` & $\mathbb{Z}_{12}$)

In the codebase, this 7-to-12 ontological expansion is implemented as the **phase-rooted heptatonic container** lifted across the 12-tone chromatic ring:

* **The 7-Degree Container (`c_1..c_7`):** Implemented in `tools/governed-loop/node-observatory/degree_ladder.py` (`container_from_row`) and mirrored in `mvp9_temporal.py` (`container_from_pcs`). Every valid ontological state is a 7-pitch-class container rooted at its active phase (`c_1 = phase`), assigning every pitch class an exact phase-rooted degree $d \in \{1, 2, 3, 4, 5, 6, 7\}$.
* **The 12-Phase Ring ($\mathbb{Z}_{12}$):** Across the `462` valid heptatonic masks in the census, lifting each 7-degree container across all `12` chromatic phases (`p = 0..11`) generates the complete ontological state space:

$$462 \text{ masks} \times 12 \text{ phases} = 5,544 \text{ lifted nodes}$$

of which `3,696` are governed (`840` anchor + `2,856` satellite) and `1,848` are boundary.

* **Ontological Conservation Laws:** The landing record `docs/analysis/ch-invariant-and-phase-moment-prework.md` §1 (L37) establishes exact integer coordinate identities on the 5,544 lifted nodes:
  * the wrap-count step law `pcSum(T_p(M)) = pcSum(T_0(M)) + 7p - 12w(M, p)` (zero failures on all 5,544 lifted nodes);
  * the full-cycle checksum `sum over p in 0..11 of pcSum(T_p(M)) = 7 * 66 = 462` (zero mismatches on all 462 masks);
  * the `77` inversion-reflection pairing `pcSum(T_p(M)) + pcSum(T_(11-p)(I0(M))) = 77` (zero failures on all 5,544 lifted nodes), with phase-0 endpoint mean `36` and phase-11 endpoint mean `41` (`36 + 41 = 77`).

> **Precision note (L37 boundary).** The `462` full-cycle sum is a checksum identity that holds for any rooted seven-note subset of the 12 pitch classes; the `77` reflection pairing requires pitch-class inversion and is defined on register position around the pitch-class circle. These identities conserve coordinate placement under transposition and inversion; they are not a transposition-invariant harmonic scalar and do not formulate `harmonic.C_H` (`docs/analysis/ch-invariant-and-phase-moment-prework.md` §1.7, §2.1). Likewise, $\mathbb{Z}_{12}$ modular pitch closure and continuous pure-ratio drift remain distinct events (SPEC-001 §2.1 precision rule).

---

## 3. Teleology: The Fivefold Attractor (4 Elements + Quintessence)

If Ontology defines *what exists*, **Teleology** answers the question: *Where does the system want to go, and with what force?*

### 3.1 The Classical 4 + 1 Polarized Structure

In this framework, Teleology is governed by the **Five**:

* **The Four Classical Elements:** Fire, Earth, Air, and Water—representing the four active modes of motion, density, and structural role. In the canonical 4-bit engagement register (`src/fivefold/quintessence.py`, `docs/ARCHITECTURAL_BLUEPRINT.md` Part 2, `docs/specs/fivefold-court-engagement-correspondence-v0.1.0.md`), these are the four binary axes: Mars/Fire (`b3`), Jupiter/Air (`b2`), Venus/Water (`b1`), and Saturn/Earth (`b0`), each with External (`0`, keep) and Internal (`1`, sharpen) polarity.
* **Quintessence (The Fifth):** The unifying focal center (`src/fivefold/quintessence.py`, `SPEC-001` §1.3) that binds the four elements into a coherent attractor. Quintessence is not a fifth register bit or a fifth Court position: it is the transition law `Q_z = Q_1^z` operating on the 16-state engagement substrate, with the 12-station fifth-stack traversal cycle and 4-state still set.

Crucially, **directionality and polarity** are built directly into the fivefold teleology. The 5-fold kernel (`5-35` pentatonic focal set / generative window) is smaller than the 7-degree ontological container, so embedding the 5 inside the 7 immediately creates a **potential difference**: five degrees belong to the focal kernel (resolved/anchored), while two outer degrees lie outside it (excited/unstable).

> **Epistemic fence.** The Q engine (`tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py`), `src/fivefold/quintessence.py`, and `SPEC-001` §1.3 remain unadmitted as canonical runtime, and `SPEC-001` §6(4) overlay correspondence remains gated. The governed-loop temporal layer reads Q-engine traces without modifying the Q engine.

### 3.2 How the 5 Acts Upon the 7 (L36 & L38)

This potential difference is the engine's sole source of motion, operating across two coupled domains:

1. **In Pitch Space (L36 — `mvp8_pentatonic_q_engine.py`):** When the Q-engine's orbit visits a non-focal degree of the 7-degree ontological container, the 5-fold teleological kernel pulls it inward via `snapped_to_focal`. Legacy `modal_color_pass` emissions are identically zero post-L36 (`L36` K2/K5 records); the melody stays strictly bound to the focal kernel while retaining the *memory* of the snap in `governanceAction`.
2. **In Time Space (L38 — `mvp9_temporal.py`):** Before L38, time was an external, uniform conveyor belt (`MICRO_STEP_MS = 300`). Under L38, the 5-fold teleology directly modulates the local clock via the **4-tier integer duration law (`D2-A`)**, converting harmonic tension into rhythmic momentum.

---

## 4. The Photonic & Log-Geometric Hinge (`B2` & Tension-to-Time)

A central insight of this architecture is how it bridges discrete integer algebra with continuous physical acoustics and photonic principles—without ever introducing floating-point drift or an unverified global constant (`harmonic.C_H = null`).

### 4.1 The Log-Geometric Principle (`B2`)

Continuous frequency ratios (and photonic energy relations, $E = h\nu$) are multiplicative and never close on themselves in finite steps. The **`B2` log-geometric dual** projects multiplicative frequency space onto an additive, closed integer lattice ($\mathbb{Z}_{12}$).

Because `CONSTRUCTS` (`quintessence.py` + `B2`) operates in log-frequency space, **quantized energy levels** emerge naturally as fixed-point integer addresses. The system does not need a floating-point `harmonic.C_H` constant to maintain coherence; exact integer closure does the work. L37 records the boundary-conditioned diagnostic readouts for this dual (`docs/analysis/ch-invariant-and-phase-moment-prework.md` §2.2): the additive 12-TET frequency aggregate is refuted as a convergence invariant, while the multiplicative step law and logarithmic dual hold within stated diagnostic precision. In this specification those photonic terms are **authored structural correspondences** (`physicalQuantityClaim: false`), not physical identities.

### 4.2 Photonic Emission as Temporal Pacing (L38 `D2-A`)

When an ontological state in the 7-degree container sits outside the 5-fold teleological kernel—or occupies the high-pull leading degree (`7`)—it behaves analogously to an **excited photonic state**:

* **High Tension $\rightarrow$ High Event Rate ($\nu \uparrow$, Period $T \downarrow$):** Snapping from an outer ontological degree back into the 5-fold kernel (`governanceAction == "snapped_to_focal"`) or sounding degree `7` triggers **Tier 4 (`w_i = 1` tick = `150 ms`)**. The period compresses, accelerating briskly forward like a discrete emission.
* **Resolution $\rightarrow$ Low Event Rate ($\nu \downarrow$, Period $T \uparrow$):** Landing directly on the phase root (`c_1 = phase`, degree `1`) triggers **Tier 1 (`w_i = 4` ticks = `600 ms`)**. Kinetic momentum converts back into rest and agogic gravity.

#### The Endorsed 4-Tier Integer Duration Law (`D2-A`)

At the pinned base tick quantum of $\Delta t_{\text{tick}} = 150\text{ ms}$ (`120` MIDI ticks at `100 BPM` / `480 TPQ`, an exact 16th note):

| Tier | Label | Trigger Condition (`c_1 = phase`) | Raw Weight ($w_i$) | Base Duration | Teleological Role |
| --- | --- | --- | --- | --- | --- |
| **Tier 1** | `focal_anchor` | Direct/initiated step, `emitted_degree == 1` | `4` | `600 ms` (`480` MIDI ticks) | Downbeat gravity, full resolution |
| **Tier 2** | `structural_pillar` | Direct/initiated step, `emitted_degree in {4, 5}` | `3` | `450 ms` (`360` MIDI ticks) | Fourth/fifth structural support |
| **Tier 3** | `interior_step` | Direct/initiated step, `emitted_degree in {2, 3, 6}` | `2` | `300 ms` (`240` MIDI ticks) | Standard interior orbit traversal |
| **Tier 4** | `leading_passing_tension` | `governanceAction == "snapped_to_focal"` OR `emitted_degree == 7` | `1` | `150 ms` (`120` MIDI ticks) | High-pull pickup / photonic snap |

Tier precedence in `mvp9_temporal.py:classify_step` is: (1) `governanceAction == "snapped_to_focal"` or `emitted_degree == 7` maps to Tier 4; (2) `emitted_degree == 1` maps to Tier 1; (3) `emitted_degree in {4, 5}` maps to Tier 2; (4) `emitted_degree in {2, 3, 6}` maps to Tier 3.

### 4.3 Hard Bar-Budget Conservation (Zero-Sum Agogic Gravity)

Every bar is bound by an exact integer tick budget $B_{\text{bar}}$:

* **Dwell Bar ($K = 12$ steps):** $B_{\text{dwell}} = 24$ ticks (`3,600 ms`, `2,880` MIDI ticks).
* **Canonical Transit Bar ($K = 5$ steps):** $B_{\text{transit}} = 12$ ticks (`1,800 ms`, $\mathbb{Z}_{12}$-closed; legacy `10`-tick / `1,500 ms` mode also supported).
* **Piecewise budget law (`mvp9_temporal.py:bar_budget_ticks`):** in `z12`/`canonical` modes, short transit bars (`K <= 5`) take the `12`-tick canonical budget, while dwell-class bars (`K >= 6`) take `2K` ticks (`12` ticks at `K = 6`, `24` ticks at `K = 12`, `32` ticks at `K = 16`). In `legacy` mode, `B_bar = 2K` for every `K`, giving `10` ticks at `K = 5`.

To map raw weights $w_1, \dots, w_N$ onto $B_{\text{bar}}$ with **zero floats**, `normalize_bar_durations` reserves `1` minimum tick per step ($B_{\text{rem}} = B_{\text{bar}} - N$), allocates integer floor shares proportional to $u_i = w_i - 1$, and distributes the exact integer remainder $R$ by priority key `(-w_i, i)` (focal anchors first, tie-broken by earliest metric index).

**Worked Example (`2741@0`, Ionian Dwell Bar, $B_{\text{dwell}} = 24$):**

* Raw `D2-A` weights (`tests/test_mvp9_temporal_governance.py:116-127`): `[4, 3, 2, 2, 2, 1, 1, 4, 2, 2, 1, 1]`
* Normalized integer ticks (`d`-vector): `[4, 3, 2, 2, 2, 1, 1, 4, 2, 1, 1, 1]` ($\sum d_i = 24$)

Notice the emergent musicality: because time is a zero-sum budget inside the bar, giving full weight to the focal anchors (`4`) mechanically compresses the tail into a crisp three-step pickup (`1, 1, 1`) that launches straight into `tick 0` of the next bar—producing natural agogic phrasing with zero floating-point rubato and zero cumulative drift.

---

## 5. Unified Architectural Matrix

| Dimension | **Ontology: The 7 ($\rightarrow$ 12)** | **Teleology: The 5 (4 Elements + Quintessence)** |
| --- | --- | --- |
| **Philosophical Role** | **Being / Ground** — Stationary quantized state space | **Direction / Purpose** — Polarized attractor ($+/-$) and motion |
| **Classical Structure** | 7 Governors: 2 monopolar luminaries (Sun, Moon) + 5 bipolar governors (Mars, Venus, Saturn, Jupiter, Mercury) $\rightarrow$ 12 Zodiac | 4 Classical Elements + Quintessence (5th unifying center) with intrinsic $+/-$ polarity |
| **Primary Repo Surface** | `degree_ladder.py` (`c_1..c_7`), `Z_12` phase ring, `462`-mask census | `src/fivefold/quintessence.py`, `mvp8_pentatonic_q_engine.py` (L36), `mvp9_temporal.py` (L38) |
| **State / Operator Space** | `5,544` lifted nodes (`462 × 12`), phase-rooted at `c_1 = phase` | 5-fold focal kernel, `snapped_to_focal` pull, 4-tier `{4, 3, 2, 1}` duration law |
| **Photonic & Log Role** | Complete quantized state lattice & 12-fold symmetry ring | Log-geometric hinge (`B2`), active emission/transition, wavelength-to-tick pacing |
| **Conservation Law** | Mod-12 pitch closure (`77` reflection sum, `462` cycle checksum) | Exact integer bar closure ($\sum_{i=1}^N d_i = B_{\text{bar}}$; `0` tick drift) |

---

## 6. Closed-Compute & Verification Invariants

Because both the 7-to-12 Ontology and the 5-fold Teleology execute exclusively over closed integer rings, the framework acquires strict computational properties that floating-point audio/music systems cannot guarantee:

1. **Zero-Float / Zero-Division Purity:** Verified via AST inspection (`tests/test_mvp9_temporal_governance.py:87-99` and `tests/test_seven_ontology_five_teleology_spec.py`):
   * `quintessence.py`, `degree_ladder.py`, and `mvp9_temporal.py` each contain `0` float literals, `0` true-division (`/`) nodes, and `0` exponentiation (`**`) nodes.
   * `mvp8_pentatonic_q_engine.py` contains `0` float literals across the module, `0` `Div`/`Pow` nodes across all focal-resolution, base-projection, snapping, initiation, projection, micro-bar, trace, and orchestration paths, and isolates its only two diagnostic rate divisions (`focal_hits / len(micro)`, `structural_hits / len(structural)`) inside `PentatonicEngine.summarize()`.
   * All L38 JSON receipts are verified float-free (`find_floats == []`).
2. **Exhaustive Lattice Phase Invariance:** Across all `462 × 12 = 5,544` lifted nodes, both the focal classification and the normalized temporal `d`-vector are 100% invariant across all 12 transpositions (`0` invariance failures, `0` bar-closure failures across `11,088` evaluated bars). Every mask now carries a canonical, transposition-invariant rhythmic fingerprint.
3. **Cross-Architecture Bit-Exactness:** Eliminating IEEE 754 floating-point math eliminates rounding drift across x86, ARM, WebAssembly, and GPU targets. A given seed and container walk produces byte-identical JSON, MIDI, and WAV digests everywhere.
4. **Bare-Metal & Parallel Compute Portability:**
   * **Zero-FPU / Hardware:** Runnable on microcontrollers (e.g., ARM Cortex-M0), Eurorack DSPs, or FPGA fabric using only integer adders, comparators, and small lookup tables.
   * **Random-Access GPU Evaluation:** Because every bar closes on an exact canonical tick budget (`24` or `12`), bar $N$ can be evaluated directly without simulating bars $1 \dots N-1$, enabling massively parallel trajectory search.
   * **Lockstep Distributed Playback:** Clients only need to exchange tiny integer state deltas (mask, phase, step index, budget) to stay in sample-accurate lockstep with zero clock drift.

With both axes locked to closed integer rings ($\mathbb{Z}_{12}$ for pitch ontology, $\mathbb{Z}_{24}/\mathbb{Z}_{12}$ for temporal teleology), the repository functions simultaneously as a **formal verification debugger**, a **generative harmonic-temporal instrument**, and a **portable, verifiable compute kernel**. Any future ontological category or teleological rule proposed on top of this stack is immediately falsifiable: if it breaks `77`/`462` pitch conservation, `c_1 = phase` invariance, or $\sum d_i = B_{\text{bar}}$ temporal closure, the engine fails closed.

---

## 7. Verification Surface (Manifest-Bound Draft)

This draft is bound by `tests/test_seven_ontology_five_teleology_spec.py`, which pins the guard block, the 7-to-12 governor expansion, the 5,544 lifted lattice and L37 conservation identities, the 5-on-7 focal snap, the `D2-A` law and `2741@0` worked example, the piecewise bar-budget rule, the AST zero-float/zero-division boundary, and random-access bar closure.

**Non-claims.** This record admits nothing, clears no release gate, mutates no canonical topology, Court runtime, Neo4j projection, or policy, and leaves `harmonic.C_H` unresolved (`value: null`). The photonic and elemental language is authored correspondence and proposed synthesis only.
