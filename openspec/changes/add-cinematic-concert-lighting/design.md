# Design

## Context

App uses a flat Canvas, basic vertex-colored meshes and a short-window FPS meter. stageGeometry emits positions and shaded colors without normals. Stage draws separate sRGB canvas textures. Night writes sky, fixture and seeded point colors directly. The [Phase 2 measurements](../../../docs/phase-2-review.md) at 1440 × 900 cannot establish 1080p headroom.

## Goals / Non-Goals

Keep the camera and layout independent of the rendering pipeline. Make identical preview instants available for visual comparisons. Avoid a second scene camera, full-scene ray tracing, per-seat lights and show timing infrastructure.

## Decisions

### One linear rendering path

Use one React Three Fiber render owner and existing Three.js render targets. Render opaque surfaces and depth first, then composite shafts, haze, points and occlusion-tested source flares. Extract only designated luminous highlights into a reduced-resolution bloom chain before applying exposure, a highlight roll-off and one final sRGB conversion. Convert Night's display-oriented shader colors to linear inputs and calibrate the point halo against the original cores to avoid double glow. Keep the HTML controls outside this path. Resize targets with the drawing buffer and release replaced resources on resize, preset changes and unmount.

### Shared fixture motion

Start with 14 truss-mounted heads on High. Use a deterministic elapsed preview clock and offset smooth fan and crossing cycles. Share fixture transforms between heads, tapered shaft volumes and surface highlights. Allow verification to freeze time without exposing playback UI. Bound noise sampling to the stage and sweep region. Use depth to shorten shafts at opaque geometry and fade intersections. This limits fill cost compared with full-stadium volumetric integration. Disabling beams removes shafts and their moving highlights. Disabling haze removes drifting density variation and ambient mist while leaving visible soft shafts.

### Hybrid materials

Keep ordinary venue materials and the existing positions. Generate flat normals and surface identifiers for the batched stage triangles, separating base tint from baked directional shading. Use custom shading for crystal iridescence, metallic highlights, deck reflections, LED pixel detail and distance-aware pink points. Fade the LED grid when projected pixels become too small to distinguish.

Derive a linear color per screen once from its own artwork. Apply orientation and smooth distance falloff to local diffuse spill. Approximate blurred screen reflections with projected, softened color patches and moving highlights with broad specular lobes. This avoids rendering the stadium again. Switch reflection and spill contributions separately. Use contrasting temporary textures only for verification.

### Exposure and repeatability

Estimate stage coverage from projected stage bounds and viewing direction. Smooth a bounded exposure target toward a settled value in 1–2 seconds using elapsed time. This proxy excludes audience points and transient beams, avoiding brightness changes from toggling the crowd or a crossing sweep. Use a calibrated fixed value when disabled. Compare captures at equal animation time after exposure settles.

### Graphics settings

Keep quality and seven booleans separate in App. Proposed defaults for tuning are 14/12/12 heads on High/Medium/Low, with progressively lower haze resolution, blur samples and reflection detail. Preserve switch choices across preset changes and skip disabled passes. Keep full output resolution on High. Default to a collapsed panel. Isolate pointer and wheel events from camera controls. Validate a versioned localStorage entry, handle read/write failures in memory and reset only graphics settings.

### Benchmark protocol

Use production desktop Chrome with acceleration verified, an active tab and a 1920 × 1080 drawing buffer at DPR 1 on Apple M4 Pro. Record browser, GPU, refresh rate when available and actual dimensions. Keep all switches and lightsticks on. For each preset and each view, warm up for 10 seconds then capture 60 seconds of consecutive frame intervals. Use centered 1× and 3× and replay the same timed Orbit drag path at a fixed dolly distance. Document the path for repeat runs.

Calculate average FPS as frames divided by elapsed seconds. Define 1% low as 1000 divided by the mean of the slowest 1% of frame intervals in milliseconds, rounding the sample count up. Retain intervals and report per-view results. High must meet both thresholds independently in all three views. Medium and Low are diagnostic. Do not silently reduce quality or substitute the HUD estimate. Report unavailable hardware or interrupted samples as unverified.

## Risks / Trade-offs

- Dense pink points can merge under bloom. Compare lit and unlit frozen views at 1× and inspect crystals at 3×.
- Projected reflections and exposure estimates can look wrong from behind the stage. Check rear and oblique Orbit views and attenuate back-facing contributions.
- Transparent overdraw can exceed the 16.7 ms frame budget. Profile individual switches and optimize reduced-resolution passes before retesting High.

## Migration Plan

Capture the current baseline before integrating the render path. Keep the original static materials recoverable through source history or a local snapshot. Roll back the rendering and panel changes together if necessary. The isolated graphics preference key can remain unused.
