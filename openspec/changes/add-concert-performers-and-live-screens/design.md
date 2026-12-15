# Design

## Context

See [proposal](proposal.md) and the [comparison](../../../docs/malaysia-concert-video-comparison.md). The new scope resolves the comparison’s open stage-dressing question. Phase 4 is visually approved per the user, despite pending labels in the historical documents. Its 60 FPS samples do not measure spare GPU capacity. Stage currently derives spill once from static artwork. Crowd selects visible tiles and detail for one camera at frame priority 0.5. Lighting owns the final render at priority 1.

## Goals / Non-Goals

**Goals** — Present one coherent live performance from Row D, Orbit and the display camera. Make the silhouette, gestures and scenery readable at 1× and inspectable at 3×. Keep tests reproducible without playing a song.

**Non-Goals** — No stadium rebuild, additional spectator mode, independent screen productions, song timeline, captions, credits, confetti, media ingestion, general crowd redesign or beam-count change.

## Decisions

### Build depth inside the approved stage

Keep the 66 × 15 m deck at 2 m, 22.2 m roof height, open ribs, rear wall, steps and cabinet mounts. Place a deep blue graphic layer just forward of the rear wall, a second layer of contrasting cyan fronds behind the performers and sparse magenta leaves along the arch sides. Use batched cutout meshes with depth separation so oblique views show parallax. A single flat image would lose depth in Orbit. Keep greenery clear of performer paths, screen faces and instrument silhouettes. Draw original graphics guided by the recording.

Tint the existing stage wash royal blue over the indigo base. Add restrained cyan and magenta edge accents to the ribs. Keep the stadium dark, preserve independent effect switches and tune emissive levels with bloom on and off. The singer’s face should stay readable against the brightest leaves.

### Share one pose across both views

Use a locally packaged articulated model with facial expressions based on the supplied Jay Chou photograph. Use the song reference for wardrobe. Record provenance, permitted uses and optimization for models, textures and clips. The chat images are references, not runtime URLs or rigged assets. Avoid remote dependencies. Review a close-up before investing in the full animation set.

Drive walking, singing, blinking, breathing and gestures from a continuous preview clock honoring the existing lightingTime freeze. Blend footfalls and root travel to avoid sliding. Attach the microphone to the grip and aim it toward mouth or audience as appropriate. Walk near local z = +4 m, x = ±6 m, pausing and turning between passes. These are estimated blocking coordinates. Track the torso with a damped warm front key and purple rear rim, roughly a 3 m soft pool and subtle haze shafts. Limit direct contributions to nearby surfaces and performers to bound cost.

Use the two stepped areas near x = ±10 m. From front to back place electric guitar, keyboard and drums on audience left, acoustic guitar, bass and percussion on audience right. Check actual instrument footprints against the 1 m treads. Support larger kits on fitted level bases across adjacent steps within the riser footprint. Use separate playing loops and hand targets. Keep the stage center open.

### Direct a single independent feed

Use one offscreen camera with repeatable shot selection. Approximate time shares are frontal waist-up 45%, profile 20%, audience 15%, wide stage 10% and close-up 10%. These are creative weights, not measurements. Start with a frontal shot. Smooth tracking within shots, cut between positions and keep faces and gestures inside the nearly square active area. Use the same pose time for both passes. Avoid recording or replaying video.

Before Lighting renders the spectator view, render one due feed frame into a shared linear color target. Use camera layers to omit display faces and spectator labels, with an opaque backing for wide shots. Skip the stadium crowd for tight stage shots. For audience shots prepare separate visible instance lists and pixel scales for the feed using the same seeded people, poses and props. Reusing the spectator frustum would leave missing fans. Restore renderer state and spectator batches before the main pass. Keep the existing final post-processing pass exclusive to the viewer to avoid double exposure.

Map the same texture to both 13.6 × 14.6 m faces with correct aspect and orientation. Retain distance-aware LED detail. Reduce feed color on the GPU and smooth it over time for spill and deck reflections, retaining each cabinet’s own position and falloff. Avoid per-frame CPU pixel reads. Disable spill and reflections independently without blanking the image.

Schedule by elapsed time, dropping stale updates without catch-up bursts. Recreate and dispose targets on preset changes and unmount. Preserve the last valid image during transitions. Keep static art only as a startup fallback. Measure actual new feed frames separately from main frames.

### Match the Malaysia lightsticks

Replace the tube with a rounded, shallow-volume diffuser, layered collar and white tapered grip. Use two outward-facing red decals with correct reading direction. Preserve hand anchors and staggered waves. Fade to filled heart silhouettes and then small light sprites with distance. Share color across near geometry, distant lights, glow and local tint. Use a labeled global selector next to the existing toggle. Proposed default is electric magenta, closest to the approved pink crowd. Store the selection independently of visibility, preserving existing preferences. Match the photos by eye under the preview lighting.

## Risks / Trade-offs

- Camera cuts and audience batches may exceed the frame budget → profile feed and main passes separately, reuse buffers and cull unseen geometry before considering changes to agreed quality.
- Filled hearts and bright leaves may obscure the singer → check complete foreground cycles and compare against Phase 4 at both zoom levels, adjusting brightness and placement before altering sightlines.
- Reference photos show limited angles → identify inferred details and obtain visual review of the likeness, costume and both printed faces. Exact geometry and color remain estimates.

## Migration Plan

Keep earlier changes and captures intact. Isolate new review output under output/phase-5. Retain recoverable Phase 4 sources for rollback given the uncommitted repository. Future spec sync must reconcile the prior static artwork and pink wand scenarios with live content and color selection. No sync or archive in this change.
