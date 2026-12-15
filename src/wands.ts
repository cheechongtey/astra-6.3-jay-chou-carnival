export const colors = {
  'Electric magenta': '#ff32d5',
  Lavender: '#b379ff',
  'Mint green': '#84ffba',
  'Yellow-green': '#dbff81',
}
export type Hue = keyof typeof colors
export function readHue(): Hue {
  try {
    const name = localStorage.getItem('carnival.wand')
    if (name && Object.hasOwn(colors, name)) return name as Hue
  } catch {
    /* Session only */
  }
  return 'Electric magenta'
}
