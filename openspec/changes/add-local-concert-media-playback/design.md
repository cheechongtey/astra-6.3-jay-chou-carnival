# Phase 7 design — One playback position

## Context

See the [proposal](proposal.md), [acceptance scenarios](specs/local-concert-media/spec.md) and [Phase 6 evidence](../../../docs/phase-6-review.md). Transport.tsx calls the elapsed-time clock directly. live.ts samples it at frame priority -1, renders one shared broadcast or nebula at 0.75 and updates spill. Stage.tsx uses that output on both cabinets. The previous 60 FPS measurements exclude media decoding.

## Goals / Non-Goals

Keep a single sample for all visual systems and one audible source. Preserve the visual-only clock, lightingTime review mode and camera independence. Exclude beat matching, offsets, retiming, transcoding, saved recordings, crowd audio, added text and Phase 8 HUD work.

## Decisions

### Own the session outside the render loop

Expose a transport facade through playback.ts to the existing controls and live.ts. Keep one active native media element and a temporary silent candidate backed by a local object URL. Native decoding avoids copying whole files into memory. File extensions are hints. Require finite positive duration and playable data, including a decoded image for video. Keep the prior session until validation succeeds. Cancel superseded requests by generation and ignore late events and play promises.

Assume successful selection follows the current position and play intent, including a paused show. This avoids surprising jumps during replacement. Apply volume and mute before starting. Read and write only these two validated media preferences with safe defaults if storage is unavailable. Use compact, labelled controls and a dismissible status next to the existing transport.

### Choose one clock at a time

| Condition | Source of show time |
| --- | --- |
| No file or past a short file | Existing monotonic transport anchored at the handoff position |
| Within playable media | Sample currentTime each frame, clamped to show duration |
| Waiting, hidden, paused or blocked | Hold the last committed position |
| Seeking | Show the requested slider position and commit the latest resolved seek atomically |
| End of show | Pause media and hold 395 until replay or seek |

Independent running clocks could drift during buffering. Keep user play intent separate from temporary suspension. On visibility loss pause actual media and suspend the visual clock. Resume only when visible and intended. A denied play request clears automatic resume and keeps the recording for an explicit Play gesture.

Use absolute seeks with a generation per target, coalescing scrub requests. Wait for the matching decoded frame when displaying video. Keep the last complete scene during the wait, then invalidate the shared feed even within the same tick. Resume only if still requested. Test rapid reversals and seek while stalled. Preserve camera interaction throughout.

At a short file's end, anchor the visual clock at its duration once. A seek into the silent tail anchors at the requested time. Retain the recording and preferred screen mode for reverse seeks and replay. Stop longer recordings at the show boundary and clamp every path to 395. On removal or fatal decode failure transfer the last valid position and intent to visual playback. A temporary wait alone never discards the file.

### Compose once for both screens

Resolve the shared target in this order.

1. At or after 278 seconds draw the existing nebula regardless of source.
2. Before 278 with active Video, draw one video texture through a full-screen pass. Use the physical active-face aspect ratio and decoded dimensions. Center a sharp contained image over an aspect-preserving cover sample blurred at reduced resolution. Only the background may crop.
3. Otherwise render the directed live camera. This includes the assumed fallback after an early video end, avoiding a frozen final frame.

Keep playback moving for sound in Live and during the outro. Skip unused camera or video composition work. Reuse the existing target, LED shading, spill pass and reflections. Mark source changes dirty even while paused. Retain preset cadence including Low at 20 FPS. On High target 30 updates per second and count distinct decoded frames separately from draws. Per-cabinet decoding would duplicate work and risk divergence.

### Release ownership explicitly

For rejected, replaced, removed or failed sessions and teardown, cancel pending callbacks, detach listeners, pause, clear the element source, reset it, revoke its URL and dispose owned textures and blur targets. Keep shared stage resources alive. Handle repeated cleanup safely across React remounts. Keep files, names and URLs out of persistent storage, network requests and diagnostics.

## Risks / Trade-offs

- Different recording arrangements → Preserve the fixed cues even when musical phrasing differs. Embedded text remains part of the user's video before the outro.
- Codec and seek variation → Exercise supported formats in desktop Chrome with synthetic timestamps and audio markers. Compare settled video to the intended source frame within one source frame and check exact authored cue boundaries separately.
- GPU pressure → Measure the full 24-run matrix against Phase 6 thresholds. Record dropped frames, active feed cadence and resource counts. Treat higher resolutions as best effort without silently lowering existing settings.

## Migration Plan

Ship as an optional path with no media migration. Removing the selected file restores the original path immediately. A rollback can restore the previous transport and shared feed and ignore the two audio preferences.
