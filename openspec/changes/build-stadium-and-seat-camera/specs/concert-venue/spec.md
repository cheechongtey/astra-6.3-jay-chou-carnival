# Concert venue

## Purpose

Let a spectator judge the proportions and atmosphere of a Bukit Jalil concert from the stands and from above.

## ADDED Requirements

### Requirement: Stadium proportions
The venue SHALL depict an elliptical stadium at a consistent metre scale under basic night lighting.

#### Scenario: Inspect the stadium from above
- **WHEN** the viewer moves to a wide Orbit view with lightsticks off
- **THEN** three overlapping raked seating tiers, aisles, an open-center roof with radial supports and a nine-lane 400 m track around the 105 × 68 m pitch footprint are distinguishable

### Requirement: Historical concert layout
The venue SHALL follow the historical schematic for block placement and identifiers while treating dimensions as approximate.

#### Scenario: Inspect the concert floor from the stands
- **WHEN** the viewer looks toward the end stage
- **THEN** the stage silhouette has one screen placeholder on each side
- **AND** six blocks per band run from A1–A6 nearest the stage through B1–B6 to C1–C6 farthest away, with the control booth between C3 and C4

#### Scenario: Inspect grandstand identifiers
- **WHEN** the viewer examines labeled grandstand sections in Orbit
- **THEN** their identifiers match the concert map and unmapped positions have no invented section numbers

### Requirement: Static pink lightsticks
The viewer SHALL be able to toggle a static field of pink lightsticks across occupied floor and grandstand areas.

#### Scenario: First impression
- **WHEN** the desktop scene opens
- **THEN** pink lights are visible by default across the audience with the stage and screens discernible beyond them

#### Scenario: Compare the geometry
- **WHEN** the viewer switches the lights off and back on in either camera mode
- **THEN** the same pattern disappears and returns without changing camera pose, zoom or base lighting

### Requirement: Frame-rate monitoring
The preview SHALL display measured frames per second during inspection.

#### Scenario: Monitor an active scene
- **WHEN** the viewer moves between Seat and Orbit and toggles lightsticks
- **THEN** the FPS readout continues updating in each state without obscuring the stage
