# Phase 6 proposal — 七里香 show timeline

## Why

The approved venue now has performers, a crowd and a shared live feed, but the 40-second preview repeats independently of the song. A spectator should be able to experience the full 06:35 performance and revisit the same moment from another angle.

## What Changes

- Add visual-only play, pause, seek and replay across 395 seconds. Keep Seat and Orbit under spectator control throughout.
- Coordinate concert lighting, performer gestures, professional broadcast shots, crowd reactions and automatic wand colors. Preserve all four manual hues and the independent visibility toggle.
- Launch silver and gold confetti at 04:23 over the stage and front audience. Transition both screens to a text-free animated nebula at 04:38. Omit lyrics and credits.
- Verify smooth playback in all three approved 1080p High views through the busiest effects.

## Capabilities

### New Capabilities

- `show-playback` covers transport, deterministic reconstruction and spectator independence.
- `show-direction` covers synchronized stage, screen, crowd and wand cues, including the text-free ending.
- `concert-confetti` covers the timed particle display, quality scaling and performance under peak show load.

### Modified Capabilities

None. Phases 1–5 are approved, unarchived changes. The main spec inventory is empty.

## Impact

The React controls, Three.js frame timing, lighting, live display pass, performer and crowd animation, wand preferences and benchmark tooling share this change. Preserve the [Phase 5 baseline](../../../docs/phase-5-review.md) and earlier evidence. No new service or media asset is required. Local audio and video belong to Phase 7. The full cinematic HUD remains in Phase 8.
