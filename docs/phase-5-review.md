# Phase 5 visual review

**15 December 2026 · `add-concert-performers-and-live-screens` · Implementation complete · Visually approved on 15 December 2026**

Start with [Row D](../output/phase-5/seat.png), the [12.8-second motion capture](../output/phase-5/motion.mp4) and [3× detail](../output/phase-5/detail.png). Compare the [approved Phase 4 view](../output/phase-4/seat.png) and the [concert reference notes](malaysia-concert-video-comparison.md). The user subsequently approved extending the tropical graphics onto the physical stage.

The singer has been restored to the first Phase 5 version at the user's request. The later portrait captures are retained for reference. The restored version is the approved baseline.

## What to review

| Area | Evidence and review question |
| --- | --- |
| Stage depth | Compare [3×](../output/phase-5/stage.png), [without bloom](../output/phase-5/stage-no-bloom.png) and [oblique Orbit](../output/phase-5/angle.png). Are the cyan and magenta fronds distinct from the arch? |
| Lead | Inspect the [portrait](../output/phase-5/portrait.png), [waist-up view](../output/phase-5/sing.png), [profile](../output/phase-5/side.png) and [microphone offer](../output/phase-5/offer.png). Does the stylized likeness and reflective jacket work at screen size? |
| Walk and light | Compare the [approach](../output/phase-5/arrival.png), [right stop](../output/phase-5/turn.png), [turn](../output/phase-5/returning.png), [stride](../output/phase-5/walk.png) and [left stop](../output/phase-5/west.png). Check face exposure, grip and foot contact. |
| Band | Compare [left](../output/phase-5/players.png) and [left in motion](../output/phase-5/players2.png) with [right](../output/phase-5/kit.png) and [right in motion](../output/phase-5/kit2.png). The front guitarists, middle keyboard and bass, and rear kits occupy separate steps. Some sightlines cross the ribs. No dancers. |
| Display direction | Compare [wide](../output/phase-5/band.png), [audience feed](../output/phase-5/audience-led.png) and [after Re-center](../output/phase-5/audience-return.png). The two cabinets carry the same live view. Inspect the local color with [spill off](../output/phase-5/spill-off.png), [reflections off](../output/phase-5/reflection-off.png) and [bloom off](../output/phase-5/bloom-off.png). |
| Wands | Compare [Malaysia lettering](../output/phase-5/wand.png) and [Carnival lettering](../output/phase-5/front.png). Check [electric magenta](../output/phase-5/color-0.png), [lavender](../output/phase-5/color-1.png), [mint](../output/phase-5/color-2.png) and [yellow-green](../output/phase-5/color-3.png). The selector works [while off](../output/phase-5/dark.png) and restores [the selected hue](../output/phase-5/relit.png). |
| Layout | Inspect [wide Seat](../output/phase-5/wide.png), [2×](../output/phase-5/double.png), [Orbit](../output/phase-5/orbit.png) and [overhead](../output/phase-5/overhead.png) for the 18 blocks, aisles and booth. |

## Estimates and limits

- The [asset notes](performance-assets.md) describe the original procedural geometry and user-supplied references. The measured neutral height is 1.751 m. Facial contours, fringe, hands, playing contact and proportions are approximations. The jacket follows the song footage.
- The 40-second repeating preview uses estimated shot shares of 45% frontal, 20% profile, 15% audience, 10% wide and 10% close. These are design choices. The venue recording mainly shows the left display. The close inspection images use a wider review viewport than the cabinet face. The Row D captures show the actual crop.
- The shared feed omits display faces and labels to avoid feedback. Phones retain symbolic artwork. Foreground gestures can briefly cross the view. The four hues and system-font lettering approximate the supplied photos. Electric magenta is the default.
- This is an ambient preview. Song timing, lyrics, credits, confetti and local media remain deferred. Keep the approved 395-second timeline. The reference player displayed 6:34, so exact transitions remain estimates until cue review.

## Verification and reproducibility

- Passed `pnpm lint`, `pnpm build`, `node scripts/crowd-test.mjs`, `node scripts/show-test.mjs`, `node scripts/lighting-benchmark.cjs --check` and `openspec validate add-concert-performers-and-live-screens --strict`. Vite warns about the 1.19 MB main bundle.
- The motion checks sampled 2,400 poses for bounds, planted feet and shot distribution. The model checks measured the neutral height, band footprint and changing transforms. Inspect the [half-second sightline samples](../output/phase-5/sightlines.png) alongside the video for the full foreground cycle. No sustained screen or center blockage was visible.
- The [performance review script](../scripts/performance-review.cjs) checked camera changes, audience visibility, color persistence, effect overrides and [feed presets](../output/phase-5/presets.json). Low delivered 60 updates in three seconds, Medium and High each delivered 90. The texture count stayed at 10 across High, Low, Medium and High.
- The [crowd review](../scripts/crowd-review.cjs) exercised zoom in both directions, dragging, Orbit dolly, Re-center and toggle restoration. [Diagnostics](../output/phase-5/diagnostics.json) record no browser errors. The frozen 1440 × 900 view matched byte-for-byte after restoring the wands. All 56 [prior output checksums](../output/phase-5/prior.sha256) passed. The [Phase 4 source snapshot](../output/phase-5/phase-4-source.tar.gz) is retained.
- Serve a production build with `pnpm preview --host 127.0.0.1 --port 5255`. With Playwright on NODE_PATH and Chrome installed, run the following separately. The crowd review writes a temporary WebM for conversion with FFmpeg.

```sh
node scripts/performance-review.cjs http://127.0.0.1:5255/
node scripts/crowd-review.cjs http://127.0.0.1:5255/
ffmpeg -i /tmp/phase5-review.webm -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart output/phase-5/motion.mp4
node scripts/lighting-benchmark.cjs http://127.0.0.1:5255/ High
```

## Performance

Chrome 159.0.8154.59 on Apple M4 Pro, ANGLE Metal, 1920 × 1080 at DPR 1, High, seven effects on, with all performers, phones and lit wands. Each view warmed up for 10 seconds and ran for 60 measured seconds. Every run included all five shots. The [saved-run check](../scripts/verify-performance.mjs) recomputes the results from frame intervals. Run `node scripts/verify-performance.mjs` after capturing the three views.

| Raw intervals | Average FPS | 1% low FPS | Feed updates | Feed FPS |
| --- | ---: | ---: | ---: | ---: |
| [Seat 1×](../output/phase-5/High-1×.json) | 60.00 | 59.52 | 1,801 | 30.01 |
| [Seat 3×](../output/phase-5/High-3×.json) | 60.00 | 59.52 | 1,801 | 30.01 |
| [Moving Orbit](../output/phase-5/High-Orbit.json) | 60.00 | 59.52 | 1,801 | 30.01 |

All three views passed the 58 average and 50 FPS 1% low thresholds. Feed timing counts rendered updates within the measurement window. These results establish the current preview budget only. Retest when adding show effects.

## Decision

Implementation and visual approval are complete. The approved performance, band, tropical scenery, displays, lightsticks and sightlines are the Phase 6 baseline. Keep the change unarchived. The evidence above describes the Phase 5 build. Current review scripts write to the Phase 6 directory.
