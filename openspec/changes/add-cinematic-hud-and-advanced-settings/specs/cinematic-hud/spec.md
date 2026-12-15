# Spec Delta

## Purpose

Provide an immersive, accessible interface for concert viewing and playback.

## ADDED Requirements

### Requirement: Cinematic controls
The simulator SHALL display slim translucent dark controls with restrained pink accents, a compact location indicator, camera controls and contextual playback controls.

#### Scenario: Camera modes
- **WHEN** the user switches between Seat and Orbit
- **THEN** the indicator identifies Front Center, Row D or Stadium Overview respectively and the active mode is clear
- **AND** existing zoom, re-center and camera interaction remain available

### Requirement: Phase timeline
The HUD SHALL provide a continuous seek control and interactive markers for the six authored show phases.

#### Scenario: Seek to a phase
- **WHEN** the user selects a phase marker
- **THEN** playback seeks to its start at 00:00, 00:15, 02:03, 02:28, 04:23 or 04:38 respectively
- **AND** the current phase, elapsed time and 06:35 duration are displayed

#### Scenario: Accessible marker information
- **WHEN** the user hovers over or focuses a marker
- **THEN** its phase name and timestamp are available and it can be activated by keyboard

### Requirement: Contextual local media
The HUD SHALL expose local media selection and the existing playback, source and sound controls appropriate to the selected media.

#### Scenario: Video selected
- **WHEN** local video is selected
- **THEN** Live and Video selection, volume, mute and a media menu with filename, replacement and removal are accessible
- **AND** existing synchronization, privacy, full-frame blurred fill, recovery and cleanup behavior remain intact

### Requirement: HUD visibility
The HUD SHALL appear on entry and fade after approximately three idle seconds during playback, returning on pointer movement.

#### Scenario: Interaction keeps controls visible
- **WHEN** playback is paused, a control is hovered or focused, settings are open, or a media error occurs
- **THEN** the HUD remains visible and errors are presented

#### Scenario: Camera drag
- **WHEN** the user drags the camera
- **THEN** the HUD hides during the drag and the pointer remains visible and unlocked

### Requirement: Clean view
The user SHALL be able to hide the entire HUD including branding and FPS for an unobstructed screenshot.

#### Scenario: Toggle clean view
- **WHEN** the user selects Hide HUD or presses H
- **THEN** all HUD elements disappear until H or Escape restores them
- **AND** pointer movement does not restore them and camera and playback state remain usable

### Requirement: Keyboard access
Controls SHALL be keyboard accessible with visible focus and shortcuts SHALL avoid interfering with focused controls.

#### Scenario: Keyboard operation
- **WHEN** the user navigates by Tab or operates a focused slider, button or select
- **THEN** the focused control remains visible and responds normally
- **AND** Space controls playback when it does not conflict with a focused control, H toggles clean view and Escape closes settings or exits clean view

### Requirement: Preserve show
The HUD SHALL preserve the approved 395-second show and playback behavior.

#### Scenario: Finale seeking
- **WHEN** the user seeks across 04:23, 04:38 and 06:35
- **THEN** deterministic confetti, the text-free nebula and the end hold remain correct
