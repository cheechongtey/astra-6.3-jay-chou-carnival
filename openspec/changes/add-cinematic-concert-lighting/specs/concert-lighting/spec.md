# Concert lighting

## Purpose

Let spectators experience an atmospheric concert preview and adjust its effects while comparing the approved stage view from a fixed seat and Orbit.

## ADDED Requirements

### Requirement: Continuous indigo preview
The scene SHALL open on the approved Front Center, Row D view with a deep indigo stage, a clear crystal arch and both 14 × 15 m displays showing their static artwork.

#### Scenario: Restore the composition
- **WHEN** the viewer disables lightsticks, enters Orbit and selects Re-center
- **THEN** the same 1× sightline returns with the roof, arch and both displays visible and lightsticks still off
- **AND** re-enabling lightsticks restores the same pink pattern without shifting the camera or changing the stage lighting

### Requirement: Coordinated moving beams and haze
The High preview SHALL continuously animate 12–16 restrained white beams from visible truss fixtures in drifting purple haze without media or synchronized cues.

#### Scenario: Watch a sweep
- **WHEN** the viewer watches in Seat and then from an oblique Orbit angle
- **THEN** the beams slowly fan out and cross above the audience, widening and fading with distance
- **AND** the uneven haze drifts while the shafts stay attached to their fixtures and opaque surfaces obscure them

### Requirement: Selective glow
The scene SHALL confine bloom to luminous details and limit subtle lens flare to visible bright sources.

#### Scenario: Compare effects at 1× and 3×
- **WHEN** bloom and flare are switched off and on separately
- **THEN** bloom softens crystal edges, lightsticks, screen highlights and beam sources while preserving distinct pink cores, artwork and dark stadium surfaces
- **AND** disabling flare removes the lens effect without removing bloom

### Requirement: Independent LED spill
Each screen SHALL tint nearby surfaces according to its own artwork with intensity falling off over distance.

#### Scenario: Isolate one display
- **WHEN** a verification scene changes only the left display from pink to blue with reflections disabled
- **THEN** nearby left trusses, crystal edges and deck shift toward blue while the right display's spill stays unchanged
- **AND** disabling spill removes that tint while both display faces remain luminous

### Requirement: Material response
The preview SHALL distinguish the reflective deck, crystal facets and metal from the mostly matte stadium and audience floor.

#### Scenario: Observe a moving highlight
- **WHEN** the viewer follows a sweep at 3× with reflections enabled
- **THEN** the deck shows soft blurred screen and beam reflections, facets sparkle with subtle color shifts and metal catches silver highlights
- **AND** disabling reflections removes reflected highlights while retaining the underlying indigo wash and independent LED spill

### Requirement: Bounded exposure
Exposure SHALL adapt gradually over approximately 1–2 seconds between the bright stage and darker stands without flashing or losing highlight detail.

#### Scenario: Turn away and back
- **WHEN** the viewer looks toward the stands and then back at the stage
- **THEN** shadow detail gradually increases and stage exposure smoothly returns to its original level
- **AND** brief beam crossings and lightstick toggles cause no visible brightness jump or sustained stage brightness change

#### Scenario: Disable adaptation
- **WHEN** adaptation is off and the viewer turns
- **THEN** exposure remains fixed across viewing directions

### Requirement: Graphics preferences
A collapsible panel SHALL provide Low, Medium and High quality, reset and independent switches for moving beams, haze, bloom, LED spill, reflections, exposure adaptation and lens flare.

#### Scenario: Adjust the preview
- **WHEN** the viewer changes a preset or switch and collapses the panel
- **THEN** changes take effect without reload, camera movement or changes to the separate lightstick setting
- **AND** the collapsed panel leaves the scene clear for inspection

#### Scenario: Restore preferences
- **WHEN** the viewer reloads with valid saved preferences
- **THEN** the selected quality and individual switches return
- **AND** reset restores High with all seven effects on

#### Scenario: Unavailable preferences
- **WHEN** settings are missing, invalid or inaccessible at startup
- **THEN** High and all effects start enabled and the controls remain usable for the session

### Requirement: Desktop frame rate
The High preview SHALL target 60 FPS on Apple M4 Pro in hardware-accelerated desktop Chrome at 1920 × 1080, DPR 1, with all effects and pink lightsticks enabled.

#### Scenario: Measure each view
- **WHEN** a production build runs Seat 1×, Seat 3× and moving Orbit separately for 60 seconds each after a 10-second warm-up per view
- **THEN** each view averages at least 58 FPS with a 1% low of at least 50 FPS
