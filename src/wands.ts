import { ramp } from './timeline.ts'
export const colors = {
  'Electric magenta': '#ff32d5',
  Lavender: '#b379ff',
  'Mint green': '#84ffba',
  'Yellow-green': '#dbff81',
}
export type Hue = keyof typeof colors | 'Auto'
export function readHue(): Hue {
  try {
    const name = localStorage.getItem('carnival.wand')
    if (name && Object.hasOwn(colors, name)) return name as Hue
  } catch {
    /* Session only */
  }
  return 'Auto'
}

export function wandCue(t: number, hue: Hue) {
  const lavender =
    hue === 'Auto'
      ? ramp(t, 123, 125) - ramp(t, 136, 139) + ramp(t, 278, 281)
      : 0
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.3)
  const brightness =
    0.94 +
    0.18 * pulse * ramp(t, 15, 17) +
    0.35 * ramp(t, 148, 260) -
    0.6 * ramp(t, 278, 284)
  return {
    base: colors[hue === 'Auto' ? 'Electric magenta' : hue],
    lavender,
    brightness,
  }
}
