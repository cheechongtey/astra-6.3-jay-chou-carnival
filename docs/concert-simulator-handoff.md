# Carnival Simulator — project handoff

**15 December 2026 · Phases 1–7 visually approved · Phase 7 complete (19/19 tasks)**

Build a desktop 3D concert simulator inspired by the 15 January 2023 Carnival World Tour I show at Bukit Jalil National Stadium in Kuala Lumpur. Give equal weight to two experiences, judging the view from a seat and feeling present during 七里香 (Qi Li Xiang). The first view should open at spectator eye level, looking across a sea of pink lights toward the stage.

**Approved baseline.** Phase 1, `build-stadium-and-seat-camera`, completed 15/15 tasks and received visual approval on 15 December 2026. The change remains unarchived. See the [Phase 1 review](phase-1-review.md) for captures, measurements and limitations. Phase 2, `build-concert-stage`, completed 11/11 tasks and remains unarchived. Visual approval was received on 15 December 2026. See the [Phase 2 review](phase-2-review.md) for six captures, model estimates, checks and performance limitations.

## Resume in a new chat

**Phase 7 visually approved. Use in a separate chat for scope review only.**

```text
$openspec-explore

Review Phase 8 only, the cinematic HUD and advanced settings.
Read docs/concert-simulator-handoff.md, docs/phase-7-review.md
and docs/malaysia-concert-video-comparison.md. Check the repo and
OpenSpec state. Use GPT-6.1 Terra for web research.

Phases 1–7 are visually approved. Preserve Front Center, Row D,
Seat and Orbit, floor and aisles, roofed crystal stage, tropical
scenery, two 14 × 15 m screens, graphics controls, crowd, phones,
sightlines, Malaysia heart wands with Auto and four manual colors,
the singer, dual follow lights, six musicians and shared live feed.
No dancers, runway, circular B-stage, delay towers, lyrics or credits.
Keep the 395-second 七里香 show, deterministic seeking, all cues,
04:23 confetti, 04:38 text-free nebula and 06:35 hold.
Preserve visual-only and private local playback, media sync,
Live/Video switching, full-frame video with blurred fill, volume,
mute, error recovery, cleanup and the 1080p performance targets.

Discuss one decision at a time. Review HUD layout, pink accents,
seat and mode indicators, phase scrubber, media controls, idle
auto-hide and keyboard focus, clean screenshots, advanced settings,
preference persistence and performance. Decide which settings belong
in Phase 8. Ask before creating artifacts. Do not implement or archive.
```

Follow [AGENTS.md](../AGENTS.md) at every phase boundary. Generate the next chat prompt automatically and wait for explicit visual approval before advancing.

## Confirmed product decisions

| Area | Decision |
|---|---|
| Visual target | B+ semi-realistic 3D with a photorealistic nighttime atmosphere. Prioritize lighting, stadium scale, crowd density and stage visibility. |
| Platform | Desktop browsers only. Target 60 FPS with configurable effects. Phase 3 targets Apple M4 Pro at 1920 × 1080, DPR 1, High in accelerated desktop Chrome. |
| Accuracy | Reference-based reconstruction. Keep estimated measurements and seating assignments identifiable and adjustable. |
| Camera | Seat and Orbit only. Keep the pointer visible and unlocked. No free-fly mode. |
| Assets | Hybrid. Generate the bowl, tiers, seating and structural elements procedurally. Use optimized rigged models for performers and nearby people, custom stage assets and instancing for distant crowds. Check asset licenses before use. |
| Playback | Visual-only, local audio and local video. Support play, pause, seek, replay and optional uploaded footage on the side screens. Keep local media in the browser. |
| Synchronization | Fixed 395-second timeline for v1. No automatic beat analysis, adjustable offsets or editable phase markers yet. |
| Delivery | Separate OpenSpec changes. Present each phase for visual review and wait for explicit user approval before advancing. Delegate web research to a cheaper model such as GPT-6.1 Terra when available. |

### Camera and controls

- **Seat** — Drag to look around from a fixed eye position. Use the wheel for optical zoom. Offer 0.6x, 1x, 2x and 3x. Re-center restores the single seated Front Center, Row D view at 1x. Level 2 is an estimated elevation. The map has no numbered stand at this centerline. Use concert map identifiers for labeled stands. Multiple seats and selection controls are deferred.
- **Orbit** — Drag around a target and use the wheel to dolly smoothly. Preserve the selected seat so the user can return to it. Include subtle idle cursor parallax.
- **Cinematic HUD** — Minimal translucent dark controls with pink accents, seat and mode indicators, phase scrubber, volume and playback controls. Auto-hide after roughly three idle seconds and allow a completely clean screenshot.
- **Advanced panel** — Future options include seat and row, seated or standing eye height, crowd density and obstructions, lighting and bloom, graphics quality, media selection, crowd volume and performance stats.

### Stage, crowd and atmosphere

- **Stage** — Preserve the roofed end stage, crystal palace arch with subtle Carnival ornaments and two 14 × 15 m physical LED cabinets. Exclude the thrust runway, circular B-stage and delay towers.
- **Screens** — Both displays share one live camera feed. The Phase 6 ending is text-free. Omit lyrics and credits. Local video defaults to both cabinets over a blurred fill. Live remains selectable. The nebula takes priority at 04:38.
- **Performers** — The user supplied a portrait for the articulated Jay Chou character. Use the metallic blue-silver song outfit, no cap, microphone, approximately ±6 m of travel and warm front and purple rear tracking lights. Keep six musicians and no dancers.
- **Reactive crowd** — Mix standing and seated spectators, varied hair and clothing, waving heart wands, raised phones, friends interacting and occasional obstructions. Coordinate waves, sing-alongs and the confetti reaction with authored cues. Keep ambient cheering optional.
- **Performance starting points** — Detailed people within 5 m, simplified animated models to 20 m, instanced figures to 60 m and silhouettes with glowing sticks beyond. Tune these distances with profiling. Use per-person timing offsets to avoid uniform motion.
- **Lighting** — Moving heads, volumetric beams in animated haze, bloom, LED spill, reflections, flare, exposure adaptation and light on the crowd and confetti. Make expensive effects adjustable.

## Fixed show timeline

The user's [Malaysia 2023 performance reference](https://www.youtube.com/watch?v=I53vTEeBhxY) and supplied notes define the creative target. The [video comparison](malaysia-concert-video-comparison.md) records sampled frames. Treat exact colors and cue boundaries as authored estimates. The authored palette favors hot pink and magenta (`#FF1E7A`, `#FF4DA6`) with scattered white phone screens.

| Time | Stage and lighting cues |
|---|---|
| 00:00–00:14 | Royal blue and indigo (`#0A1970`, `#060B28`), tropical foliage in cyan and pink (`#00E5FF`, `#FF2A85`), emerald-cyan pods (`#00F5D4`) and cool-white beams. |
| 00:15–02:02 | Verse and first chorus. Sapphire wash (`#0F34A8`), shared live shots, pink rim lighting, sweeping white/cyan spots and pulsing lightsticks. |
| 02:03–02:27 | Crowd interaction. Trusses shift from magenta-purple (`#D500F9`) to royal blue (`#1E40FF`). |
| 02:28–04:22 | Final chorus. Build cyan/white sweeps into amber-gold (`#FFAB00`, `#FFD54F`). |
| 04:23–04:37 | Launch dense silver and gold confetti at **04:23** with a wide reveal, warm white and amber light. |
| 04:38–06:35 | Both screens show a text-free blue-violet nebula with drifting stars and clouds. Keep warm light on the band. Let confetti continue falling. |

Use elapsed show time for visual-only playback. Preserve deterministic seeking when adding media time. Short recordings return to silent visuals. Longer ones stop at 06:35.

## Evidence and limits

| Evidence | How to use it |
|---|---|
| [Malaysia Stadium Corporation brochure](https://stadium.gov.my/images/dokumen/venues/About-Us-KLSC.pdf#page=5) and [venue page](https://www.stadium.gov.my/venues/kuala-lumpur-sports-city/tm-stadium-nasional?format=html) | Elliptical bowl, three overlapping tiers and nine-lane 400 m track. Use the brochure's 105 × 68 m football pitch as a starting scale. The venue page gives conflicting dimensions. The 85,000 capacity is a venue figure, not a concert attendance estimate. |
| [Original roof engineer](https://www.sbp.de/en/project/nsc-roof-outdoor-stadium-kuala-lumpur/) and [replacement contractor](https://catonic.my/portfolio/bukit-jalil-national-stadium/) | Open-center spoke-wheel roof. Original design lists 38 cable trusses, 66.5 m span and 38,500 m². Replacement fabric figures differ. Use the original geometry as a reference. |
| [Organizer](https://ghyculturemedia.com/services/live-events-management/jay-chou-carnival-world-tour-malaysia/) and [rescheduling history](https://www.malaymail.com/news/showbiz/2022/05/13/taiwan-king-of-mandopop-jay-chous-concert-in-kl-postponed-again-to-be-held/2058676) | Confirm the January 2023 show and why the earlier ticket plan is relevant. |
| [Original 2020 seating map inspected by Terra](https://d3lmgsai2rsy7d.cloudfront.net/xuan/media/article/2020/Jan/7569901c-dc2e-4de8-84d5-183ff31f7bb9.jpg) | A1–A6 nearest stage, then B1–B6, then C1–C6 with front-of-house control between C3 and C4. This supersedes the initial four-block idea. The plan is schematic, subject to change and has no 200-series labels. |
| [LED supplier account](https://www.lcf-led.com/articledetail/2329.html) | Describes a roofed stage with rectangular screens on both sides. Exact dimensions remain unknown. |

Still needed for calibration are a final 2023 map, identifiable front-center audience views, row spacing, tier heights, bowl radii, stage dimensions and obstruction positions. Avoid treating the [2027 seat viewer](https://www.jticketing.com/seatview/jay-chou-kl) as evidence for 2023. These gaps can remain estimates until stronger evidence is available.

## Proposed delivery sequence

1. **Stadium and cameras** — approved, including static pink lightsticks.
2. End stage, crystal palace arch and physical LED screens — visually approved.
3. Cinematic lighting, haze, bloom and shaders — visually approved.
4. Spectators, crowd reactions and animated lightsticks — visually approved.
5. Performers, band, live screens, stage scenery and Malaysia wands — visually approved.
6. Fixed 七里香 timeline, cues, confetti and text-free nebula — visually approved.
7. Local audio/video playback and synchronization — [visually approved](phase-7-review.md).
8. Cinematic HUD and advanced settings.
9. Visual refinement and performance optimization.

## Phase 2 visual review

Compare [Row D at 1×](../output/phase-2/seat.png) and [3× detail](../output/phase-2/detail.png) with the [approved Phase 1 view](../output/playwright/seat.png). Check the open arch, screen visibility and unchanged floor. The [review](phase-2-review.md) links the other views. Lint and build passed. Headless Chrome sampled 59–60 FPS at 1440 × 900. Stage dimensions remain estimates, including the 66 × 15 m deck and 22.2 m roof height.

## Phase 3 visual review

[`add-cinematic-concert-lighting`](../openspec/changes/add-cinematic-concert-lighting/proposal.md) adds a continuous deep indigo preview with purple haze, selective bloom, LED spill, soft reflections, gradual exposure and flare. Graphics defaults to High with 14 white beams. Medium and Low use 12. Fixture placement and lighting are artistic estimates. See [Row D](../output/phase-3/seat.png), [motion](../output/phase-3/motion.mp4) and the [Phase 3 review](phase-3-review.md). Lint, build, camera and preference checks passed. All three 1080p High views averaged 60 FPS with a 59.52 FPS 1% low on M4 Pro. This measures the preview before animated crowds and performers.

Phase 3 received visual approval on 15 December 2026. All prior changes remain unarchived.

## Phase 4 visual review

[`add-animated-concert-crowd`](../openspec/changes/add-animated-concert-crowd/proposal.md) is implemented. **Visually approved on 15 December 2026.** Review [Row D](../output/phase-4/seat.png), [motion](../output/phase-4/motion.mp4), [neighbors](../output/phase-4/near.png) and the [Phase 4 review](phase-4-review.md). The estimated 95% occupancy yields 53,282 people. Standing shares are fixed at 70% on the floor and 25% in the stands. About 6% use phones. Four levels of detail, coordinated gestures and alternating foreground wands preserve the view.

Lint, build, crowd checks, toggle restoration and camera checks passed. All three 1080p High views averaged 60.00 FPS with a 59.52 FPS 1% low on M4 Pro. GPU samples at 1440 × 900 do not establish the next phase's budget. Keep this change unarchived.

## Phase 5 visual review

[`add-concert-performers-and-live-screens`](../openspec/changes/add-concert-performers-and-live-screens/proposal.md) is implemented. **Visually approved on 15 December 2026.** See the [review and raw data](phase-5-review.md), [Row D motion](../output/phase-5/motion.mp4), [stage](../output/phase-5/detail.png) and [portrait](../output/phase-5/portrait.png). The layered tropical scenery, six musicians, approximately 1.75 m articulated lead, dual spots, shared feed and four selectable Malaysia wand colors are in place. The likeness, lettering, instrument contact, 40-second shot mix and scenery placement are estimates. The restored first singer version is approved.

Lint, build, targeted tests, strict validation, browser checks and all 56 prior output checksums passed. The three High views on M4 Pro at 1080p averaged 60.00 FPS with 59.52 FPS 1% lows and a 30.01 FPS feed. Keep the changes unarchived. The following phase replaces this preview loop with authored direction.

## Phase 6 visual review

[`add-concert-show-timeline`](../openspec/changes/add-concert-show-timeline/proposal.md) adds visual-only transport, automatic and manual wand direction, broadcast shots and a deterministic finale. See the [Phase 6 review](phase-6-review.md), [launch clip](../output/phase-6/motion.mp4), [controls](../output/phase-6/controls.png), [04:35 peak](../output/phase-6/cue-275.png) and [text-free ending](../output/phase-6/cue-355.png). The tab suspends playback while hidden. The show holds at 06:35. The camera remains interactive.

The cue timings and particle motion are estimates. The High, Medium and Low draws submit 40,000, 22,000 and 9,000 flakes respectively. All six 1080p High benchmark runs on M4 Pro averaged 60.00 FPS with 59.52 FPS 1% lows and 29.97–30.01 FPS during live coverage. The review details the subsequent buffer reuse fix. Lint, build, focused tests, OpenSpec validation and 29 deterministic frame comparisons passed. The bundle size warning remains. Keep all changes unarchived. The user visually approved Phase 6 on 15 December 2026. Phase 7 preserves the 395-second show and gives the nebula priority from 04:38.

## Phase 7 visual review

[`add-local-concert-media-playback`](../openspec/changes/add-local-concert-media-playback/proposal.md) received explicit visual approval on 15 December 2026. See the [review](phase-7-review.md), [landscape](../output/phase-7/landscape-media.png), [portrait](../output/phase-7/portrait-media.png) and [outro](../output/phase-7/media-278.png). Media stays in the browser. Use `src/media.ts` for clock ownership and `src/videoScreen.ts` for the shared full-frame video pass. Only audio preferences persist among media settings. Lint, build, strict validation, regression tests and 29 cue comparisons passed. Across 24 High 1080p M4 Pro runs the scene averaged 60.00 FPS with 59.52 FPS 1% lows. Chrome reported 5.2% video frame drops in Video mode and zero in Live with the same file. This remains a performance follow-up. Blur and fill brightness are estimates. The Vite bundle warning remains. HUD behavior, layout and advanced settings are open for Phase 8. Keep all changes unarchived.

## Technical checkpoint

The Vite, React and TypeScript app uses Three.js and React Three Fiber. Run `pnpm dev` for the local preview. Inspect `src/layout.ts` for scale and block placement, `src/venue.ts` for geometry, `src/Signs.tsx` for Orbit labels, `src/Stage.tsx` for the LED surfaces and illumination, `src/stageGeometry.ts` for the deck, trusses and arch, `src/Camera.tsx` for the sightline, `src/Night.tsx` for the sky, `src/audience.ts` for placement, `src/Crowd.tsx`, `src/fanGeometry.ts` and `src/fanShader.ts` for spectators and props, `src/Rig.tsx` for moving fixtures and haze, `src/Lighting.tsx` for bloom and exposure, `src/graphics.ts` and `src/wands.ts` for preferences, `src/Scenery.tsx` for the foliage, `src/Performance.tsx` and `src/ensemble.ts` for the performers, and `src/show.ts` and `src/live.ts` for performance motion and camera direction. See `src/timeline.ts`, `src/playback.ts` and `src/Transport.tsx` for clock and controls, `src/Confetti.tsx` for the finale and `src/nebula.ts` for the screen background. Preserve all earlier review images when capturing later phases.
