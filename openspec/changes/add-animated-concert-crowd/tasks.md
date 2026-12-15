# Tasks

## 1. Placement and posture

- [x] 1.1 Generate eligible positions across all 18 blocks and audience tiers. Test for Row D neighbors, clear aisles, reserved viewer space and no occupants in the booth or behind the stage.
- [x] 1.2 Assign seeded occupancy, posture, appearance and phone ownership. Test repeatability, 93–97% fill per zone, 70% floor and 25% stand occupants upright, and 5–8% phone users overall.
- [x] 1.3 Protect the default sightline by swapping conflicting posture assignments. Test projected head and torso bounds against stage center and both displays and recheck totals.

## 2. Spectator rendering

- [x] 2.1 Prepare varied semi-realistic rigged neighbors and simplified variants. Record asset sources and licenses and inspect seated and standing anatomy, faces, hair, clothing and hands under indigo lighting.
- [x] 2.2 Integrate nearby rigs and batched distant bodies in the scene. Inspect all four detail bands with lights off and check row alignment, ground contact and clear aisles from Orbit.
- [x] 2.3 Add zoom-aware transitions and section culling. Exercise 0.6×, 1×, 2×, 3× and Orbit dolly in both directions and check for flicker, disappearing sections and duplicate people.

## 3. Reactions and props

- [x] 3.1 Implement group rhythms, independent variations and all five reaction types. Test repeated time samples for stable poses, fixed posture, paired interactions and motion continuity through detail changes.
- [x] 3.2 Replace the static audience points with hand-held heart wands and distant moving lights. Verify the same owners at matched times, no residual glow when off and no animation restart on toggle.
- [x] 3.3 Animate portrait and landscape phones with static near artwork and distant cool-white rectangles. Check dual-prop hand placement, raising and lowering, pink dominance and phone visibility with wands off.
- [x] 3.4 Stagger foreground gestures. Record a full nearby cycle at Row D 1× and verify brief crossings clear without sustained blockage of the center or either screen.

## 4. Integrated performance and review

- [x] 4.1 Run pnpm lint, pnpm build and node scripts/lighting-benchmark.cjs --check. Confirm the production preview loads without new runtime errors.
- [x] 4.2 Compare matched Seat, zoom, lights-off and overhead Orbit captures against Phase 3. Verify Re-center, graphics overrides, lighting stability, unchanged stage and floor geometry, and all three excluded structures remain absent.
- [x] 4.3 Save benchmark results separately under output/phase-4. Verify accelerated M4 Pro Chrome, 1080p DPR 1, High, all effects, visible props and live motion. Measure 10 s warm-up and 60 s sampling per 1×, 3× and moving Orbit view. Require ≥58 FPS average and ≥50 FPS 1% low in each.
- [x] 4.4 Record draw calls, visible detail counts and GPU timing where available. If needed, tune distant batches, geometry and update rates and repeat the visual and performance checks without reducing occupancy.
- [x] 4.5 Update the handoff and docs/phase-4-review.md with actual completion, evidence links, estimates, checks, open issues and the Phase 5 prompt for use after visual approval. Verify links and earlier captures, then present the review and wait for approval.
