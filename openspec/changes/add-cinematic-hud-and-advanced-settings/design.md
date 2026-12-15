# Design

## Context

`App.tsx` owns camera, graphics and wand state. `Transport.tsx` controls the shared media clock. Graphics and wand color already use local storage, while wand visibility is session-only. Crowd geometry and animation use instancing, so changing obstructions must avoid disturbing the approved default or rebuilding the entire crowd each frame. See the Phase 7 review for the existing video drop limitation and benchmark method.

## Goals / Non-Goals

**Goals:** Preserve the approved scene and media clock while providing accessible HUD visibility and reversible audience preferences.

**Non-Goals:** New seats, standing mode, crowd density, intensity sliders, crowd audio, screenshot export, detailed diagnostics or general video optimization.

## Decisions

1. Keep the transport facade and clock as the sole playback authority. Render phase markers from fixed timeline boundaries and seek through the existing clock. Avoid a second clock that could drift.
2. Model automatic visibility and explicit clean view separately. Keep controls visible for focus, hover, paused playback, open settings and errors. Clean view persists until H or Escape, while an error remains available on restoration. Prevent invisible controls from receiving focus in clean view and restore focus predictably. Keep keyboard shortcuts out of editable and interactive controls.
3. Use a floating settings panel and CSS transitions with modest translucent backgrounds. Avoid continuous backdrop blur. Retain the existing FPS display, hiding it with the HUD. Respect reduced motion for fades.
4. Add validated audience preferences with defaults matching Phase 7. Preserve existing graphics, wand and audio keys and safely handle missing or invalid values. Do not store files, playback position or camera state. Reduced obstructions should affect nearby obstructing gestures and props rather than remove surrounding people. Keep changes deterministic at a given show time and restore Normal exactly.
5. Keep the existing graphics reset and Re-center. Add no global or audience reset controls. Media menus and expanded volume controls must work with keyboard focus as well as pointer hover.

## Risks / Trade-offs

- Hidden focused controls or shortcut collisions → Test Tab, focus restoration, sliders, file picker, menus and Escape priority.
- Reduced obstructions can alter established sightlines → Compare Normal against Phase 7, capture Reduced separately and retain user visual approval.
- Crowd controls can add GPU or CPU cost → Reuse instance data where possible and benchmark HUD states and both show windows.
- Existing video drops vary between runs → Report decoded drops separately from feed cadence and investigate regressions without promising to fix the existing issue.

## Migration Plan

Existing saved graphics, wand color and audio preferences continue to work. Missing new settings use approved defaults. Rolling back ignores new preference keys and restores the previous interface.
