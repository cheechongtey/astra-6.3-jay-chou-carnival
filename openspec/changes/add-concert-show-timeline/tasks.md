# Tasks — Phase 6

## 1. Playback and scene timing

- [x] 1.1 Isolate Phase 6 review writers under output/phase-6 and record prior output checksums. Verify no writer targets earlier captures.
- [x] 1.2 Add the 395-second transport and absolute cue lookup. Test boundary times, irregular frame intervals, invalid input, clamping, replay and end hold with a controlled clock.
- [x] 1.3 Connect the show clock to performers, crowd, lighting and broadcast before rendering. Verify the lightingTime override and pause freeze all four together.
- [x] 1.4 Add compact labeled playback controls and document them in README. Exercise play, paused and playing seeks, tab visibility, replay and camera navigation in a desktop browser.

## 2. Stage and broadcast direction

- [x] 2.1 Author the concert lighting tracks. Sample both sides of each section boundary and inspect 1–3 second fades, the sharp launch accent and graphics overrides.
- [x] 2.2 Direct the singer and band through the song. Extend motion tests for foot contact, travel bounds, microphone offer, centering and dual light tracking.
- [x] 2.3 Replace the 40-second shot loop with broadcast cues. Test gap-free 4–10 second shots through 278 seconds and inspect close, profile, audience, musician, frontal and wide framing.
- [x] 2.4 Synchronize the shared feed, spill and reflection response. Compare first frames after reverse seeks and within-tick jumps, checking for stale light, recursive screens and pose mismatch.
- [x] 2.5 Add the text-free animated nebula. Capture both cabinets before and after 04:38, at 05:55 and on seeking back. Verify no lyrics or credits throughout.

## 3. Crowd and wands

- [x] 3.1 Drive gestures and raised phones from cue time and stable spectator offsets. Test ownership and occupancy against the baseline and capture the sing-along, launch reaction and applause.
- [x] 3.2 Add Auto alongside all four saved manual hues. Test missing, existing and unavailable storage, changing hue while off, replay, reverse seeks and immediate return to Auto.
- [x] 3.3 Apply the same hue, visibility and brightness to all detail levels and both render passes. Inspect local glow, phones and Row D sightlines through zoom changes and a live audience cut.

## 4. Confetti

- [x] 4.1 Define seeded launch positions and time-based particle trajectories. Test 262.999, 263 and 278 seconds, repeated boundary crossings and late descent for identical particle states.
- [x] 4.2 Render instanced metallic flakes with flutter and moving highlights. Capture the wide launch, dense peak, outward drift and sparse tail from Seat and Orbit.
- [x] 4.3 Scale density by quality. Document measured counts against the High estimate and verify a paused High–Medium–Low–High cycle restores the same distribution and releases unused resources.

## 5. Integrated acceptance and handoff

- [x] 5.1 Run pnpm lint, pnpm build, focused timeline, show and crowd tests and openspec validate add-concert-show-timeline --strict. Record outcomes and any limitations.
- [x] 5.2 Compare continuous playback, direct seeks, reverse seeks and replay at matching times and viewpoints. Save state comparisons and captures covering all cue boundaries, 04:10, 04:38 and 06:35.
- [x] 5.3 Exercise Seat zoom, Orbit, Re-center, all graphics controls and feed presets. Compare the floor, aisles, booth, roofed stage, foliage, screens and sightlines with approved evidence and verify earlier checksums.
- [x] 5.4 Benchmark both 60-second windows after separate 10-second warm-ups in all three 1080p High views on M4 Pro. Save raw intervals, active feed time, update counts and shot coverage. Recompute ≥58 average FPS, ≥50 FPS 1% low and 30 FPS active feed cadence for each run.
- [x] 5.5 Publish docs/phase-6-review.md and refresh the handoff with evidence, checks, estimates, open issues and a Phase 7 prompt for use after approval. Verify links and distinguish implementation completion from pending visual approval.
