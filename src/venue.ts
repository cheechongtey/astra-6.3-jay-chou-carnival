import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'
import {
  blocks,
  elongation,
  pitch,
  straight,
  tiers,
  track,
  tread,
  trusses,
} from './layout'

const tau = Math.PI * 2
const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
export const bowl = (a: number, r: number, y: number) =>
  v(Math.sin(a) * r, y, Math.cos(a) * (r + elongation))

// Batch the static surfaces with baked night colours to keep draw calls low.
export function buildVenue() {
  const positions: number[] = [],
    colors: number[] = []
  const color = new Color()
  function quad(
    a: Vector3,
    b: Vector3,
    c: Vector3,
    d: Vector3,
    tint: string,
    shade = 1,
  ) {
    color.set(tint).multiplyScalar(shade)
    for (const p of [a, b, c, a, c, d]) {
      positions.push(p.x, p.y, p.z)
      colors.push(color.r, color.g, color.b)
    }
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: string,
  ) {
    const p = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => v(x + (i * w) / 2, y, z + (j * d) / 2))
    const top = p.map((q) => q.clone().add(v(0, h, 0)))
    quad(top[0], top[1], top[2], top[3], tint)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      quad(p[i], p[j], top[j], top[i], tint, i % 2 ? 0.42 : 0.72)
    }
  }

  box(0, -0.19, 0, pitch.width, 0.1, pitch.length, '#143437')
  // Two semicircles joined by straights
  for (let i = 0; i < 2; i++) {
    const point = (a: number, r: number) =>
      v(Math.cos(a) * r, -0.05, Math.sin(a) * r + straight / 2).applyAxisAngle(
        v(0, 1, 0),
        i * Math.PI,
      )
    for (let lane = 0; lane < track.lanes; lane++) {
      const r = track.radius + lane * track.width
      for (let j = 0; j <= 64; j++) {
        const a = (j * Math.PI) / 64
        const next = (s: number) =>
          j === 64
            ? v(i ? s : -s, -0.05, ((i ? 1 : -1) * straight) / 2)
            : point(a + Math.PI / 64, s)
        for (const [lo, hi, tint] of [
          [0, 0.07, '#7a7990'],
          [0.07, track.width, '#462439'],
        ] as const)
          quad(
            point(a, r + lo),
            point(a, r + hi),
            next(r + hi),
            next(r + lo),
            tint,
          )
      }
    }
  }

  const segments = trusses * 6
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments
    function strip(
      r: number,
      y: number,
      s: number,
      h: number,
      tint: string,
      shade = 1,
    ) {
      quad(
        bowl(a, r, y),
        bowl(b, r, y),
        bowl(b, s, h),
        bowl(a, s, h),
        tint,
        shade,
      )
    }
    for (const { radius, base, rows, rise } of tiers) {
      strip(radius, base - 2, radius, base + 0.12, '#152041')
      strip(radius - 0.04, base - 0.24, radius - 0.04, base - 0.12, '#a7bafa')
      strip(radius - 0.04, base - 1.85, radius - 0.04, base - 1.74, '#684581')
      strip(
        radius,
        base - 2,
        radius + tread * rows,
        base + rise * rows - 2,
        '#11142c',
      )
      for (let j = 0; j < rows; j++) {
        const r = radius + j * tread,
          y = base + j * rise
        strip(r, y, r + tread, y, '#343e61')
        strip(r + tread, y, r + tread, y + rise, '#14132a')
        const u = a + (i % 6 === 0 ? 0.01 : 0),
          w = b - (i % 6 === 5 ? 0.01 : 0)
        quad(
          bowl(u, r + 0.54, y),
          bowl(w, r + 0.54, y),
          bowl(w, r + 0.54, y + 0.72),
          bowl(u, r + 0.54, y + 0.72),
          '#232950',
          0.65 + (i % 5) * 0.08,
        )
      }
      strip(
        radius + rows * tread,
        base + rise * rows,
        radius + rows * tread,
        0,
        '#141932',
      )
    }
    strip(0, -0.22, 107, -0.22, '#101328')
    strip(107, 0, 107, -0.25, '#161c31')
    strip(107, 0, 107, 51, '#171932')
    for (let h = 4; h < 48; h += 7) strip(107, h, 108, h + 0.55, '#525889')
    strip(108, 0, 111, 0, '#2d3150')
    if (i % 3 === 0) strip(108, 0, 108, 51, '#454a75')
    strip(107, 46, 107, 46.25, '#757cbb')
    // Folded fabric between radial trusses
    const fold = (k: number) => Math.sin(((k % 6) * Math.PI) / 6)
    for (let j = 0; j < 5; j++) {
      const roof = (angle: number, k: number, t: number) =>
        bowl(angle, 57 + 11 * t, 51 + Math.sin(t * 0.63) * 3 + fold(k) * 2)
      quad(
        roof(a, i, j),
        roof(b, i + 1, j),
        roof(b, i + 1, j + 1),
        roof(a, i, j + 1),
        '#384271',
        0.48 + 0.15 * (i % 6) + 0.06 * j,
      )
    }
    strip(57, 49.7, 57, 51, '#191d38')
    strip(56.96, 49.8, 56.96, 49.94, '#c0cbff')
    if (i % 6 === 0) {
      quad(
        bowl(a, 57, 49.5),
        bowl(a, 111, 50.8),
        bowl(a + 0.004, 111, 50.8),
        bowl(a + 0.004, 57, 49.5),
        '#8392c5',
      )
      quad(
        bowl(a, 57, 51),
        bowl(a, 111, 51),
        bowl(a, 111, 50.8),
        bowl(a, 57, 49.5),
        '#101324',
      )
    }
    if (i % 3 !== 0) strip(56.9, 49.2, 56.9, 49.6, '#c9dcff')
  }
  for (const block of blocks) {
    const { x, z, width, depth } = block
    box(x, 0, z, width, 0.18, depth, '#38314a')
    for (let j = 0; j < depth - 1; j++)
      box(x, 0.18, z - depth / 2 + j + 0.6, width - 0.3, 0.65, 0.45, '#251e37')
  }
  box(0, 0, 21, 9, 4, 14, '#111325')
  box(0, 4, 21, 10, 0.3, 15, '#46405a')
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return geometry
}
