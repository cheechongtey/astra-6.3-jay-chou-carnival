# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

### 七里香 playback

The 06:35 visual show starts on entry. Use Pause, Play, Replay and the seek bar to revisit a cue. The show pauses in a hidden tab and holds its final frame. Drag and zoom in Seat or Orbit even while paused. Auto follows the show's wand palette. A manual hue stays selected until you choose Auto. No audio or video file is required.

Choose **Add media** to play one local MP3, M4A (AAC), or MP4 (H.264/AAC). Other formats depend on your browser. Selection and **Replace** keep your position, so use **Replay** to start together at zero. If playback is blocked, press **Play**. The speaker button mutes independently of volume. Only these audio preferences survive refresh. Files stay in this tab and never upload. **Remove media** (×) returns to silent playback.

Video starts on both screens. **Live** keeps its soundtrack with the simulated broadcast. **Video** shows the full image over a blurred background, including any text already in the file. Both switch to the nebula at 04:38. A short recording leaves a silent remainder with Live before the outro. Seek back to hear it again. Longer recordings stop at 06:35. Use a recording aligned from zero because cues stay fixed. For best results use 1080p30.
