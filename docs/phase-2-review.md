# Phase 2 visual review

## Model estimates

The 66 × 15 m deck is 2 m high at Z = −64 m. Its front edge at −56.5 m leaves 5.5 m before the central A blocks. The 68 × 11 m canopy reaches 22.2 m. These dimensions preserve the Phase 1 model. They are estimates for the simulator.

## Review status

**15 December 2026 · `build-concert-stage` · Implementation complete and visually approved.** All 11 tasks cover the stage, verification and review package. The [Phase 1 baseline](phase-1-review.md) remains approved.

The four nested arches sit 1.65 m apart. Their faceted colors, jewel crown and static strips are artistic choices. The two 14 × 15 m cabinets sit at X = ±24 m and Y = 10.5 m. Each inset face measures 13.6 × 14.6 m and shows an original static star design. The opening stays empty for future performers.

## Visual evidence

Production preview in headless Chrome 158.0.8127.108, Apple M4 Pro via ANGLE Metal, 1440 × 900, DPR 1, 55° vertical field of view at 1×. FPS is a short sample per view.

| Capture | FPS | Inspect |
|---|---:|---|
| [Row D at 1×](../output/phase-2/seat.png) | 60 | Both screens and the crown fit within the approved silhouette. |
| [Lightsticks off](../output/phase-2/unlit.png) | 60 | The central aisle and control booth stay clear. |
| [Row D at 3×](../output/phase-2/detail.png) | 59 | Facets, crown, open center and screen artwork. |
| [Overhead](../output/phase-2/overhead.png) | 60 | All 18 blocks and the booth between C3 and C4. |
| [Oblique](../output/phase-2/oblique.png) | 60 | Rib spacing, cabinets and side trusses. |
| [Rear](../output/phase-2/rear.png) | 60 | Both sets of display supports. |

Phase 1 recorded 109–120 FPS. This headless run sampled 59–60 FPS. The runs do not establish how much rendering time the stage added. The subsequent Phase 3 plan defines a separate 1080p benchmark. Its results remain open.

## Checks

- Lint and production build passed. Vite warned about the 1.15 MB JavaScript chunk. Chrome reported the existing Three.js Clock deprecation and no console errors.
- Browser matrix checks showed the seated eye at (0, 19.7, 120.4) m at 0.6×, 1×, 2× and 3×. Drag changed direction at 3×. Toggling lightsticks preserved the sampled arch pixels.
- Returning via Seat and Re-center with lights off restored identical central scene pixels at 1×. Re-enabling the lights matched the opening scene. The four Phase 1 image checksums were unchanged.
- The first 3× inspection exposed steps crossing the inner ribs. Moving the risers behind them cleared the opening. Both screens remain visible at 1× and 3×. No runway, circular B-stage or delay towers were added.

## Decision

The user approved the seated composition, arch and displays on 15 December 2026. The change remains unarchived. See the [handoff](concert-simulator-handoff.md) for the Phase 3 lighting review prompt and proposal.
