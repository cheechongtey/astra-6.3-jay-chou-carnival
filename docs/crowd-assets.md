# Crowd assets

All Phase 4 people, clothes, hair, shoes, bands, earrings, caps, heart wands and phone artwork are original procedural shapes in `src/fanGeometry.ts` and `src/fanShader.ts`. No downloaded character, animation clip, photo, video or additional license is required. The phone image is a static miniature drawn from an arch and two rectangles.

The local rig faces negative Z. The shader pivots each upper arm from the shoulder and its forearm from the elbow. Wand and phone attachment points use those same transforms. The hip offset selects the matching bent or straight leg geometry. Nearby fingers are modeled around a grip. Faces and accessories are simplified, and neighboring people have no collision solver.

Run `node scripts/crowd-test.mjs` on Node 24 to check placement, model bounds and counts. The first four counts exposed on the canvas by `?crowdStats` are the submitted batches from most detailed to least detailed. The remaining counts are lightstick and phone instances. These counts include some figures outside the view within visible tiles.
