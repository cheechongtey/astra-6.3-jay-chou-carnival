# Proposal

## Why

The existing controls obscure part of the concert and provide limited control over foreground obstructions. A cinematic interface should make playback and seat exploration convenient while allowing an unobstructed view.

## What Changes

- Introduce a slim dark translucent HUD with restrained pink accents, contextual media controls and an interactive phase timeline.
- Add idle hiding, keyboard access and an explicit clean view.
- Organize existing graphics and lighting controls in a floating settings panel and add phone and foreground obstruction preferences.
- Remember selected preferences while preserving the opening seat, playback behavior, private media lifecycle and approved concert baseline.
- Verify accessibility, playback regressions, visual appearance and existing 1080p performance targets.

## Capabilities

### New Capabilities

- `cinematic-hud`: Playback, navigation, visibility and keyboard interaction for the concert interface.
- `concert-preferences`: Settings panel, audience controls and preference persistence.

### Modified Capabilities

None. The existing completed changes remain unarchived and there are no main specifications yet.

## Impact

React controls, transport, styling, crowd rendering, preference storage, browser tests and review documentation are affected. Existing media and timeline contracts remain in force. No new service or stored recording is intended.
