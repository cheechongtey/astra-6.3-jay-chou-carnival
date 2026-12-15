# Phase 6 visual review — 七里香

**15 December 2026 · `add-concert-show-timeline` · Implementation complete (20/20 tasks) · Visually approved**

Start with the [playback controls](../output/phase-6/controls.png) and compare [Row D during the launch](../output/phase-6/peak-seat.png) with the [approved Phase 5 view](../output/phase-5/seat.png). The 395-second show runs without local audio or video. It starts automatically, suspends while the tab is hidden and holds at 06:35. The camera stays available while paused.

## Moments to review

| Show time | Visual check |
| --- | --- |
| 00:00–02:02 | Compare the [opening](../output/phase-6/cue-0.png), [waist-up view](../output/phase-6/cue-18.png), [audience](../output/phase-6/cue-42.png), [musician](../output/phase-6/cue-65.png) and [profile](../output/phase-6/cue-117.png). Check framing on the two cabinets and follow lighting. |
| 02:03–02:27 | Inspect [the sing-along](../output/phase-6/cue-130.png) and [return to magenta](../output/phase-6/cue-144.png). Check whether the response reads from Row D. |
| 02:28–04:22 | Compare [cyan sweeps](../output/phase-6/cue-148.png), [close-up](../output/phase-6/cue-210.png) and [the last instant before launch](../output/phase-6/cue-262.999.png). |
| 04:23–04:37 | Check the [gold accent](../output/phase-6/cue-263.png), [upward spread](../output/phase-6/cue-267.png), [dense fall](../output/phase-6/cue-275.png) and [Orbit coverage](../output/phase-6/peak-orbit.png). Judge whether the singer and screens remain readable between glints. |
| 04:38–06:35 | Compare [the final live frame](../output/phase-6/cue-277.999.png), [nebula switch](../output/phase-6/cue-278.png), [descent](../output/phase-6/cue-290.png), [sparse tail](../output/phase-6/cue-355.png) and [end hold](../output/phase-6/cue-395.png). Both cabinets omit lyrics and credits by decision. |

## Evidence and limits

- The [reference comparison](malaysia-concert-video-comparison.md) records sampled footage. Lighting colors, 4–10 second shots, gestures, particle sizes, launch positions and descent are authored estimates. The show keeps the agreed 395 seconds despite the reference player's 6:34 display.
- Auto starts electric magenta, moves through lavender during the audience exchange, returns to magenta and ends lavender. Saved manual colors remain manual. The independent visibility toggle suppresses wand light and geometry. Existing spectators and phone ownership are unchanged.
- The [seek results](../output/phase-6/seek.json) cover 29 moments at Seat 3×. Direct and reverse seeks matched byte-for-byte. Two forward runs used a controlled monotonic clock to reach the same timestamps in playback and replay. These are sampled frame checks. The browser test simulates a visibility change and checks pause, camera freedom, replay and restoration of Auto. [Browser errors](../output/phase-6/show-errors.json).
- The initial comparison exposed previous-frame spill in live shots. The broadcast pass now excludes feedback from the displays. The viewer still receives local spill and reflections.
- Compare [High](../output/phase-6/peak-High.png), [Medium](../output/phase-6/peak-Medium.png) and [Low](../output/phase-6/peak-Low.png) at 04:35. The seed pool is shared and lower presets draw stable subsets. Returning to High restored the original image exactly.
- Lint, production build, timeline tests, 23,700 pose samples, crowd checks, benchmark arithmetic and strict OpenSpec validation passed. Vite reports a 1.20 MB main bundle warning. The [prior checksums](../output/phase-6/prior.sha256) cover 129 existing files.

## 1080p performance

Production build, Chrome 159.0.8154.59 with ANGLE Metal on Apple M4 Pro, 1920 × 1080, DPR 1, High, seven effects enabled, full crowd, phones and lit wands. Each view had 10 seconds of warm-up before each 60-second sample. The live window starts near 01:45 and covers wide, front, profile, audience and band shots. The peak window starts near 04:10 and covers close, front, wide and nebula imagery. Feed rates use only the active interval before 04:38. Frame rates cover the entire run.

| Raw intervals | Average FPS | 1% low FPS | Active seconds | Live updates | Feed FPS |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Seat 1× live](../output/phase-6/High-1×-live.json) | 60.00 | 59.52 | 60.014 | 1,800 | 29.99 |
| [Seat 3× live](../output/phase-6/High-3×-live.json) | 60.00 | 59.52 | 60.013 | 1,800 | 29.99 |
| [Moving Orbit live](../output/phase-6/High-Orbit-live.json) | 60.00 | 59.52 | 60.015 | 1,801 | 30.01 |
| [Seat 1× peak](../output/phase-6/High-1×-peak.json) | 60.00 | 59.52 | 27.956 | 838 | 29.98 |
| [Seat 3× peak](../output/phase-6/High-3×-peak.json) | 60.00 | 59.52 | 27.957 | 838 | 29.97 |
| [Moving Orbit peak](../output/phase-6/High-Orbit-peak.json) | 60.00 | 59.52 | 27.940 | 838 | 29.99 |

All six runs exceeded 58 average FPS and 50 FPS for the slowest 1% of frame intervals. Live updates stayed within one frame of the 30 FPS target. These measurements apply to visual-only playback on this machine. Local decoding needs its own budget check.

## Reproduce the review

Run `pnpm build` and serve it with `pnpm preview --host 127.0.0.1 --port 5255`. Use local Chrome and make Playwright available on NODE_PATH. Run the scripts sequentially to avoid GPU contention. They replace Phase 6 files only.

```sh
pnpm lint
node scripts/timeline-test.mjs
node scripts/show-test.mjs
node scripts/crowd-test.mjs
node scripts/lighting-benchmark.cjs --check
openspec validate add-concert-show-timeline --strict
node scripts/show-review.cjs http://127.0.0.1:5255/
node scripts/performance-review.cjs http://127.0.0.1:5255/
node scripts/crowd-review.cjs http://127.0.0.1:5255/
ffmpeg -loglevel error -y -i /tmp/phase6-review.webm -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart output/phase-6/motion.mp4
node scripts/lighting-benchmark.cjs http://127.0.0.1:5255/ High
node scripts/verify-performance.mjs
shasum -a 256 -c output/phase-6/prior.sha256
```

## Regression checks

- [Motion clip](../output/phase-6/motion.mp4) covers approximately 04:20–04:42 at 3×. Compare the [microphone offer](../output/phase-6/offer.png), [left band](../output/phase-6/players.png), [right band](../output/phase-6/kit.png), [oblique view](../output/phase-6/angle.png) and [overhead layout](../output/phase-6/overhead.png).
- [Resource counts](../output/phase-6/resources.json) show actual submitted instances at 04:35. High draws 40,000, Medium 22,000 and Low 9,000. The first quality cycle exposed six extra buffers. Reusing quad coordinates and indices fixed it. High now returns to 364 buffers and 10 textures. The six timing runs above preceded this allocation-only fix. The [preset checks](../output/phase-6/presets.json) and [camera checks](../output/phase-6/diagnostics.json) ran on the corrected build.
- The seven effects were toggled individually. Compare [no bloom](../output/phase-6/bloom-off.png), [no beams](../output/phase-6/beams-off.png) and [no haze](../output/phase-6/haze-off.png). Check [wands off](../output/phase-6/dark.png) and [manual mint restored](../output/phase-6/relit.png). Scene comparisons exclude the controls overlay.

## Decision

The user visually approved Phase 6 on 15 December 2026. Keep this change unarchived. The [Phase 7 proposal](../openspec/changes/add-local-concert-media-playback/proposal.md) records the subsequent local playback decisions. Implementation requires a separate apply request.
