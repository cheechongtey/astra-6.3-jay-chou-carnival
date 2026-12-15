export const effects = {
  beams: 'Moving beams',
  haze: 'Atmospheric haze',
  bloom: 'Bloom',
  spill: 'LED light spill',
  reflections: 'Reflections',
  adaptation: 'Exposure adaptation',
  flare: 'Lens flare',
}
export const switches = Object.keys(effects) as (keyof typeof effects)[]
export const levels = ['Low', 'Medium', 'High'] as const
export type Graphics = Record<keyof typeof effects, boolean> & {
  quality: (typeof levels)[number]
}
export const defaults: Graphics = {
  quality: 'High',
  beams: true,
  haze: true,
  bloom: true,
  spill: true,
  reflections: true,
  adaptation: true,
  flare: true,
}
const key = 'carnival.graphics.v1'
export function readGraphics(): Graphics {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null')
    if (
      value &&
      levels.includes(value.quality) &&
      switches.every((k) => typeof value[k] === 'boolean')
    )
      return value
  } catch {
    /* Storage can be disabled. */
  }
  return defaults
}
export function saveGraphics(settings: Graphics) {
  try {
    localStorage.setItem(key, JSON.stringify(settings))
  } catch {
    /* Keep session settings. */
  }
}
