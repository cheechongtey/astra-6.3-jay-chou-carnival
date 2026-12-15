const { sin, cos, PI } = Math
// A 40 second loop. Each step advances 0.375 m in 0.375 seconds.
// During stance the planted shoe retains its world coordinate.
export function walk(seconds: number) {
  const t = seconds % 40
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
export const shots = ['front', 'profile', 'audience', 'wide', 'close'] as const
export type Shot = (typeof shots)[number]
export function shotAt(time: number): Shot {
  const t = time % 40
  return t < 9
    ? 'front'
    : t < 13
      ? 'profile'
      : t < 19
        ? 'audience'
        : t < 23
          ? 'wide'
          : t < 32
            ? 'front'
            : t < 36
              ? 'close'
              : 'profile'
}
export const feeds = {
  High: [1024, 1096, 30],
  Medium: [768, 822, 30],
  Low: [512, 548, 20],
} as const
