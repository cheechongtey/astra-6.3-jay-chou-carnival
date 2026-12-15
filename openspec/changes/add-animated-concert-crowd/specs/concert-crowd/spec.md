# Concert crowd

## Purpose

Let viewers experience a moving audience and assess how nearby spectators affect the view from Front Center, Row D.

## ADDED Requirements

### Requirement: Audience placement
The preview SHALL fill 93–97% of eligible floor and grandstand positions with scattered gaps and repeatable spectator locations.

#### Scenario: Survey the venue
- **WHEN** the viewer inspects the stadium in Orbit and reloads
- **THEN** all 18 floor blocks and audience-facing stands retain their populations and gaps
- **AND** aisles, the C3/C4 booth, the stage and areas behind it remain clear

### Requirement: Stable posture
The crowd SHALL keep 70% of floor occupants and 25% of grandstand occupants standing, rounded to whole people, with everyone else seated.

#### Scenario: Observe changing reactions
- **WHEN** spectators cheer, wave or interact and the viewer changes cameras
- **THEN** each keeps their assigned seated or standing posture

### Requirement: Spectator detail
The preview SHALL show four levels of spectator detail appropriate to apparent size in Seat and Orbit.

#### Scenario: Inspect people at different distances
- **WHEN** the viewer looks around Row D, zooms and dollies in Orbit
- **THEN** nearby people have natural proportions, simplified faces, articulated hands and varied hair, clothing, builds, accessories and skin tones
- **AND** progressively smaller people appear as simplified animated figures, low-poly bodies and moving silhouettes with legible lights, without visible gaps or duplication during transitions

### Requirement: Balanced obstructions
The preview SHALL allow brief foreground interruptions while keeping the arch and both displays generally visible from the original seated eye.

#### Scenario: Watch the default view
- **WHEN** the viewer re-centers at 1× and watches a full cycle of nearby gestures
- **THEN** occasional hands, wands or phones cross the view and move clear again
- **AND** no head, raised object or succession of gestures persistently blocks the stage center or either display

### Requirement: Ambient reactions
Spectators SHALL vary reactions over time in loosely coordinated groups without requiring media or show cues.

#### Scenario: Watch neighboring groups
- **WHEN** the preview runs without playback
- **THEN** neighbors share a rhythm with individual timing, speed and amplitude differences
- **AND** side-to-side waving, gentle swaying, quiet holds, cheering and interactions between friends are visible across the crowd

### Requirement: Animated pink lightsticks
Pink lightsticks SHALL be enabled by default and follow their owners' gestures while preserving independent visibility control.

#### Scenario: Compare near and far lights
- **WHEN** the viewer inspects moving lights near Row D and across the stadium
- **THEN** nearby heart wands stay attached to hands and distant pink lights move with their spectators, dominating the phone lights

#### Scenario: Toggle in either camera
- **WHEN** the viewer turns lightsticks off, switches cameras, re-centers and turns them on again
- **THEN** wands and their glow disappear while off and return to the same owners at the current gesture phase
- **AND** the toggle leaves spectators, phones, camera settings, graphics preferences and stage illumination unchanged

### Requirement: Phone users
The preview SHALL show 5–8% of spectators using phones, including some who also hold a wand.

#### Scenario: Observe phones over time
- **WHEN** the viewer watches phone users nearby and at distance
- **THEN** people raise, lower and reposition phones in portrait and landscape orientations
- **AND** nearby screens show static stage imagery and distant screens appear as small cool-white rectangles

### Requirement: Animated crowd performance
The full preview SHALL target 60 FPS on Apple M4 Pro in accelerated desktop Chrome at 1920 × 1080, DPR 1, High with all effects, crowd motion, phones and lightsticks enabled.

#### Scenario: Measure production frame pacing
- **WHEN** Seat 1×, Seat 3× and moving Orbit each run for 10 seconds of warm-up and 60 seconds of sampling
- **THEN** every view averages at least 58 FPS with a 1% low of at least 50 FPS using the Phase 3 benchmark method
