# Phase 4 visual review

**15 December 2026 · `add-animated-concert-crowd` · Implementation complete · Visually approved on 15 December 2026**

## Review from Row D

Start with the [12.8-second motion capture](../output/phase-4/motion.mp4) and [1× seat view](../output/phase-4/seat.png). Compare [Phase 3](../output/phase-3/seat.png). Two aisle-side fans raise their heart wands in turn over a 12-second cycle. The foreground clears between gestures. The arch and both displays remain visible. Check whether the larger, brighter hearts at the frame edges feel natural.

| Evidence | What to inspect |
| --- | --- |
| [Wide](../output/phase-4/wide.png), [2×](../output/phase-4/double.png), [3×](../output/phase-4/detail.png) | Pink coverage and stage visibility |
| [Right](../output/phase-4/near.png), [left](../output/phase-4/neighbors.png), [faces](../output/phase-4/faces.png) | Postures, hands, hair and overall character style |
| [Phone](../output/phase-4/phone.png), [gesture start](../output/phase-4/gesture0.png), [gesture end](../output/phase-4/gesture4.png) | Static phone artwork, neighboring reactions and wrist movement |
| [Off](../output/phase-4/unlit.png), [restored](../output/phase-4/restored.png) | People remain present and the pink lights return |
| [Orbit](../output/phase-4/orbit.png), [closer](../output/phase-4/close.png), [overhead](../output/phase-4/overhead.png) | All 18 blocks, clear aisles and booth between C3 and C4 |

## Estimates and limitations

The estimated seating grid holds 7,456 eligible floor positions and 48,630 in the stands. A fixed seed selects 7,083 floor and 46,199 grandstand spectators, about 95% in each. The 53,282 people describe the simulation only. Standing shares are 70% and 25% respectively, rounded to whole people. The 3,197 phone users also have wands. Reaction weights are approximate. Ambient motions run independently of playback.

[Original procedural assets](crowd-assets.md) use four detail bands around 5, 20 and 60 apparent metres with zoom and transition margins. Up close, rounded faces, hands and clothing look stylized. Neighbors can overlap during gestures. Distant people use flat silhouettes and phone screens face the camera. The stage image on phones is symbolic. There are no live feeds, performers or show cues. The lightstick switch restores owners and current motion, superseding the static appearance in the unarchived Phase 1 proposal.

## Verification

- Passed `pnpm lint`, `pnpm build`, `node scripts/crowd-test.mjs`, `node scripts/lighting-benchmark.cjs --check` and strict OpenSpec validation. Vite warns about the 1.18 MB JavaScript chunk. Chrome reports the existing Three.js Clock deprecation. No browser errors were recorded.
- Checked placement, quotas, projected body bounds, geometry, paired phases and both phone orientations. The [review script](../scripts/crowd-review.cjs) exercised zoom in both directions, looking around, Orbit dolly, Re-center, lightstick persistence and a graphics override across presets. At `?lightingTime=2.5` the restored 1440 × 900 capture matched byte for byte. The video uses live time. The earlier ten image checksums passed. Stage, screens, floor and camera sources are unchanged. The runway, circular B-stage and delay towers remain excluded.
- With Playwright on NODE_PATH and a production build served locally, run `node scripts/lighting-benchmark.cjs http://127.0.0.1:5254/ High` separately from `node scripts/crowd-review.cjs http://127.0.0.1:5254/`. The latter writes video to `/tmp/crowd-review.webm` for MP4 conversion. The benchmark now writes under output/phase-4 to protect Phase 3.

## Performance

Chrome 159.0.8154.59, ANGLE Metal Apple M4 Pro, 1920 × 1080 at DPR 1, High with all seven effects, phones, animated people and lights. Each view ran for 10 seconds of warm-up and 60 seconds of measured frames. Moving Orbit used the Phase 3 horizontal drag. Each view passed 58 average and 50 FPS for the 1% low.

| View and raw intervals | Average FPS | 1% low FPS |
| --- | ---: | ---: |
| [Seat 1×](../output/phase-4/High-1×.json) | 60.00 | 59.52 |
| [Seat 3×](../output/phase-4/High-3×.json) | 60.00 | 59.52 |
| [Moving Orbit](../output/phase-4/High-Orbit.json) | 60.00 | 59.52 |

[Separate diagnostics](../output/phase-4/diagnostics.json) at 1440 × 900 sampled 73 draws and 5.21 ms GPU time at 1×, 73 and 7.72 ms at 3×, and 97 and 1.91 ms in stationary Orbit. The 1× batches submitted 26 detailed, 0 simplified, 1,476 low-poly and 28,485 silhouette figures including tile margins. Single-frame timings vary. They cannot establish spare 1080p capacity for live screens.

## Decision

The user confirmed visual approval for Phases 1–4 on 15 December 2026. The earlier captures remain the baseline. The subsequent Malaysia lightstick redesign is part of [Phase 5](phase-5-review.md). Keep the Phase 4 change unarchived.
