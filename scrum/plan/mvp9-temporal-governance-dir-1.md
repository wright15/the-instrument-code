# DIRECTIVE MVP-9-TEMPORAL-GOVERNANCE-DIR-1 (rev 1 — ENDORSED)

**Status: ENDORSED.** Drafted 2026-12-01 on top of **L37**
(`d75220a19c228dab8f5c6e3f815d22ca24c544f9`); D1–D6, checks M1–M4, and the
4-tier integer duration table confirmed by the Planning Seat (Erick),
2026-12-01. Designation `MVP-9` (landing `L38`) is adopted.

**Base fixed point (SHA-256 pins verified at T0).** L37 head
`d75220a19c228dab8f5c6e3f815d22ca24c544f9` (`main`, `origin/main`, and the
review branch aligned); decision ledger SHA-256 `85327884daf6bef6de8e16247da7a217c98f0b370349877fe0bad201e037f4b9` (`474,072` B / `4,662` lines); release validation `418/0 PASS`. Review branch `mvp9-temporal-governance`, one commit, no push, no tag.

## §1 Objective and architectural principle

`CONSTRUCTS` (`L35`–`L37`) discretized continuous pitch space into a closed,
zero-drift `462`-mask / `5,544`-node integer lattice addressed with
`c_1 = phase`. `MVP-9` (`GOVERNS`) applies the same discipline to time:

* **Zero floats in the symbolic temporal law.** Step durations, bar budgets,
  and metric subdivisions are exact positive integers (integer tick counts).
* **Exact bar closure.** Every bar or phrase closes with
  `sum(d_i) = B_bar` and zero accumulated drift.
* **Phase-rooted addressing is mandatory.** Every degree reference in the
  duration law addresses the node's rooted container with `c_1 = phase`;
  unrooted `min(s)` sorting is forbidden.
* **Decoupled from `harmonic.C_H`.** The global guard remains `null`
  (`globalCHNull: true`); no coordinate mean (`36/41`) or tier score enters
  the temporal rules as a scalar selector.

## §2 Re-authored section 5.1 (replacing `modal_color_pass`)

After L36's strict focal snap (`51ac1ef`), `modal_color_pass` emissions are
identically zero; the legacy tail-color duration row is inapplicable (L37
`docs/analysis/ch-invariant-and-phase-moment-prework.md` section 3). MVP-9
re-authors the duration law over the landed governance actions and
phase-rooted emitted degrees.

**Base tick quantum:** `150 ms` (`120` MIDI ticks at `100 BPM`, `480` ticks
per quarter). Dwell bars use `B_dwell = 24` ticks (`3,600 ms`, `K = 12`);
the canonical `Z_12`-closed transit budget is `B_transit = 12` ticks
(`1,800 ms`, `K = 5`), with `B_transit = 10` ticks (`1,500 ms`) supported as
an explicit legacy-parity parameter.

| Event / step classification (phase-rooted `c_1 = phase`) | Discrete structural trigger | Integer weight `w_i` (base ticks) |
|---|---|---|
| Focal anchor / cadential resolution | remaining steps with `emitted_degree == 1` (phase root) | `4` |
| Primary structural pillar | remaining steps with `emitted_degree in {4, 5}` | `3` |
| Interior diatonic / orbit-station step | remaining steps with `emitted_degree in {2, 3, 6}` | `2` |
| Leading / passing tension step (replaces `modal_color_pass`) | `governanceAction == "snapped_to_focal"` or `emitted_degree == 7` | `1` |

**Exact bar-closure and normalization rule (zero drift).** Given `N` events
in a bar with integer weights `w_1..w_N` in `{1, 2, 3, 4}` and budget
`B_bar >= N`, the d-vector is a pure-integer min-1 floor allocation with
deterministic remainder priority (focal anchor > pillar > interior > leading,
tie-broken by earliest metric index). Every event receives `d_i >= 1`,
`sum(d_i) = B_bar` exactly, and the schedule is `startTick_0 = 0`,
`startTick_i = sum(d_1..d_{i-1})`. No floating-point rounding exists
anywhere in the law.

## §3 Deliverables and tasks

**T0 — base verification and lock.** Verify the L37 pins, the unchanged
guards, and the base release verdict; freeze M1–M4 and the duration table in
`tools/governed-loop/node-observatory/mvp9_predeclared_bets.json` and
`qa/mvp9_t0_receipt.json` before any code change.

**Task A — specification and section 5.1 re-authoring.** Land this directive
and replace the obsolete `modal_color_pass` duration row in
`scrum/plan/post-mvp8-architecture-and-mvp9-roadmap.md` section 5.1 with the
table above, including the exact closure rule.

**Task B — deterministic integer temporal engine and verification.**
Implement `tools/governed-loop/node-observatory/mvp9_temporal.py` in pure
integer arithmetic (zero `float` literals or operations) and the regression
suite `tests/test_mvp9_temporal_governance.py`. Verify all checks over the
full lattice:

* **M1:** `sum(d_i) = B_bar` on 100% of generated bars/phrases, `d_i >= 1`,
  zero drift; zero floats in the engine (AST scan) and symbolic receipts.
* **M2:** for every one of the `462` masks, weight and duration vectors are
  identical across all 12 phases (`5,544` lifted nodes) under `c_1 = phase`.
* **M3:** zero active `modal_color_pass` duration rows in the re-authored
  specification or the engine; zero `modal_color_pass` emissions in traces.
* **M4:** the locked guards and pins are unchanged; the eight fences pass;
  consecutive runs are byte-identical (JSON, MIDI, WAV, event stream).

**Task C — closure, cascade, and landing.** Render deterministic two-pass
reference fixtures in scratch (ear gate `PENDING_HUMAN`), append the L38
entry to `provenance/DECISION_LEDGER.md` preserving the L37 prefix, run the
11-file ledger-binding cascade, stabilize `MANIFEST.json` and
`CHECKSUMS.sha256`, and close with release validation and prose consistency.

## §4 Predeclared checks

| Check | Requirement | Failure condition |
|---|---|---|
| **M1 — Zero-float and bar-closure law** | integer-only duration engine; `sum(d_i) = B_bar` on every bar; `d_i >= 1` | any float; any bar sum mismatch |
| **M2 — Phase-rooted invariance (`462 x 12`)** | identical d-vectors across all 12 phases for every mask | any phase drift on any mask |
| **M3 — Legacy `modal_color_pass` retired** | specification and engine use the 4-tier integer table; zero active legacy rows | residual legacy dependency |
| **M4 — Guard and fence preservation** | guard `74aa4024...`, Q engine `6be94eee...`, `quintessence.py` `eefd7e1e...`, `SPEC-001` `55eb1779...`, degree ladder `7c3c403c...` unchanged; eight fences pass; two-pass determinism | any mutation or run variance |

## §5 Decisions (endorsed)

| # | Decision | Status |
|---|---|---|
| D1 | Base L37 (`d75220a1`); review branch `mvp9-temporal-governance`; single commit; no push; no tag | CONFIRMED |
| D2 | D2-A action-aware replacement: `snapped_to_focal` or `emitted_degree == 7` maps to `w = 1`; remaining steps map `1 -> 4`, `4\|5 -> 3`, `2\|3\|6 -> 2` | CONFIRMED |
| D3 | Tick `150 ms`; `B_dwell = 24` (`3,600 ms`); canonical `B_transit = 12` (`1,800 ms`); explicit legacy `B_transit = 10` (`1,500 ms`); min-1 floor + remainder priority `(-w_i, i)` | CONFIRMED |
| D4 | `harmonic.C_H = null`; guard file untouched; no scalar tier or coordinate selector | CONFIRMED |
| D5 | Full 11-file ledger-binding cascade plus manifest and checksums; release closes `418/0` | CONFIRMED |
| D6 | (a) `main` already aligned at `d75220a1`; (b) two-pass reference fixtures with `PENDING_HUMAN` ear gate before `main` merge; (c) sanction the two frozen L36 prose files in the prose-consistency script so the check returns zero violations without altering L36 bytes | CONFIRMED |

## §6 Fences

1. No Roman-numeral-led labels; degree, stride, shape, and containment
   vocabulary throughout.
2. No weights or `C_H` constants added to the ontology or the degree ladder.
3. Zero symbolic floats; integer-only temporal arithmetic with bounded
   acoustic diagnostics only.
4. `harmonic.C_H` remains `null`; the five guard flags are unchanged.
5. The Q engine, `quintessence.py`, and `SPEC-001` section 1.3 are
   byte-identical and unadmitted; `mvp8_pentatonic_q_engine.py` is untouched.
6. Hypothesis and choice tags are preserved; no formally admitted claims.
7. Zero LLM calls; deterministic execution.
8. Degrees 1–7 and stride; single commit on the review branch; no push, no tag.
