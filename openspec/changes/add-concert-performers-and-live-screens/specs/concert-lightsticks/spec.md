# Concert lightsticks

## Purpose

Reproduce the supplied Malaysia heart wand references at close range and across the crowd.

## ADDED Requirements

### Requirement: Malaysia heart wand
Nearby wands SHALL match the photographed rounded, filled heart with softly diffused internal light, a stepped collar, thick tapered white grip and double-sided red branding.

#### Scenario: Inspect front and back
- **WHEN** the viewer examines both sides of a nearby wand
- **THEN** one face reads 马来西亚 and MALAYSIA and the other shows JAY 20 and 嘉年华, correctly oriented and legible under illumination
- **AND** the heart has visible volume in profile and the grip follows the hand throughout a wave

### Requirement: Selectable lightstick color
The viewer SHALL be able to switch the crowd’s wands between lavender, electric magenta, mint green and yellow-green independently of the existing visibility toggle.

#### Scenario: Switch colors and restore visibility
- **WHEN** the viewer selects each color, disables the wands, changes the selection while off and re-enables them
- **THEN** near and distant wands, glow and reflected tint agree with the current choice on both spectator and live audience views
- **AND** while disabled the wands and their glow disappear while phones, people and stage lighting remain active
- **AND** the same owners resume at the current gesture phase without resetting the camera or graphics overrides

#### Scenario: Preserve balanced sightlines
- **WHEN** the viewer watches the full 12-second foreground cycle at Row D 1× and zooms in and out
- **THEN** raised hearts clear the center and both displays between brief crossings, transitions retain the selected color and crowd occupancy and phone ownership remain unchanged
