# Proposal

## Why

Before detailing the show, we need to judge stage distance, bowl scale and the feeling of looking across pink lights from one repeatable spectator viewpoint. The current Vite starter offers no way to review these together.

## What Changes

- Open a desktop night scene at seated eye level in Front Center, Row D, facing the stage at 1x. This single estimated grandstand position supersedes the 208/210/212 presets in the [handoff](../../../docs/concert-simulator-handoff.md).
- Reconstruct Bukit Jalil's three tiers, open roof, pitch and track. Use the historical concert layout for stand identifiers, floor blocks and control booth. Show a stage silhouette with two screen placeholders.
- Provide Seat and Orbit controls, zoom, re-centering, a static pink lightstick toggle and an FPS readout.
- Present matching seat views with lights on and off, a wide Orbit view and performance observations for explicit visual approval before Phase 2.
- Defer seat selection, detailed staging, cinematic effects, people, show cues, playback and the finished HUD.

## Capabilities

### New Capabilities

- `concert-venue` covers the stadium, concert layout, night preview and frame-rate display.
- `spectator-camera` covers the fixed viewpoint, looking around, zoom, Orbit inspection and return to the seat.

### Modified Capabilities

None.

## Impact

Implementation will replace the starter content and layout in `src/App.tsx`, `src/App.css` and `src/index.css` using the installed Three.js, React Three Fiber and Drei packages. All rendering and interaction remain in the desktop browser. No service, media uploads or external asset downloads are required.
