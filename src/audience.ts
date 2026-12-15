import { blocks, elongation, stageZ, tiers, tread, trusses } from './layout.ts'

export type Place = {
  zone: string
  x: number
  y: number
  z: number
  row: number
  column: number
}
export const arc = (2 * Math.PI) / trusses
export function places() {
  const floor: Place[] = [],
    stands: Place[] = []
  for (const b of blocks) {
    const n = Math.floor((b.width - 0.3) / 0.54)
    for (let row = 0; row < b.depth - 1; row++)
      for (let column = 0; column < n; column++)
        floor.push({
          zone: b.name,
          x: b.x + (column - (n - 1) / 2) * 0.54,
          y: 0.09,
          z: b.z - b.depth / 2 + row + 0.45,
          row,
          column,
        })
  }
  tiers.forEach(({ radius, base, rise, rows }, tier) => {
    for (let row = 0; row < rows; row++) {
      const r = radius + tread * row + 0.32
      for (let s = 0; s < trusses; s++) {
        const mid = (s + 0.5) * arc
        const n = Math.floor(
          ((arc - 0.02) *
            Math.hypot(r * Math.cos(mid), (r + elongation) * Math.sin(mid))) /
            0.57,
        )
        for (let column = 0; column < n; column++) {
          const a = s * arc + 0.01 + ((column + 0.5) * (arc - 0.02)) / n
          const z = Math.cos(a) * (r + elongation)
          if (z < stageZ + 4) continue
          stands.push({
            zone: 'T' + tier + '-' + s,
            x: Math.sin(a) * r,
            y: base + rise * row,
            z,
            row,
            column,
          })
        }
      }
    }
  })
  return { floor, stands }
}
export type Person = Place & {
  standing: boolean
  phone: boolean
  style: number
  phase: number
  group: number
}
export function audience() {
  let seed = 491
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const { floor, stands } = places()
  function fill(zone: Place[], ratio: number) {
    for (let i = zone.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[zone[i], zone[j]] = [zone[j], zone[i]]
    }
    const n = Math.round(zone.length * 0.95)
    const people = zone.slice(0, n).map((p, i) => ({
      ...p,
      standing: i < Math.round(ratio * n),
      phone: (i * 37) % n < Math.round(n * 0.06),
      style: rand(),
      phase: rand(),
      group: Math.abs(
        Math.sin(
          p.row * 51 +
            Math.floor(p.column / 2) * 7 +
            p.zone.charCodeAt(0) * 13 +
            parseInt(p.zone.slice(-1)) * 113,
        ),
      ),
    }))
    const swaps = people.filter((p) => !p.standing && !crossesStage(p, true))
    for (const p of people)
      if (p.standing && crossesStage(p, true)) {
        p.standing = false
        swaps.pop()!.standing = true
      }
    // Stagger two aisle-side fans on opposite sides of the sightline.
    for (const p of people)
      if (
        p.z > 117 &&
        p.z < 119.5 &&
        Math.abs(p.x) < 1.2 &&
        p.row === (p.x < 0 ? 0 : 1) &&
        !p.standing &&
        !crossesStage(p, true)
      ) {
        people.find((q) => q.standing && q.z < 80)!.standing = false
        p.standing = true
      }
    return people
  }
  return [...fill(floor, 0.7), ...fill(stands, 0.25)]
}

// Conservative projected rectangle spanning both cabinet bottoms and arch.
export function crossesStage(p: Place, standing: boolean) {
  const fraction = (120.4 - p.z) / (120.4 - stageZ - 2.54)
  return (
    fraction > 0 &&
    fraction < 1 &&
    Math.abs(p.x) < 31 * fraction + 0.3 &&
    p.y + (standing ? 1.93 : 1.45) > 19.7 - 16.7 * fraction
  )
}
