# Phase 7 review — Local concert media

**15 December 2026 · `add-local-concert-media-playback` · Visually approved by the user · Implementation complete (19/19 tasks)**

## Playback review

[Landscape video](../output/phase-7/landscape-media.png) and [portrait video](../output/phase-7/portrait-media.png) show both cabinets at Seat 3×. The white perimeter marks the complete source frame. The blurred fill uses an estimated 48 × 52 intermediate image. Its brightness, blur radius and the original cabinet dimensions are artistic choices. Compare [moving Orbit](../output/phase-7/video-orbit.png), [04:23 launch](../output/phase-7/media-263.png), [04:37](../output/phase-7/media-277.png) and [04:38](../output/phase-7/media-278.png). The blue-violet ending overrides Video and Live.

The file picker follows the current show time. Replay starts both clocks at zero. Select Live to keep the soundtrack behind the simulated broadcast. A short recording falls back to Live before 04:38 and silence for the remainder. Seeking back restores the selected source. Longer recordings stop at 06:35. Remove or refresh to forget a recording. Audio starts at 70% and remembers level and mute separately from the recording. No automatic beat matching, text removal or file conversion is performed.

## Regression evidence

Lint, build, strict OpenSpec validation, timeline, pose, crowd, media and benchmark arithmetic checks passed. Vite still warns about the 1.21 MB main chunk. Compare [Row D](../output/phase-7/seat.png), [stage and follow lights](../output/phase-7/stage.png), [left musicians](../output/phase-7/players.png), [right musicians](../output/phase-7/kit.png), [phone](../output/phase-7/phone.png), [wand](../output/phase-7/wand.png), [manual mint](../output/phase-7/relit.png) and [restored Auto](../output/phase-7/restored-auto.png). Fixed stage, band, wand and Row D captures matched Phase 6. Dragged close views were visually checked and can differ at pixel level. [Camera checks](../output/phase-7/diagnostics.json), [preset rates](../output/phase-7/presets.json) and [resource counts](../output/phase-7/resources.json) cover the visual-only path.

## Scope boundary

Phase 7 visuals are approved. Keep the change unarchived. Phase 8 still needs decisions on HUD layout, idle and focus behavior, clean capture and the contents of advanced settings. Start with the [separate-chat prompt](concert-simulator-handoff.md#resume-in-a-new-chat).

## Checks and limits

Compare [Row D with video](../output/phase-7/video-seat.png), [visual-only controls](../output/phase-7/controls.png) and [the original view](../output/phase-6/controls.png). The [29 seek comparisons](../output/phase-7/seek.json) passed in reverse and during controlled playback and replay. All 29 visual-only cue PNGs matched Phase 6 byte for byte. The [prior manifest](../output/phase-7/prior.sha256) verified 238 earlier files.

[Chrome media checks](../output/phase-7/media-checks.json) used local generated samples with timing digits and quiet tone markers. MP3, AAC/M4A, AVC/AAC MP4 and WAV decoded. Invalid media was rejected. Browser tests covered keyboard file selection, cancellation, paused and playing replacement, natural early end, long video cutoff, replay, Live/Video switching, removal, storage failure and reload. Play denial and fatal errors were simulated. Controlled tests covered waiting, visibility, overlapping selection, stale callbacks, duration boundaries and disposal.

All seven measured object URLs were revoked. No HTTP requests occurred in the measured selection interval. Chrome reported 10 textures before Orbit and 36 after loading its labels. Each of three subsequent cycles went from 36 to 38 and back to 36. These counts exclude decoder-internal allocations. The five sampled settled seeks were within one 30 FPS source frame. The frame reported at 263 seconds was 262.966667 while the scene clock read 263. The tests measure timestamps and decoded images. Speaker latency and musical alignment of personal files remain unmeasured.

## 1080p performance

[All 24 runs](../output/phase-7/budget.json) passed. Chrome 159.0.8154.59 used ANGLE Metal on Apple M4 Pro at 1920 × 1080, DPR 1, High, all effects, full crowd, phones and lit wands. Each run warmed up for 10 seconds and measured 60 seconds. The two windows began near 01:45 and 04:10. Rows link to raw frame intervals.

Every run averaged 60.00 FPS with a 59.52 FPS 1% low against thresholds of 58 and 50. Active feed updates ranged from 29.96 to 30.01 FPS before 04:38. The largest sampled absolute difference between show and media time was 16.36 ms.

**Video limitation.** Chrome counted 564 drops out of 10,789 total video frames with Video selected (5.2%, ranging from 0 to 242 per run). The same MP4 with Live selected had zero drops out of 10,799. Feed updates can repeat an image. The 30 FPS update rate therefore does not guarantee 30 unique frames per second. The counters span the whole measurement including the nebula in peak runs. Cause remains unconfirmed. Higher resolutions and other devices are best effort.

| Recording and screens | Window | Seat 1× | Seat 3× | Orbit |
| --- | --- | --- | --- | --- |
| Visual only | live | [29.99 FPS](../output/phase-7/visual-High-1×-live.json) | [29.99 FPS](../output/phase-7/visual-High-3×-live.json) | [30.01 FPS](../output/phase-7/visual-High-Orbit-live.json) |
| Visual only | peak | [29.98 FPS](../output/phase-7/visual-High-1×-peak.json) | [29.97 FPS](../output/phase-7/visual-High-3×-peak.json) | [29.99 FPS](../output/phase-7/visual-High-Orbit-peak.json) |
| AAC and Live | live | [30.01 FPS](../output/phase-7/audio-High-1×-live.json) | [30.01 FPS](../output/phase-7/audio-High-3×-live.json) | [29.99 FPS](../output/phase-7/audio-High-Orbit-live.json) |
| AAC and Live | peak | [30.00 FPS](../output/phase-7/audio-High-1×-peak.json) | [29.96 FPS](../output/phase-7/audio-High-3×-peak.json) | [29.99 FPS](../output/phase-7/audio-High-Orbit-peak.json) |
| MP4 and Live | live | [30.01 FPS, 0 dropped](../output/phase-7/live-High-1×-live.json) | [30.01 FPS, 0 dropped](../output/phase-7/live-High-3×-live.json) | [30.01 FPS, 0 dropped](../output/phase-7/live-High-Orbit-live.json) |
| MP4 and Live | peak | [30.00 FPS, 0 dropped](../output/phase-7/live-High-1×-peak.json) | [29.99 FPS, 0 dropped](../output/phase-7/live-High-3×-peak.json) | [29.98 FPS, 0 dropped](../output/phase-7/live-High-Orbit-peak.json) |
| MP4 and Video | live | [30.01 FPS, 242 dropped](../output/phase-7/video-High-1×-live.json) | [30.01 FPS, 0 dropped](../output/phase-7/video-High-3×-live.json) | [29.99 FPS, 77 dropped](../output/phase-7/video-High-Orbit-live.json) |
| MP4 and Video | peak | [29.99 FPS, 30 dropped](../output/phase-7/video-High-1×-peak.json) | [29.97 FPS, 183 dropped](../output/phase-7/video-High-3×-peak.json) | [29.97 FPS, 32 dropped](../output/phase-7/video-High-Orbit-peak.json) |

## Reproduction

Use Node 24, pnpm, local Chrome with Playwright available on NODE_PATH and FFmpeg with libx264. The [fixture script](../scripts/media-fixtures.sh) creates a private temporary directory with a 420-second 1080p30 test pattern, a short portrait clip and audio samples. Keep the directory outside the repository. Run the production preview at port 5255 after building. Run GPU workloads sequentially. Re-running these commands replaces Phase 7 results.

```sh
pnpm lint
pnpm build
node scripts/timeline-test.mjs
node scripts/show-test.mjs
node scripts/crowd-test.mjs
node scripts/media-test.mjs
node scripts/lighting-benchmark.cjs --check
openspec validate add-local-concert-media-playback --strict
shasum -a 256 -c output/phase-7/prior.sha256
# In another terminal run pnpm preview --host 127.0.0.1 --port 5255
export MEDIA_DIR="$(sh scripts/media-fixtures.sh)"
export REVIEW_OUTPUT=output/phase-7/ REVIEW_MOVIE="$MEDIA_DIR/review.webm"
origin=http://127.0.0.1:5255/
node scripts/media-formats.cjs
for review in media show performance crowd; do
  node "scripts/$review-review.cjs" "$origin" || break
done
for mode in video live audio visual; do
  node scripts/lighting-benchmark.cjs "$origin" High "$mode" || break
done
node scripts/verify-media.mjs
```
