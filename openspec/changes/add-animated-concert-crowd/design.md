# Design

## Context

Night.tsx samples static points, skips about 23% of candidates and excludes the front-center arc around the viewer. Using those points as people would leave Row D isolated. Camera.tsx places the eye at (0, 19.7, 120.4) m on the second tier. Phase 3 reached a 60 FPS cap, which leaves available GPU time unknown.

## Goals / Non-Goals

Keep one stable audience across cameras, zoom and quality changes. Preserve the approved floor, roofed crystal stage, both 14 × 15 m displays, indigo effects and controls. Exclude runway, B-stage, delay towers, performers, live feeds, playback, show cues and new crowd controls.

## Decisions

### Generate people before lights

Build stable IDs from block or tier, section, row and seat using layout.ts and venue.ts. Derive positions from the existing block grid and tier treads, including front-center neighbors. Respect aisle widths and reserve the viewer's footprint. Exclude non-audience areas before counting capacity. Use seeded shuffled quotas per floor and bowl with 95% occupancy, 6% phone users overall and the specified posture ratios. These are adjustable visual estimates. Treat the previous pink coverage as a visual reference independent of occupancy. Replace only Night's audience points, retaining sky and fixtures.

### Protect the view through placement

Project the arch center and both screen faces from the fixed Row D eye. Test head and torso bounds along those rays before assigning standing places. Swap conflicting assignments elsewhere in the same zone to preserve totals. Stagger nearby raised-arm intervals and bound their reach so all three targets clear between interruptions. Review an entire repeating foreground sequence at 1× and check zoom separately. Moving the eye or hiding people on camera turns would undermine seat comparison.

### Scale detail by apparent size

Start at 1× with rigged neighbors within 5 m, simplified animated figures to 20 m, instanced low-poly figures to 60 m and silhouettes beyond. Use camera distance adjusted for zoom, with separate entry and exit thresholds to avoid flicker. Pool nearby rigs and share meshes, materials and textures. Use original or licensed assets with recorded provenance. Batch distant body parts and props by section for culling. Keep identity, posture, color and motion phase across transitions. Avoid a React component and animation mixer per distant spectator.

### Share a motion clock

Use elapsed preview time with seeded group rhythms and individual variation. Start with approximate weights of 45% waves, 25% sways, 15% holds, 10% cheers and 5% friend interactions. Blend compatible actions around fixed hips, pairing adjacent friends. Phone assignments overlap this mix. Reserve a hand for the device and use static stage artwork on a shared texture. Drive near props from hand transforms and distant props from the same reduced motion as arms. The existing lit flag hides only wands and glow. For repeatable captures sample both motion and lighting at the existing frozen preview time, leaving normal playback independent of show cues.

## Risks / Trade-offs

- Dense distant glow can saturate bloom. Compare matched Phase 3 views, tune sprite area and brightness, and check exposure with wands off.
- Zoom can promote too many rigs. Profile visible counts, draw calls and frame times. Reduce distant updates and geometry first, preserving occupancy and nearby detail. Measure GPU time when supported and report missing data separately.
- The unarchived venue delta calls lights static. Preserve stable ownership and compare at equal elapsed time. Flag that wording for future integration without editing earlier changes.

## Migration Plan

Switch the audience layer at the existing scene boundary. No stored preference migration is needed. If rollback is necessary, restore the Phase 3 point layer and detach crowd resources. Keep benchmark output and captures separate by phase.
