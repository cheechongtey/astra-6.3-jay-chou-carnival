# Phase 3 visual review

**15 December 2026 · `add-cinematic-concert-lighting` · Implementation complete · Visually approved on 15 December 2026**

## What to review

Start with [Row D at 1×](../output/phase-3/seat.png) and [12 seconds of moving light](../output/phase-3/motion.mp4). Look for gentle white fans crossing in purple haze above the pink audience. Compare the [approved Phase 2 view](../output/phase-2/seat.png). The [3× capture](../output/phase-3/detail.png) shows the arch facets, luminous trim, metallic highlights and both static displays.

| Other evidence | Review focus |
| --- | --- |
| [Lightsticks off](../output/phase-3/unlit.png) | Stage brightness and unobstructed sightline |
| [Overhead](../output/phase-3/overhead.png) | All 18 blocks, clear aisles and control booth between C3 and C4 |
| [Oblique](../output/phase-3/oblique.png) | Depth, drifting haze and fixture origins |
| [Rear](../output/phase-3/rear.png) | Opaque roof and cabinet backs |
| [Graphics](../output/phase-3/graphics.png) | Presets, seven switches and reset |

Run `pnpm dev` for continuous motion. For matched views, append `?lightingTime=2.5` to the preview URL and let exposure settle for two seconds. The production screenshots use 1440 × 900 at DPR 1. The video records only the canvas and uses the running clock. No media or show cues drive the preview.

## Lighting and estimates

High uses 14 heads. Medium and Low use 12 and smaller bloom buffers. These counts, the truss attachment points, sweep paths, color and intensity are artistic estimates. The [Phase 2 dimensions](phase-2-review.md) remain estimates. The shaders approximate shafts with tapered camera-facing surfaces and drifting haze with layered noise. Very oblique views can reveal the layers. Screen spill uses each artwork's sampled linear color. Deck reflections use softened color patches and directional highlights. Exposure uses stage position in the view as a brightness proxy. These choices avoid another scene render.

## Checks

- Lint and production build passed. Vite warned about the 1.16 MB JavaScript chunk. Chrome logged the existing Three.js Clock deprecation and no runtime errors.
- Seat stayed at (0, 19.7, 120.4) m at 0.6×, 1×, 2× and 3×. Drag changed direction. The frozen scene matched after Seat return, Re-center, lightstick restoration and reload. Lightstick changes left the sampled arch unchanged.
- Exposure settled between 1 and 1.65 in approximately 1.8 seconds in either direction and stayed at 1 when disabled. The live texture count stayed at nine across four resizes.
- Changing only the left artwork from pink to blue in a temporary test changed the adjacent truss and deck. The sampled right side was identical. Disabling spill removed the local color difference with bloom and reflections off. Original artwork is retained.
- Exercised every switch, preset, collapse, persistence, reset, malformed storage and unavailable storage. Switching quality retained individual overrides. Fixed beam-tip streaks and a shader time discrepancy after toggling effects, then repeated the comparisons.
- Stage vertex positions matched the [source snapshot](../output/phase-3/phase-2-source.tgz). All ten [prior capture checksums](../output/phase-3/references.sha256) matched. The floor remains free of a runway, circular B-stage and delay towers.

## Performance

Production build in headless Chrome 159.0.8154.59 using ANGLE Metal on Apple M4 Pro. The drawing buffer was 1920 × 1080 at DPR 1 with all effects and lightsticks on. Each view gets 10 seconds of warm-up and 60 seconds of measured animation frames. Orbit holds the default 76 m distance and drags horizontally from viewport center by ±400 pixels in a 12-second sine cycle.

The [benchmark script](../scripts/lighting-benchmark.cjs) checks the GPU and resolution. Run `node scripts/lighting-benchmark.cjs --check` for the interval and warm-up tests. With Playwright available to Node, pass a local production preview URL as the first argument to record new measurements. The 1% low is 1000 divided by the mean of the slowest 1% of frame intervals in milliseconds, rounded up to a whole number of samples. Each High view needs at least 58 FPS average and 50 FPS for the 1% low. Lower presets are diagnostic.

| Quality | View and frame intervals | Frames | Average FPS | 1% low FPS |
| --- | --- | ---: | ---: | ---: |
| High | [1×](../output/phase-3/High-1×.json) | 3601 | 60.00 | 59.52 |
| High | [3×](../output/phase-3/High-3×.json) | 3601 | 60.00 | 59.52 |
| High | [Orbit](../output/phase-3/High-Orbit.json) | 3601 | 60.00 | 59.52 |
| Medium | [1×](../output/phase-3/Medium-1×.json) | 3601 | 60.00 | 59.52 |
| Medium | [3×](../output/phase-3/Medium-3×.json) | 3601 | 60.00 | 59.52 |
| Medium | [Orbit](../output/phase-3/Medium-Orbit.json) | 3601 | 60.00 | 59.52 |
| Low | [1×](../output/phase-3/Low-1×.json) | 3601 | 60.00 | 59.52 |
| Low | [3×](../output/phase-3/Low-3×.json) | 3601 | 60.00 | 59.52 |
| Low | [Orbit](../output/phase-3/Low-Orbit.json) | 3601 | 60.00 | 59.52 |

All three High views passed. Frame pacing was effectively capped at 60 FPS across presets. These samples do not establish spare GPU capacity for later crowds or performance on other devices. The earlier 1440 × 900 observations used a different protocol.

## Decision

The user confirmed visual approval on 15 December 2026 at Phase 4 intake. Keep this change unarchived. The approved lighting and camera behavior remain the baseline for the animated crowd.
