const { sin, cos, PI } = Math
// A 40 second loop. Each step advances 0.375 m in 0.375 seconds.
// During stance the planted shoe retains its world coordinate.
export function walk(seconds: number) {
  // Hold center for the invitation and the finale.
  const t =
    seconds < 120
      ? seconds % 40
      : seconds < 148
        ? 0
        : seconds < 228
          ? (seconds - 148) % 40
          : 0
  const [from, dir, start, end] =
    t < 10 ? [0, 1, 2, 8] : t < 28 ? [6, -1, 12, 24] : [-6, 1, 30, 36]
  const u = Math.max(0, Math.min(end - start, t - start))
  const x = from + dir * u
  const stride = Math.min(1, u * 2, (end - start - u) * 2)
  const yaw = dir * stride * 1.17 + (1 - stride) * 0.34 * sin((t * PI) / 4)
  const feet = [-1, 1].map((s) => {
    const period = 0.375,
      step = Math.floor(u / period),
      f = u / period - step
    const swing = step % 2 === (s === 1 ? 0 : 1)
    const length = end - start
    // Track fixed floor positions between successive footfalls.
    function plant(at: number) {
      const travel =
        at <= period * 0.5 ? 0 : at >= length - period * 0.5 ? length : at
      const heading =
        travel === 0 || travel === length
          ? 0.34 * sin(((start + travel) * PI) / 4)
          : dir * 1.17
      return {
        x: dir * travel + s * 0.105 * cos(heading),
        z: -s * 0.105 * sin(heading),
      }
    }
    if (!stride)
      return { x: s * 0.105 * cos(yaw), z: -s * 0.105 * sin(yaw), lift: 0 }
    const a = plant(period * (step + (swing ? -0.5 : 0.5))),
      b = plant(period * (step + 1.5))
    const k = swing ? 0.5 - 0.5 * cos(f * PI) : 0
    return {
      x: a.x + (b.x - a.x) * k - dir * u,
      z: a.z + (b.z - a.z) * k,
      lift: swing ? 0.085 * sin(f * PI) : 0,
    }
  })
  return { x, yaw, feet, bob: 0.017 * stride * sin((2 * PI * u) / 0.375) }
}
export const shots = [
  'front',
  'profile',
  'audience',
  'wide',
  'close',
  'band',
] as const
export type Shot = (typeof shots)[number]
export const cuts: [number, Shot][] = [
  [0, 'wide'],
  [8, 'wide'],
  [15, 'front'],
  [24, 'profile'],
  [31, 'front'],
  [40, 'audience'],
  [47, 'front'],
  [56, 'close'],
  [62, 'band'],
  [69, 'front'],
  [78, 'front'],
  [87, 'profile'],
  [94, 'front'],
  [103, 'wide'],
  [111, 'front'],
  [117, 'profile'],
  [123, 'front'],
  [129, 'audience'],
  [136, 'front'],
  [142, 'audience'],
  [148, 'wide'],
  [157, 'front'],
  [165, 'band'],
  [171, 'profile'],
  [178, 'front'],
  [187, 'audience'],
  [194, 'wide'],
  [202, 'front'],
  [210, 'close'],
  [216, 'front'],
  [223, 'profile'],
  [230, 'close'],
  [237, 'front'],
  [245, 'close'],
  [251, 'front'],
  [257, 'close'],
  [263, 'wide'],
  [271, 'close'],
]
export function shotAt(t: number): Shot {
  return (cuts.findLast(([start]) => t >= start) ?? cuts[0])[1]
}
export function offering(t: number) {
  return (
    Math.max(0, Math.min(1, (t - 123) / 2, (148 - t) / 2)) *
    (0.78 + 0.22 * Math.cos(t * 1.35))
  )
}
export const feeds = {
  High: [1024, 1096, 30],
  Medium: [768, 822, 30],
  Low: [512, 548, 20],
} as const
