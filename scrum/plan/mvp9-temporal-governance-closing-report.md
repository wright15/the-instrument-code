# MVP-9 temporal governance — closing report

**Directive:** `MVP-9-TEMPORAL-GOVERNANCE-DIR-1` rev 1 (ENDORSED, 2026-12-01).
**Base:** L37 `d75220a19c228dab8f5c6e3f815d22ca24c544f9`.
**Designation:** `MVP-9-TEMPORAL-GOVERNANCE` (landing `L38`).
**Outcome:** `LANDED` on the review branch; human WAV ear gate `SIGNED` (2026-12-01, all three arms adopt).

## The change

Temporal governance discretizes rhythmic pacing into a closed, float-free
integer tick algebra over the landed L36 Q-engine stream. The Q engine
(`tools/governed-loop/mvp8/task-b/mvp8_pentatonic_q_engine.py`, SHA-256 `6be94eee1573dcfeabf6980331118acb3682a4925c1349eed78e61a3f8d29f23`) is byte-identical and untouched; the temporal layer is additive at
`tools/governed-loop/node-observatory/mvp9_temporal.py`.

- **Base tick quantum:** `150 ms` (`120` MIDI ticks at `100 BPM`).
- **Budgets:** `B_dwell = 24` ticks (`3,600 ms`, `K = 12`); canonical
  `Z_12`-closed `B_transit = 12` ticks (`1,800 ms`, `K = 5`); explicit
  legacy `B_transit = 10` ticks (`1,500 ms`).
- **Four-tier weight law (D2-A, phase-rooted `c_1 = phase`):**
  `snapped_to_focal` or `emitted_degree == 7` maps to `1`; remaining steps
  map `1 -> 4`, `4|5 -> 3`, `2|3|6 -> 2`.
- **Bar closure:** min-1 integer floor allocation with remainder priority
  `(-w_i, i)`; `sum(d_i) = B_bar` exactly; no floats.

The roadmap section 5.1 row that referenced the retired tail-color pass is
replaced by the table above; the two frozen L36 prose files are sanctioned in
`scripts/validate-validation-prose-consistency.mjs` under
`ADJ-PLANNING-SEAT-20261201-PROSE-L36` (bytes unchanged), so prose
consistency reads zero violations.

## Measured checks

| Check | Bar | Measured |
|---|---|---|
| M1 zero-float and bar closure | zero float literals or divisions in the engine; every bar closes exactly | 0 float literals, 0 division nodes; 11,088 generated bars, 0 closure failures; durations 1..8 ticks |
| M2 phase-rooted invariance (`462 x 12`) | identical weight and duration vectors across `p = 0..11` | 5,544 lifted nodes evaluated; 0 invariance failures; 0 closure failures |
| M3 legacy row retired | no active legacy duration row or engine reference | 0 specification rows, 0 engine references, 0 trace emissions |
| M4 guards, fences, determinism | pinned files unchanged; eight fences pass; two-pass byte identity | all pins match; eight fences pass; all WAV/MIDI/event digests identical across two passes |

Tier census over the lattice (dwell and transit bars): focal anchor 8,064;
structural pillar 14,544; interior step 19,536; leading/passing 24,384. The
sweep covers 462 masks x 12 phases = 5,544 lifted nodes (3,696 governed nodes
plus 1,848 boundary nodes; the fixture traces exercise governed nodes).

## Deterministic reference fixtures (SHA-256 digests and paths)

Fixtures live in scratch at
`/home/erick/workspace/scratch-governed-loop-run/mvp9_temporal_governance/task-b/sessions/`
and are reproducible from the landed engine. Each fixture renders twice with
byte-identical WAV, MIDI, and event-stream digests.

| Fixture | Node | Bars / ticks | WAV SHA-256 | MIDI SHA-256 |
|---|---|---|---|---|
| `mvp9-arm-i-temporal-2741` | `2741@0` | 4 / 96 | `603b2bf409a2151dc0fd818670127cd23b6ea9459f136ef890a9dd664e9b56ff` | `489928ddc062148e77400d168c237495179d0f085d647f8d0d8a7d8995235daa` |
| `mvp9-arm-i-flat-2741` (uniform control) | `2741@0` | 4 / 96 | `6248249155b0e6103169d62a5f3b799173c7dce9354bd9b88260bb819ff87184` | `ad263856ac5d370f48af422109efe7bf8bec874fbdfab5bce640f5a78452998f` |
| `mvp9-arm-ii-transit-1387` | `1387@0` | 4 / 48 | `791fc7ba8222e79048bddc76c0234077e0b0ece509c3d8124e9103e2ffd95d70` | `41a40f34220311aff2e94394b51652ef99ed5f40be767ccd06c457fc90a0ba9b` |
| `mvp9-arm-iii-lydian-2773` | `2773@0` | 4 / 96 | `d730860b5bad0e272fe9fe885caac413a12608a9d63f9e6258bca7e32f72fe28` | `21cfc6c2e92e8dfb4be695a3ffaec9e44af7ea88039be87265f07eb7917ced53` |
| `mvp9-arm-iii-mixolydian-1717` | `1717@0` | 4 / 96 | `8c34b7ef467c2e1c472b548ac481b45020c69523060b641a7319211ffb67fdf6` | `60bcd412daffc4c0faa51ddb20e6dcd9474d2b790069b950eb39739c729385ab` |
| `mvp9-reference-plagal-1453` | `1453@0` | 4 / 96 | `f2926a9cba37b495f7649dc263c42ed9744ec47e7707a57fa6f93816e8a9d2ed` | `aab4ac04e3326005dfb3fde7356d11a4d0def16feffd71ced62bbb4ba531e826` |

Arm (i) holds total bar length constant (24 ticks) and varies only the
intra-bar duration vector against the uniform `[2, 2, ...]` control; arm (ii)
auditions the canonical 12-tick transit bar; arm (iii) auditions the modal
pair; the 1453 fixture is a reference.

## Ear gate (SIGNED, 2026-12-01)

The human WAV ear gate is SIGNED by Erick on 2026-12-01; all three arms adopt.
The per-arm verdicts are transcribed verbatim from the signed listening
session; the agent authors no listener field.

| Arm | Verdict | Verbatim |
|---|---|---|
| A - 2741 plagal, temporal vs uniform control | adopt | Weighted d-vectors give the bar natural rhythmic phrasing over the flat 2-tick control. |
| B - 1387 transit walk, canonical 12-tick bars | adopt | Transit pacing holds together cleanly across the 1,800 ms bars. |
| C - Lydian 2773 and Mixolydian 1717 plagal pair | adopt | Temporal governance transfers cleanly across modal containers while keeping the melody anchored in the focal kernel. |

Fixtures remain reproducible from the landed engine; the signed manifest is
`qa/mvp9_ear_manifest.json` and the signed scorecard is
`qa/mvp9_ear_scorecard.json`. The reference 1453 fixture is a listening aid,
not a scored arm.

## Landing artifact pins (SHA-256)

| Artifact | Path | SHA-256 |
|---|---|---|
| temporal engine | `tools/governed-loop/node-observatory/mvp9_temporal.py` | `b5ffdfc6de6d5e626a9ba0dc0b2a3628c311f4258684f14004543e7b4f45b9da` |
| predeclared bets | `tools/governed-loop/node-observatory/mvp9_predeclared_bets.json` | `03fff06f8e65fa79aba86f386e132234b3d06a778dc1bc8be138079d84be7672` |
| tests | `tests/test_mvp9_temporal_governance.py` | `695f3e065198e531a95fbafc02002f03243ae76fa7a70a751aaf85bbd226cda9` |
| T0 receipt | `qa/mvp9_t0_receipt.json` | `a27880ae0df51bcb77129281ea00574cde7af0356d10e140af93d262b2e759c6` |
| Task A receipt | `qa/mvp9_task_a_receipt.json` | `a31ee6156449adf2f013a11f95d53252132d51673325ee643b9dbf54e98aceeb` |
| Task B receipt | `qa/mvp9_task_b_receipt.json` | `1a87e28f868ccdbdc7e490e09e13e25aa1565bbb35b409012ac9d72626b3b703` |
| fence audit | `qa/mvp9_fence_audit.json` | `21d9d449ad6cb1daee4266ef1a587fabe8e52480dc40ddfc415249b146ff0d85` |
| ear manifest (signed) | `qa/mvp9_ear_manifest.json` | `40bd383ced1c9df9223d987929da10cca35de334c0e25c59bd723c4b84a43106` |
| ear scorecard (signed) | `qa/mvp9_ear_scorecard.json` | `146be20691fedfdc9f18c9ff3359a7217a2a20c0e7f3831252d5157963c19ade` |

The closing-report table records the pre-append pins; the landing receipt
binds the post-cascade ledger and validation state.

## Landing

L38 lands as one commit on the review branch `mvp9-temporal-governance` off
L37: the directive, the roadmap re-authoring, the engine, the tests, the
predeclared bets, the receipts, the fence audit, the ear package, this report,
the L38 decision-ledger entry, the nine re-bound ledger artifacts and two
validation reports, and the regenerated `MANIFEST.json` and
`CHECKSUMS.sha256`. No push, no tag, no force-push, no LLM calls, no
admission; `harmonic.C_H` remains null and the Q engine remains unadmitted.
