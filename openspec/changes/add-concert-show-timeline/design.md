# Phase 6 design — One clock for the show

## Context

[Proposal](proposal.md) and [reference observations](../../../docs/malaysia-concert-video-comparison.md) establish the scope. The user's Phase 5 approval supersedes the pending label in the review. The latest decisions replace the earlier scrolling credits and lyric suggestions. The sampled footage guides composition. Exact cuts, colors and particle counts are artistic estimates.

Today `src/show.ts` repeats walking and shots every 40 seconds. `live.ts`, `Rig.tsx` and `Crowd.tsx` read elapsed time separately. Feed spill blends prior frames. These dependencies can leave the wrong image or lighting after a jump.

## Goals / Non-Goals

**Goals.** Make any time directly addressable, keep both render passes consistent, preserve camera freedom and bound GPU cost at the launch.

**Non-goals.** No automatic beat detection, editable cues, uploads, media clock, audio, text production, additional spectator mode or venue rebuild. Keep the existing singer, dual spots, six musicians, tropical stage, both cabinets, floor, aisles, booth and crowd. Exclude dancers, runway, circular B-stage and delay towers.

## Decisions

### 1. Sample a single timeline before updating the scene

Use a monotonic time anchor and a show position in seconds. Sample once before the earliest scene update. Frame counting drifts with refresh rate. Accumulating deltas in individual components makes seeking dependent on how many frames ran. Use fixed cue boundaries with inclusive starts and exclusive ends, holding the last state at 395. Clamp finite seeks, ignore invalid values and preserve playing or paused state on in-range seeks. Replay resets the anchor and plays from zero.

Proposed defaults are to keep the preview moving on entry and suspend elapsed time while the tab is hidden, resuming only if previously playing. Keep the existing lightingTime review override as a paused initial position. Provide compact labeled controls and elapsed/total time in App, isolating pointer and keyboard input from camera gestures. Keep per-frame time out of React renders. Camera navigation continues on real frame time.

### 2. Author absolute cue tracks

Evaluate lighting, performance, broadcast and crowd tracks from the same timestamp. Use bounded interpolation between keys and stable per-person offsets. Reuse small repeating motions such as blinking and footfalls underneath the directed performance. A single repeating shot list would miss the microphone offer and launch.

| Start | Stage and broadcast | Crowd and Auto hue |
| --- | --- | --- |
| 00:00 | Indigo, royal blue, cyan foliage and gentle white fans. Wide establishing view | Gentle waves, phones rising, electric magenta |
| 00:15 | Sapphire with pink rims, cyan and white sweeps. Waist-up singing, profile and audience cuts | Sway and pulse in magenta |
| 02:03 | Magenta-purple into royal blue. Brighten the crowd and alternate microphone offer and response | Raised arms and sing-along, lavender back to magenta |
| 02:28 | Cyan and white sweeps build toward amber. Wide, profile, frontal and musician cuts | Larger waves, more raised phones, brighter magenta |
| 03:30 | Tighter framing as the singer returns toward center | Continue the build |
| 04:23 | Sharp gold and warm white accent. Wide reveal then singer reaction | Cheer and lift hands, retain magenta |
| 04:38 | Blue-violet nebula, amber truss and warm band spots. Singer acknowledges crowd and band | Applause, continued recording and soft lavender |

Use 1–3 second fades around ordinary changes. Place shot boundaries explicitly so all live shots last 4–10 seconds, including the final 15 seconds split into two shots. Interpolate tracking and zoom within each shot. Keep planted feet, grip, approximately ±6 m travel and follow-light aiming consistent across transitions.

### 3. Separate broadcast cadence from show simulation

Keep one shared target with the existing High, Medium and Low resolutions and 30/30/20 FPS cadence. Derive capture ticks from absolute show time. Sample poses and audience batches at the scheduled tick for the feed, then restore the exact viewer time, layers and visibility before the main pass. Skip missed ticks. Force a fresh image on seeks, cuts, replay and paused setting changes. Keep spectator exposure tied to view coverage and reset stale adaptation on discontinuities.

Replace history-dependent spill blending with a deterministic color envelope sampled from shot and transition keys, retaining local falloff and current image color contribution. Avoid GPU readback. At 278 seconds switch the shared target to procedural stars and slowly moving noise clouds, suspending live camera rendering. Reuse LED detail, spill and reflection controls. Seeking back restores the live pass immediately.

### 4. Keep preference and cue state separate

Use Auto for missing preferences. Treat a valid existing `carnival.wand` hue as a manual selection and persist explicit Auto as well. Fall back to session state when storage is unavailable. Resolve visible hue once for near geometry, distant sprites, glow and local tint in both passes. Apply brightness pulses independently. Visibility suppresses all wand contributions while retaining the choice. Writing automatic hues into the preference would erase the override.

### 5. Compute each flake from its age

Use a seeded instanced batch of two-sided metallic rectangles. Derive launch position, velocity, drag, flutter, angular speed and lifetime from stable particle IDs. Evaluate displacement analytically from age relative to 263 seconds, with gravity, bounded terminal speed, lateral drift and a slow tail of high-drag flakes. Cull expired and below-floor particles. Integrating from the previous frame would require replaying the burst on every seek.

Start with 30,000–50,000 particles on High, subject to profiling. Use stable subsets for Medium and Low. Favor opaque glints from the moving lights over many overlapping transparent layers. Skip inactive batches and retain the front audience footprint. Check the wide feed as well as the spectator pass.

## Risks / Trade-offs

- **Stale frame after scrubbing** → Compare cue state and fixed-view captures after direct, reverse and continuous playback, including repeated seeks within one feed tick.
- **Crowd occlusion** → Retain seeded ownership and staggered foreground gestures. Inspect Row D through the interaction and launch.
- **Peak GPU load** → Measure two windows per view, proposed 01:45–02:45 and 04:10–05:10, each with 10 seconds of preceding warm-up. The latter includes 28 seconds of live feed followed by 32 seconds of nebula. Count updates only during actual live time. Reuse the slowest 1% interval calculation in scripts/verify-performance.mjs. Tune overdraw and density before reducing visual coverage. Report misses explicitly.
- **Regression evidence** → Existing scripts assume Phase 5 output paths and shot weights. Isolate Phase 6 results and preserve earlier captures and raw measurements.

## Migration Plan

No server or data migration is needed. Read existing manual hue values in place. Rollback restores the Phase 5 preview and its prior timing. Its existing hue reader falls back to electric magenta for Auto.
