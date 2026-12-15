# Spec Delta

## Purpose

Let spectators adjust visual preferences while preserving the approved concert and seat view.

## ADDED Requirements

### Requirement: Settings panel
The simulator SHALL provide a floating right-side settings panel with existing graphics presets and all seven lighting effect controls.

#### Scenario: Adjust graphics
- **WHEN** a user changes quality or an effect
- **THEN** the change applies immediately while playback and camera interaction outside the panel continue
- **AND** the existing graphics reset remains available

### Requirement: Audience controls
The simulator SHALL provide lightstick visibility and color, raised phone visibility and Normal or Reduced foreground obstructions.

#### Scenario: Reduce obstructions
- **WHEN** Reduced is selected
- **THEN** nearby raised hands, phones and lightsticks obstruct less of the sightline while the surrounding crowd remains present

#### Scenario: Restore approved appearance
- **WHEN** phones are On and obstructions are Normal
- **THEN** the approved Phase 7 audience appearance is restored, subject to other selected preferences

### Requirement: Preferences persist
The simulator SHALL remember graphics, lighting, lightstick color and visibility, phone visibility, obstruction setting, volume and mute locally.

#### Scenario: Reload preferences
- **WHEN** the user changes preferences and reloads
- **THEN** valid preferences are restored with safe defaults and session-only behavior if storage is unavailable
- **AND** camera mode, zoom, playback position, loaded media, clean view and panel state are not restored

### Requirement: Defaults and reset
The simulator SHALL default to the approved appearance with phones and lightsticks on and obstructions Normal, while retaining the existing graphics reset and Re-center.

#### Scenario: New session
- **WHEN** no preferences exist
- **THEN** High graphics, all effects on, Auto wand color, 70% volume and unmuted audio are used
- **AND** the view starts seated at Front Center, Row D at 1×

### Requirement: Performance budget
The simulator SHALL maintain the existing 1080p High performance budget on accelerated desktop Chrome on Apple M4 Pro.

#### Scenario: Representative playback benchmark
- **WHEN** measured with all effects, crowd, phones and lit wands enabled
- **THEN** each measured run averages at least 58 FPS with a 1% low of at least 50 FPS and the active feed targets 30 FPS
- **AND** video drops are reported separately
