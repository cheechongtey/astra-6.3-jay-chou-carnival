# Phase 7 tasks

## 1. Local file session

- [x] 1.1 Create private synthetic samples with audible cues and frame markers. Document generation and verify MP3, M4A/AAC, MP4/H.264/AAC, one alternate format and an invalid file in desktop Chrome.
- [x] 1.2 Add native candidate validation and replacement. Test cancellation, invalid replacements, overlapping selections and late callbacks with only one audible session.
- [x] 1.3 Release discarded elements, URLs and callbacks. Count allocations and releases across rejection, removal, replacement and unmount. Verify no file data or identifiers enter network or storage.

## 2. Playback and controls

- [x] 2.1 Route Transport.tsx and live.ts through a single clock facade. Run node scripts/timeline-test.mjs and compare no-file playback and lightingTime with Phase 6.
- [x] 2.2 Add media sampling, explicit play intent and visibility handling. Test pause, stall at 04:20, resumed launch at 04:23 and hidden-tab suspension with a controlled clock.
- [x] 2.3 Coordinate seeking, replay and duration handoffs. Test short, equal and longer recordings, seek beyond and back inside a short file, rapid reversals and the 395-second hold.
- [x] 2.4 Add compact accessible select, replace and remove controls. Verify keyboard operation, aligned replacement and removal while playing and paused.
- [x] 2.5 Add volume and mute. Test 70% default, both endpoints, remembered 42% while muted, reload, unavailable storage and unmute restoration.
- [x] 2.6 Add dismissible errors and retry. Simulate blocked Play, invalid files and fatal playback failure before and after 04:38. Verify correct position, audio and fallback.
- [x] 2.7 Document formats, session privacy, controls and fixed timing in README.md. Check instructions against a clean browser session.

## 3. Shared screens

- [x] 3.1 Add Live and Video selection and shared source priority in live.ts. Test defaults, paused switches, uninterrupted sound, early video end and reverse seeks across 04:38.
- [x] 3.2 Compose one contained foreground over a blurred cover image. Capture landscape and portrait edge markers on both cabinets and verify orientation, proportions, spill, reflections and preset changes.
- [x] 3.3 Synchronize decoded frames with feed invalidation. Compare settled positions to synthetic markers within one source frame and check deterministic cues separately at 263 and 278 seconds.
- [x] 3.4 Dispose owned GPU resources. Compare texture and target counts before and after repeated switches, replacements, removals and unmount. Document screen behavior and embedded text limits.

## 4. Integrated review

- [x] 4.1 Run pnpm lint, pnpm build, timeline, show, crowd and media tests plus strict OpenSpec validation. Compare the 29 visual-only seek samples and verify earlier evidence checksums using separate Phase 7 output paths.
- [x] 4.2 Capture Front Center Row D, Seat zoom and moving Orbit in playback and pause. Verify the approved stage, performers, dual lights, crowd, phones, Auto and manual wands, graphics controls and finale against Phase 6.
- [x] 4.3 Measure visual-only, audio with Live, 1080p30 video with Live and 1080p30 video with Video in Seat 1×, Seat 3× and moving Orbit. Run live and peak windows near 01:45 and 04:10 with 10 seconds warm-up and 60 seconds measured per run on M4 Pro accelerated Chrome at 1080p DPR 1 High with all effects.
- [x] 4.4 Save all 24 results, checking each against 58 average FPS and 50 FPS 1% low. Report active feed cadence against 30 FPS, video drops, synchronization and any gaps.
- [x] 4.5 Update docs/phase-7-review.md and the handoff with evidence, estimates, checks, limitations and the Phase 8 prompt for use after approval. Verify links and keep visual approval pending until explicitly received.
