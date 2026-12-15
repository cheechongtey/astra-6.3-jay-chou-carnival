# Phase 1 visual review

Open the desktop preview with `pnpm dev`. The camera starts at the virtual Front Center, Row D seat. Drag to look around and scroll to change magnification. Choose Orbit to inspect the stadium, drag to rotate and scroll to move closer or farther away. Re-center restores the original 1× view and keeps the current lightstick setting.

## Views

The production build ran in Chrome 158 on Apple M4 Pro via ANGLE Metal at 1440 × 900, device pixel ratio 1, with a 55° vertical field of view at 1×. FPS values are short samples at capture time. Later show effects and crowd animation will change the workload.

| View | Observed FPS | Review focus |
| --- | ---: | --- |
| [Front Center with lights](../output/playwright/seat.png) | 120 | Does the stage feel the right distance away? Are both screens clear? |
| [Same seat without lights](../output/playwright/unlit.png) | 109 | Check the elevation, floor aisles and control booth. |
| [Wide Orbit](../output/playwright/orbit.png) | 120 | Check the stadium proportions and open roof. |
| [Interior Orbit](../output/playwright/inside.png) | 120 | Inspect floor labels and separation between tiers. |

## Calibration

The [handoff](concert-simulator-handoff.md) records the source references. The approved Phase 1 scope supersedes its 208/210/212 presets. The 2020 schematic guides the block positions and labels. It does not identify an exact center seat for 2023.

The virtual camera sits 1.2 m above the fourth tread of the estimated second tier, 19.7 m above the floor at the centerline. Its horizontal distance to the stage reference is 184.4 m. Bowl radii, tier elevations, row spacing, roof dimensions, stage and booth sizes and light density remain adjustable estimates. The stage graphics are static placeholders.

## Checks

- At all four zoom levels the measured eye stayed at (0, 19.7, 120.4) m. Seat drag changed direction. Wheel input stopped at 0.6× and 3×.
- Re-center during Orbit motion and switching back to Seat restored the original position, direction and 1× zoom.
- The production preview restored identical central scene pixels after two light toggles in Seat and in stationary Orbit. Returning from Orbit with lights off matched the unlit opening view.
- The canvas fit 1080 × 720 and 1440 × 900. Lint and build passed. Vite flagged the 1.15 MB JavaScript chunk. Chrome reported the Three.js Clock deprecation warning and no production console errors.

## Decision

The user visually approved Phase 1 on 15 December 2026. All 15 tasks in `build-stadium-and-seat-camera` are complete. Continue with the [Phase 2 scope review in a new chat](concert-simulator-handoff.md#resume-in-a-new-chat).
