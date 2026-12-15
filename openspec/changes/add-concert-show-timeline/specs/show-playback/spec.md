# Show playback

## Purpose

Let a spectator play the complete visual performance and revisit any moment from a chosen viewpoint.

## ADDED Requirements

### Requirement: Fixed visual transport
The spectator SHALL have play, pause, seek, replay and elapsed time controls for the 395-second 七里香 show without loading media.

#### Scenario: Pause and scrub
- **WHEN** playback pauses and the spectator seeks to 02:10
- **THEN** the time reads 02:10 of 06:35 and all show motion holds at that moment until resumed
- **AND** seeking during playback continues from the selected time

#### Scenario: Reach the end
- **WHEN** playback reaches 06:35
- **THEN** the final scene holds without looping and Replay starts playback at 00:00
- **AND** seeking beyond either end stays within the show

### Requirement: Deterministic scene reconstruction
The show SHALL reproduce the same visual state at a given show time for identical viewpoint and settings regardless of elapsed frames, playback history or seek direction.

#### Scenario: Compare three routes to the finale
- **WHEN** the spectator plays through to 04:38, jumps there from 00:00 and seeks back there from 05:55
- **THEN** performer poses, crowd gestures, wands, lighting, both displays, reflections and individual confetti trajectories agree at that time
- **AND** the first displayed result contains no stale shot or burst from the previous position

#### Scenario: Return to the song
- **WHEN** the spectator seeks from the outro to 04:10 or replays from the end
- **THEN** both displays immediately show the corresponding live shot and no confetti or outro imagery remains

### Requirement: Spectator independence
The show SHALL preserve Front Center, Row D, Seat and Orbit controls, sightlines and graphics preferences across playback operations.

#### Scenario: Inspect a paused scene
- **WHEN** a spectator looks around, zooms, switches to Orbit, dollies and re-centers while paused
- **THEN** the show stays frozen, the broadcast framing remains independent and Re-center returns to Row D at 1×
- **AND** resuming and subsequent broadcast cuts leave the spectator's camera and graphics choices intact
