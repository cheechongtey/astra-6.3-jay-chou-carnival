# Design

## Context

The Vite app mounts React in StrictMode and still presents a starter counter. Three.js, React Three Fiber and Drei are installed. There is no scene or test harness yet. The [handoff](../../../docs/concert-simulator-handoff.md) records the venue references. The [concert schematic](https://d3lmgsai2rsy7d.cloudfront.net/xuan/media/article/2020/Jan/7569901c-dc2e-4de8-84d5-183ff31f7bb9.jpg) dates to 2020 and cannot establish an exact 2023 seat or distance.

## Goals / Non-Goals

Keep the eye, seating, lights and stage in one coordinate system so a geometry adjustment preserves their spatial relationships. Make the first frame reproducible for review. Avoid building a general seating database, media engine or settings framework.

## Decisions

### Share one procedural layout

Use metres, Y up, pitch center at the origin and stage toward negative Z. Use the brochure's 105 × 68 m pitch and the track as scale references. Generate tier profiles and radial roof supports from common dimensions. Keep bowl radii, rises, depths, overhangs, roof spans and stage dimensions together with source or estimate annotations. An imported stadium mesh would make adjustments to individual tiers harder.

Trace relative block order and stand labels from the schematic. Preserve gaps and the booth between C3 and C4. Keep pitch and track footprints beneath concert decking so markings do not cut through the floor. Use simple opaque stage and screen shapes as distance references.

### Derive a virtual seat from the tier profile

Retain Level 2 from the handoff as the estimated elevation. Use the fourth row from the front of that tier and a seated eye offset above the tread on the centerline opposite the stage. The map leaves the center unnumbered. Treat Front Center as a virtual camera anchor even across a section gap. Snapping to a numbered flank would move the sightline off axis. Expose the estimate in review notes.

### Give one controller ownership at a time

Use a single perspective camera with an immutable opening pose derived from the layout. In Seat, use pointer drag for yaw and bounded pitch. Step wheel zoom through the four presets via camera zoom so the eye never translates. Start with an estimated 55-degree vertical field of view at 1x and record it with the viewport for comparison.

In Orbit, enable target-based controls around the bowl center with damping, dolly limits and no free pan. Keep any idle cursor parallax subtle and confined to Orbit. Disable Orbit updates and clear pending motion before restoring the full opening pose on return or Re-center. Concurrent controllers could cause drift. Clean up input listeners on unmount and isolate overlay events from the canvas.

### Keep lighting comparisons repeatable

Use a dark sky, basic fill and stage illumination. Generate a seeded set of pink points from occupied seating and floor positions, excluding aisles and the booth. Batch them in a shared layer using #FF1E7A and #FF4DA6. Toggle visibility without rebuilding geometry. Individual point lights would add substantial shading cost.

Use a full-viewport canvas and compact HTML controls. Sample rendered frames over elapsed time and update the FPS display periodically to avoid React updates on every frame.

## Risks / Trade-offs

- Estimated geometry and lens choice can both affect perceived distance. Compare the 1x frame with a wide Orbit capture before tuning either.
- Roof or tier intersections can hide the stage. Inspect the eye point, near plane and forward sightline after layout changes.
- Dense points can merge into solid patches. Check both cameras with lights enabled and disabled at identical viewport sizes.
- Performance depends on hardware and resolution. Record browser, GPU when available, viewport, pixel ratio and FPS. The 60 FPS goal for the full show remains unverified by this preview.

## Migration Plan

Replace the starter view in a single client-side change. Preserve the existing entry point and build scripts. Rollback restores the prior app and styles and removes the new scene modules. No persistent data migration is involved.

## Open Questions

Which hardware and resolution should define the eventual 60 FPS benchmark? Phase 1 records observations on available hardware.
