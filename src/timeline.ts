export const duration = 395
export const launch = 263
export const outro = 278
export const sections = [0, 15, 123, 148, 210, launch, outro] as const
export const sectionAt = (time: number) =>
  sections.findLast((start) => time >= start) ?? 0

export function transport() {
  let base = 0,
    anchor = 0,
    running = false,
    hidden = false
  const read = (now: number) =>
    Math.min(
      duration,
      base + (running && !hidden ? Math.max(0, now - anchor) / 1000 : 0),
    )
  function seek(t: number, now: number) {
    if (!Number.isFinite(t)) return
    base = Math.max(0, Math.min(duration, t))
    anchor = now
    if (base === duration) running = false
  }
  function sample(now: number) {
    const t = read(now)
    if (t === duration) seek(t, now)
    return t
  }
  return {
    sample,
    seek,
    get playing() {
      return running
    },
    play(now: number) {
      seek(read(now), now)
      running = base < duration
    },
    pause(now: number) {
      seek(read(now), now)
      running = false
    },
    replay(now: number) {
      seek(0, now)
      running = true
    },
    visibility(value: boolean, now: number) {
      seek(read(now), now)
      hidden = value
    },
  }
}

export function ramp(t: number, start: number, end: number) {
  const x = Math.min(1, Math.max(0, (t - start) / (end - start)))
  return x * x * (3 - 2 * x)
}
export function lighting(t: number) {
  const verse = ramp(t, 15, 17)
  const purple = ramp(t, 123, 125) - ramp(t, 136, 139)
  const blue = ramp(t, 136, 139) - ramp(t, 148, 150)
  const gold =
    0.52 * ramp(t, 234, 262) +
    (t >= launch ? 0.48 : 0) -
    0.66 * ramp(t, outro, 281)
  const energy =
    0.22 + 0.23 * verse + 0.44 * ramp(t, 148, 252) - 0.66 * ramp(t, 267, 280)
  return { verse, purple, blue, gold, energy }
}
