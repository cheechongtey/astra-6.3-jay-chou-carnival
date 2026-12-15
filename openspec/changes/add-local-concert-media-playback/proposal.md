# Phase 7 — Local concert media playback

## Why

The approved 七里香 show runs silently. Spectators should be able to hear their own recording and optionally see it on both stage screens while the choreography stays on the fixed 06:35 timeline.

## What Changes

- Play a temporary local MP3, M4A (AAC) or MP4 (H.264/AAC). Accept other browser-decodable files on a best-effort basis. Keep visual-only playback available.
- Follow media time during playback, buffering and seeking. Finish short recordings in silence and stop longer ones at 395 seconds.
- Default video files to Video on both cabinets. Allow Live at any time without interrupting sound. Fit the entire frame over a blurred copy. Always show the text-free nebula from 04:38.
- Extend the existing controls with file selection, replacement, removal, volume, mute and error recovery. Remember only volume and mute among media settings.
- Verify 1080p playback under the existing High graphics budget. Defer the cinematic HUD to Phase 8.

## Capabilities

### New Capabilities

- `local-concert-media` — Local file lifecycle, audio preferences, synchronized playback, screen selection, recovery and performance with media.

### Modified Capabilities

None. The main spec inventory is empty. The unarchived show playback and live screen changes remain the baseline for visual-only operation.

## Impact

Touches the React transport, show clock, shared Three.js feed, screen lighting and browser verification scripts. Reuse browser decoding without uploads, file conversion, new services or bundled recordings. No changes to venue geometry, performers, cues or camera controls.
