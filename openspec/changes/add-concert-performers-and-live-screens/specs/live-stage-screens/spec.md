# Live stage screens

## Purpose

Give distant spectators an independent live view of the same performance on both stage displays.

## ADDED Requirements

### Requirement: Shared live direction
Both displays SHALL show the same correctly oriented live image, independent of spectator controls, with smooth tracking and varied framing.

#### Scenario: Observe a complete shot cycle
- **WHEN** the preview cycles through its camera views
- **THEN** frontal waist-up singing predominates, with side profile, audience reaction, wide stage and face close-up shots also present
- **AND** visible gestures match the onstage pose at capture time, faces stay in frame and wide shots contain no recursive screen images

#### Scenario: Look away from the subject
- **WHEN** the spectator zooms, turns, orbits or re-centers during a crowd shot
- **THEN** the feed retains its own framing and shows the same animated audience, phones and current lightsticks without holes from the spectator’s viewing direction

### Requirement: Display quality and lighting response
The displays SHALL preserve cabinet frames, distance-aware LED texture, readable imagery, dynamic glow, local spill and soft deck reflections.

#### Scenario: Change quality during playback-free preview
- **WHEN** Low, Medium and High are selected in turn
- **THEN** the shared feed targets 512 × 548 at 20 FPS, 768 × 822 at 30 FPS and 1024 × 1096 at 30 FPS respectively
- **AND** neither face stretches, freezes or goes blank during changes

#### Scenario: Compare contrasting shots
- **WHEN** the image moves between pink audience lights and blue stage scenery
- **THEN** nearby surfaces and reflections follow the displayed colors with local falloff
- **AND** switching spill, reflections and bloom off individually removes the corresponding effect while preserving live content and other settings

### Requirement: Balanced desktop performance
The preview SHALL target 60 FPS in accelerated desktop Chrome on Apple M4 Pro at 1920 × 1080, DPR 1, High, with all effects, the complete Phase 4 audience, phones, lit wands, stage dressing and performers active.

#### Scenario: Measure representative views
- **WHEN** Seat 1×, Seat 3× and moving Orbit each run for 10 seconds of warm-up and 60 measured seconds including audience and stage shots
- **THEN** each view averages at least 58 FPS with a 1% low of at least 50 FPS
- **AND** the live feed sustains its separate 30 FPS target, with actual update counts and shot coverage reported per run
