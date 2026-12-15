# Spectator camera

## Purpose

Give the viewer a repeatable seated sightline and a way to inspect the surrounding stadium without losing that reference.

## ADDED Requirements

### Requirement: Single opening viewpoint
The preview SHALL open in Seat mode at seated eye height in one elevated front-center grandstand position opposite the stage.

#### Scenario: Start a desktop session
- **WHEN** the scene first appears
- **THEN** the camera faces stage center at 1x across the floor from the estimated Front Center, Row D position
- **AND** the viewer sees no seat, row, section or eye-height selector

### Requirement: Fixed-eye inspection
Seat mode SHALL allow looking around and optical zoom while keeping the eye position fixed and the pointer visible and unlocked.

#### Scenario: Look around
- **WHEN** the viewer drags across the scene and releases
- **THEN** the viewing direction changes without moving the eye, and further pointer movement alone does not rotate the view

#### Scenario: Compare magnifications
- **WHEN** the viewer scrolls the wheel through the available zoom levels
- **THEN** the view supports 0.6x, 1x, 2x and 3x with the same center direction and eye position
- **AND** scrolling beyond either limit leaves the nearest limit selected

### Requirement: Orbit inspection
Orbit mode SHALL allow the viewer to inspect the stadium around a target with a visible, unlocked pointer.

#### Scenario: Inspect the roof
- **WHEN** the viewer enters Orbit, drags and scrolls outward
- **THEN** the camera rotates around the target and smoothly moves away until the bowl and roof fit in view
- **AND** scrolling inward moves toward the target

### Requirement: Repeatable return
The viewer SHALL be able to restore the opening Seat view from either mode without changing the lightstick setting.

#### Scenario: Re-center after looking away
- **WHEN** the viewer turns and zooms in Seat mode and activates Re-center
- **THEN** the camera faces stage center at 1x from the original eye position

#### Scenario: Return after Orbit
- **WHEN** the viewer moves away in Orbit and selects Seat or activates Re-center
- **THEN** the original seated position, stage-facing direction and 1x framing are restored
