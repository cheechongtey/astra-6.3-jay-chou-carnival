# Concert confetti

## Purpose

Recreate the golden finale over the stage and front audience while keeping playback smooth during the busiest cues.

## ADDED Requirements

### Requirement: Timed metallic confetti
Silver and gold rectangular confetti SHALL launch simultaneously from multiple stage positions at 04:23, spread over the stage and front audience, tumble and flutter under changing light and gradually settle.

#### Scenario: Cross the launch boundary
- **WHEN** playback passes from 04:22.999 to 04:23.000
- **THEN** a previously clear scene begins one upward burst sequence with the golden cue and crowd reaction
- **AND** seeking across the boundary repeatedly never stacks bursts

#### Scenario: Inspect the descent
- **WHEN** the spectator samples 04:30–04:50, 04:50–05:30 and 05:30–06:35
- **THEN** dense reflective flakes briefly obscure parts of the stage, descend and drift outward, then thin to sparse remnants against the nebula
- **AND** moving light changes the glints on individual flakes

### Requirement: Quality scaling
Graphics quality SHALL scale particle density while preserving cue timing, repeatable motion and the approved stage and crowd.

#### Scenario: Compare quality settings
- **WHEN** the spectator changes High to Medium to Low and back at a paused peak
- **THEN** lower settings reduce density and restoring High restores the original distribution without advancing show time

### Requirement: Balanced performance under show load
At 1920 × 1080, DPR 1, High in accelerated desktop Chrome on Apple M4 Pro, the show SHALL sustain at least 58 average FPS and 50 FPS 1% low per measured view with all effects, performers, crowd, phones and wands active. The live feed SHALL target 30 FPS while active.

#### Scenario: Measure the finale and live coverage
- **WHEN** Seat 1×, Seat 3× and moving Orbit each run after 10 seconds of warm-up for separate 60-second measurements covering live audience and stage direction and the confetti peak
- **THEN** each run independently meets both frame thresholds and reports actual active feed updates at 30 FPS within one frame of the expected count
- **AND** the peak run includes the launch, dense descent and nebula transition with the full High particle load
