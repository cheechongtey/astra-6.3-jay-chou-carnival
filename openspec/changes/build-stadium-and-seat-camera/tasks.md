# Tasks

## 1. Stadium and concert layout

- [x] 1.1 Replace the starter counter and styles with a full-window night scene. Run `pnpm dev` and verify that resizing the desktop viewport preserves proportions without scrollbars.
- [x] 1.2 Define metre-based dimensions with reference and estimate annotations. Check the pitch measures 105 × 68 m and the nine-lane track has a 400 m reference lap.
- [x] 1.3 Generate the elliptical bowl, raked rows, aisles and radial roof. Inspect from above and from the side for three distinct overlapping tiers and a clear roof opening.
- [x] 1.4 Lay out the grandstands and concert floor. Compare identifiers against the schematic, count six blocks in each A/B/C band and verify the booth fits between C3 and C4.
- [x] 1.5 Add the end-stage silhouette and two screen placeholders. Verify one screen sits on each side and the A blocks are nearest the stage.

## 2. Spectator camera

- [x] 2.1 Derive the virtual Front Center, Row D eye position from the Level 2 profile. Reload and verify the stage is centered at 1x above the floor with no seat selectors or invented section number.
- [x] 2.2 Implement Seat drag and wheel zoom. Inspect eye coordinates during drag and all four zoom steps, check both limits and verify the cursor remains unlocked and stops rotating the view on release.
- [x] 2.3 Add Orbit rotation, smooth dolly and subtle idle parallax. Verify a wide view fits the roof and bowl and the wheel can move back toward the target.
- [x] 2.4 Add mode and Re-center controls. Repeat transitions during Orbit motion and after Seat zoom, checking the original 1x framing returns without drift or duplicate inputs.

## 3. Night preview and monitoring

- [x] 3.1 Populate occupied areas with static pink lights enabled at launch. Verify aisles and booth remain clear and both screens are legible from the seat.
- [x] 3.2 Add a lightstick toggle. Compare before and after in both modes for identical point placement, camera framing and base lighting, then verify Re-center preserves the toggle.
- [x] 3.3 Display measured FPS. Check that readings update during navigation and light changes without covering the stage or intercepting scene input outside the controls.

## 4. Integrated visual review

- [x] 4.1 Run `pnpm lint` and `pnpm build`, then open the production preview in a desktop browser and check for rendering or console errors through a complete Seat–Orbit–Seat cycle.
- [x] 4.2 Capture matching 1x seated images with lights on and off plus a wide Orbit image. Record field of view, viewport, pixel ratio, browser, available hardware details and observed FPS for each view.
- [x] 4.3 Present the captures, remaining estimates and camera checks for review of stadium proportions, stage distance and atmosphere. Confirm the review package includes all three views and clearly identifies the virtual seat.

## Workflow follow-up

- Wait for explicit visual approval before starting Phase 2 as a separate change.
