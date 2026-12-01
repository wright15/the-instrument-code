# CH-Invariant and Phase-Moment Prework Analysis

**Designation:** `DOC-CH-INVARIANT-RECORD` (L37, documentation-only record).
**Directive:** `DOC-CH-INVARIANT-RECORD-DIR-1` rev 1, endorsed 2026-12-01 (D1–D5 confirmed by the Planning Seat).
**Status:** planning evidence and analytical reference. This document makes no admission, no runtime change, no weight change, and no `harmonic.C_H` claim.

**Base fixed point:** L36 `51ac1efecdc7b33b3ec87190cf324cfedbe8354d` (`main` and `origin/main` aligned; one commit off L35 `d724de62c1675cb0062f199f0bf80d6fb823a047`); `MANIFEST.json` `b8245540…` (`2,089` files / `305,985,014` B); `CHECKSUMS.sha256` `7323a6cc…`; decision ledger `4665b780…` (`4,653` lines).

**Provenance inputs (verified at T0, read-only):**

| Scratch artifact | SHA-256 |
|---|---|
| `task-0/ch_invariant_task_0_receipt.json` | `9de35161675a6e30bfb57ba20051a35eeee2d94f3490086815a276476ffee776` |
| `task-a/ch_invariant_task_a_receipt.json` | `d49bb824bd375cee4460b914fa37c4c8c2549fcdd536ddfdfb5a4f5d8c2a1e3d` |
| `task-a/reproduction/run_1.json` = `run_2.json` | `f12f2faadc6febe1d336cfaa02bd42168daa97ab235e53dfffbb37e687524cc4` |
| `task-b/ch_invariant_task_b_receipt.json` | `bec238866ef1529a8772b945c85135260794cd939148f91edd97d81a18b97181` |
| `task-c/ch_invariant_fence_audit.json` | `95ab118f9156bea4dc12f9b501f6ea81cd4d61b3f605fd11adfe1c73a4d01e67` |
| `task-c/ch-invariant-prework-note.md` | `36f7f995c93612f3e740ed96b6727149f2ca18e5d3ae9cf584c100c359915281` |

T0 receipt: `qa/doc_ch_invariant_t0_receipt.json` (`219b3c64cb92d176088a6d8fc8cff10f8f06189e32059b96d67857776069e9fb`).

**Classification rule.** Findings below are limited to *valid algebraic relationship* or *observed pattern*. There are zero *formally admitted claims*. m1 bands are a stated hypothesis; the character score is a stated choice; roughness is not measured (stated hypothesis only, no readout). The photonic `E = h nu` block is an external boundary-conditioned diagnostic measurement, not an identity and not a physical claim.

## 1. Coordinate conservation law

### 1.1 Objects and notation

Let `M` be a rooted seven-note pitch-class mask (all 462 census masks contain pitch class 0 exactly once). Let `T_p(M)` be its lift at phase `p` in `0..11`. Let `pcSum(X)` be the integer sum of the pitch classes of set `X`, and let `w(M,p)` be the wrap count, the number of pitch classes `pc` in `M` with `pc + p >= 12`.

### 1.2 Exact wrap-count step law

For every census mask `M` and every phase `p`:

```text
pcSum(T_p(M)) = pcSum(T_0(M)) + 7p - 12 w(M,p)
```

The identity was evaluated on all 5,544 lifted nodes with zero failures. Because every census mask has exactly one pitch class 0, the phase-11 wrap count is always 6, so every mask gains exactly +5 from phase 0 to phase 11. This is a coordinate identity on `CONSTRUCTS` pitch-class geometry; it is not a physical mass, energy, or thermodynamic claim.

### 1.3 Full-cycle sum

For every census mask, the twelve lifted values sum to 462:

```text
sum over p in 0..11 of pcSum(T_p(M)) = 7 * 66 = 462
```

The full-cycle sum was evaluated on all 462 masks with zero mismatches. It is a checksum identity: it holds for any rooted seven-note subset of the twelve pitch classes and therefore carries no orbit-constraining power.

### 1.4 Orbit endpoints 36 and 41

Across the ten governed orbits, the phase-0 mean of `pcSum` is exactly 36 and the phase-11 mean is exactly 41:

```text
mean over p=0  of pcSum = 36
mean over p=11 of pcSum = 41
36 + 41 = 77
```

All ten orbits satisfy each endpoint exactly. The sum 77 is the orbit-level reflection value. The 36/41 pair records register position around the pitch-class circle; it is not a transposition-invariant harmonic scalar.

### 1.5 Inversion reflection pairing

Let `I0(M)` be the pitch-class mirror of `M` under `x -> (-x) mod 12`. For every mask and every phase pair `(p, 11-p)`:

```text
pcSum(T_p(M)) + pcSum(T_(11-p)(I0(M))) = 77
```

This identity was evaluated on all 5,544 nodes with zero failures; the 60 orbit-level phase pairs also sum to 77 exactly. The pairing requires the inversion. Reflection without inversion fails on 2,086 of the 2,310 chiral phase-pair evaluations, and the ten achiral masks are the only masks for which the un-inverted pair sums to 77.

### 1.6 The 41@0 and 37@11 poles

The exact pole sets are:

- 23 masks have `pcSum = 41` at phase 0; their inversion partners have `pcSum = 36` at phase 11 (`41 + 36 = 77`).
- 25 masks have `pcSum = 37` at phase 11; their inversion partners have `pcSum = 40` at phase 0 (`40 + 37 = 77`).
- The direct pairing `41 + 37 = 78` is arithmetically invalid and is rejected.
- Every census mask gains exactly +5 at phase 11, so a node with 41 at phase 0 has 46 at phase 11. No node is 41 at phase 0 and 37 at phase 11 simultaneously.
- Suffix coincidence, recorded for completeness: the node `2237@11` ends in `37` and has `pcSum = 37` at phase 11. No suffix node ending in `41` has `pcSum = 41` at phase 0. Suffix identities are chord identities, not the numerals themselves.

The correct readings are therefore `41@0 <-> 36@11` and `40@0 <-> 37@11` under pitch-class inversion. This is a *valid algebraic relationship*. The earlier standalone literal tokens `41@0` and `37@11` do not exist as scripts on disk and were not reconstructed.

### 1.7 Classification

The step law, the full-cycle sum, the orbit endpoints, and the inversion pairing are exact integer or rational identities. They are classified as *valid algebraic relationship* (`CONSTRUCTS` coordinate geometry), establishing pitch-class-sum conservation under transposition and inversion. No admission follows.

## 2. Architectural boundary between coordinate symmetry and harmonic.C_H

### 2.1 Why coordinate sums do not collapse into a harmonic scalar

The coordinate sums `36` and `41` (with sum 77), the full-cycle sum 462, and the inversion pairing 77 are all defined on pitch-class position. They track register placement around the 0–11 circle. A harmonic coordinate that could serve as a global aggregate must remain invariant under phase transposition and must separate structural classes without collapsing them. The located evidence shows that the phase-moment family does neither: its values change by design under transposition and inversion, and its averages are constant for every seven-note mask.

### 2.2 The photonic diagnostic does not supply the missing scalar

The `E = h nu` block was executed as an external boundary-conditioned diagnostic. The additive 12-TET frequency aggregate is refuted as a convergence invariant: the minimum cross-orbit spread is 15.2277001870616 Hz against a declared tolerance of 1e-9 Hz. The multiplicative step law holds on all 5,544 nodes with maximum residual 4.547473508864641e-13 Hz, and the logarithmic dual holds with maximum deviation 7.105427357601002e-15; both are within the declared diagnostic precision bounds. These are measurement readouts, not algebraic identities, and they do not define a transposition-invariant harmonic coordinate.

### 2.3 Scoped `q_v1` projection (`W_A012`)

The `q_v1` triadic projection is exact but local:

- It is defined only on the six `q_v1` triad signatures and covers 56 of the 462 masks (672 of the 5,544 lifted nodes).
- On the 21 A0–A2 anchors it separates the three families into the bands 193–346, 349–574, and 596–860 over the common denominator 407, with adjacent gaps 3/407 and 22/407.
- All 21 governor-seat classes equal 2, and the phase-0 anchor order is `2773, 2741, 1717, 1709, 1453, 1451, 1387`.
- Unrooted minimum-sorted indexing makes the projection phase-variable on all 56 in-domain masks; phase-rooted degree addressing (`c_1 = phase`) is invariant.

### 2.4 Full-lattice `q_v2` projection (`W_D17`)

The `q_v2` structural ordinal is defined on all 462 masks and all 5,544 lifted nodes under phase-rooted indexing; it has zero phase-invariance failures under that convention. It does not yield a global tier scalar:

- At full-lattice scope, 8 of the 9 adjacent tier intervals overlap; only the D1–D2 interval is disjoint.
- There are 66 value-collision groups covering 138 masks and 36 multiset-collision groups.
- The repository linear-programming audit reports `WEAK_SYSTEM_INFEASIBLE` for the declared-order, D-only, and A-before-D models; only the 21-anchor calibration is `OPTIMAL_STRICT`.
- The fixed-witness anchor bands are disjoint where the anchors are disjoint, but the full-lattice membership interleaves, so a single weighted scalar cannot classify tiers globally.

### 2.5 Character score and addressing convention

The degree-weighted character score is an exact integer function on all 462 masks, but it remains a stated choice. Its weighted-versus-flat rank correlation at phase 0 is 0.838874, and the seven modal ranks reproduce 1, 2, 3, 4, 8, 20, 69. Root-sorted flat `m1` drifts across phases on 462 of 462 masks, while phase-rooted indexing is invariant on 462 of 462 masks. The addressing convention is load-bearing: any future degree-weight readout must use `c_1 = phase`.

### 2.6 The global guard remains null

The repository guard at `seven-governors-harmonic-invariants-v0.1.0/canonical/compression-namespace-guard.json` is unchanged (`74aa4024d80b89feeecb09ad7d77d9b520542737a9e00ded70e50267324ef2a5`). It records `namespace: "harmonic.C_H"`, `status: "unresolved"`, `value: null`. The guard flags remain `globalCHNull: true`, `causationClaim: false`, `physicalQuantityClaim: false`, `tierClassifier: false`, and `gov517_correspondence_claimed: false`.

### 2.7 Classification

The boundary is an *observed pattern*: the exact coordinate identities are phase-relative and register-tracking, while the scoped harmonic projections are either local (`q_v1`) or globally defined but non-separating (`q_v2`). A single global linear `harmonic.C_H` scalar is not well-posed on this evidence. No admission follows.

## 3. Downstream guidance for MVP-9

MVP-9 temporal governance (meter, duration law, and `d`-vectors) proceeds decoupled from `harmonic.C_H` on top of L35/L36. The following are optional heuristics only:

- Use phase-rooted degree addresses 1–7 and integer duration multipliers; no floats and no `C_H` value enters the temporal law.
- Treat the 36/41 endpoint means as phase labels for diagnostics, never as duration weights or conservation targets.
- Keep phase-rooted indexing if a degree-weight heuristic is ever trialled; root-sorted indexing is phase-unstable.
- The `q_v2` tier interleaving and value collisions forbid using a single weighted scalar as a global duration tier selector.
- After L36's strict focal snap, `modal_color_pass` emissions are zero; the MVP-9 section 5.1 tail-color duration row is inapplicable and must be re-authored before use.

No MVP-9 file is touched by this record.

## 4. Fences honored

1. No Roman-numeral-led labels; degree, stride, shape, and containment vocabulary throughout.
2. No weights or `C_H` constants added to the ontology or the degree ladder.
3. Zero symbolic floats in symbolic rules; every diagnostic float above is bounded and tagged.
4. `harmonic.C_H` remains `null`; the five guard flags are unchanged.
5. The Q engine, `quintessence.py`, and `SPEC-001` section 1.3 are byte-identical and unadmitted.
6. `m1` bands, character score, and roughness are tagged as hypothesis or choice.
7. Zero LLM calls; all figures come from deterministic scratch receipts.
8. Degrees 1–7 and stride; single review-branch commit; no push, no tag.

## 5. Scope and non-claims

This record is planning evidence and analytical reference. It creates no runtime behavior, no admission, no weight authority, no tier classifier, no photonic claim, and no `harmonic.C_H` value. The repository guard remains the authority for the global namespace and remains null. Audio was neither rendered nor modified. The scratch receipts cited above are the evidence base; the Task C fence audit (`qa/doc_ch_invariant_fence_audit.json`) and the landing receipt (`qa/doc_ch_invariant_record_receipt.json`) bind this document's numbers to those receipts.
