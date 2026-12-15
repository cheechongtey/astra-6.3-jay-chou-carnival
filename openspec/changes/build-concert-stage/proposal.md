# Proposal

## Why

The approved Row D view establishes the stage distance, but the painted arch and screen placeholders hide how the stage will look from an angle. Phase 2 gives viewers a physical stage to inspect before lighting and performers arrive.

## What Changes

- Retain the roofed end stage at its current scale and position. Add visible trusses and stepped platforms within the deck.
- Frame an open performance area with a layered crystal palace arch, silver ribs, static light strips and subtle Carnival ornament.
- Place one 14 × 15 m physical LED assembly on each side with static artwork and rear supports.
- Preserve Front Center, Row D, Seat and Orbit controls, the pink lightstick toggle, night setting and floor layout. Exclude the thrust runway, circular B-stage and delay towers.
- Defer cinematic effects, animated crowds, performers, live feeds, captions, playback, show cues and confetti.

## Capabilities

### New Capabilities

- `concert-stage` covers the physical end stage, crystal arch, flanking displays and visibility from the approved seat.

### Modified Capabilities

None in the main spec inventory. The unarchived Phase 1 venue scenario describes placeholders. Phase 2 retains the two screen positions and replaces the placeholder structures.

## Impact

The React Three Fiber scene in `src/App.tsx` will separate staging from `src/venue.ts` and `src/Signs.tsx`, using the existing layout coordinates. No new service, media input or dependency is expected.
