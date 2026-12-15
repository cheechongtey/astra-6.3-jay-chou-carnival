import {
  BoxGeometry,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Quaternion,
  Vector3,
} from 'three'

const unit = new BoxGeometry().toNonIndexed()
const up = new Vector3(0, 1, 0)
const steel = '#657398'
const trim = '#effaff'
const ink = '#13132c'

// Batch rigid parts while preserving material response per face.
export function buildStage() {
  const surfaces: number[] = []
  const positions: number[] = [],
    colors: number[] = []
  const color = new Color()
  function vertex(p: Vector3, tint: string, surface = 2) {
    positions.push(p.x, p.y, p.z)
    surfaces.push(surface)
    color.set(tint)
    colors.push(color.r, color.g, color.b)
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: string,
    rotation = new Quaternion(),
  ) {
    const { position } = unit.attributes
    const scale = new Vector3(w, h, d),
      center = new Vector3(x, y, z)
    const p = new Vector3()
    // 0 structural, 1 deck, 2 facets, 3 metal, 4 luminous strips
    const surface =
      tint === steel
        ? 3
        : tint === ink || tint === '#303354'
          ? 1
          : [trim, '#bfacff', '#ffabe2', '#c1faff'].includes(tint)
            ? 4
            : 0
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i)
        .multiply(scale)
        .applyQuaternion(rotation)
        .add(center)
      vertex(p, tint, surface)
    }
  }
  function beam(a: Vector3, b: Vector3, width: number, tint = steel) {
    const mid = a.clone().lerp(b, 0.5)
    const axis = b.clone().sub(a)
    box(
      mid.x,
      mid.y,
      mid.z,
      width,
      axis.length(),
      width,
      tint,
      new Quaternion().setFromUnitVectors(up, axis.normalize()),
    )
  }
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
  box(0, 1, 0, 66, 2, 15, '#303354')
  box(0, 1.84, 7.51, 66, 0.12, 0.02, trim)
  box(0, 21.95, 0, 68, 0.5, 11, '#272c4b')
  box(0, 11.8, -6.9, 29, 19.6, 0.35, '#0b0923')
  for (const z of [-5, 5]) {
    for (const y of [20.35, 21.5]) box(0, y, z, 67, 0.18, 0.18, steel)
    for (let i = -32; i < 32; i++) {
      const rise = i % 2 === 0
      beam(v(i, rise ? 20.35 : 21.5, z), v(i + 1, rise ? 21.5 : 20.35, z), 0.1)
      if (rise) box(i, 20, z, 0.42, 0.34, 0.42, trim)
    }
  }
  for (const s of [-1, 1]) {
    for (const x of [15.6, 32]) {
      for (const z of [-5, 0, 5]) {
        for (const dx of [-0.55, 0.55])
          box(s * x + dx, 11.8, z, 0.2, 19.6, 0.2, steel)
        for (let i = 2; i < 20; i += 2) {
          const dx = i % 4 === 0 ? 0.55 : -0.55
          beam(v(s * x + dx, i, z), v(s * x - dx, i + 2, z), 0.12)
        }
      }
      for (let i = -5; i <= 5; i += 2)
        box(s * x, 20.9, i, 1.25, 1.2, 0.18, steel)
      box(s * x, 21.4, 0, 0.25, 0.25, 11, steel)
    }
    // Keep risers behind the innermost rib at local Z = -0.55.
    for (let i = 0; i < 5; i++) {
      const z = -1.7 - i
      const height = (i + 1) * 0.6
      box(s * 10, 2 + height / 2, z, 9, height, 1, ink)
      box(s * 10, 2 + height - 0.06, z + 0.51, 9, 0.08, 0.08, '#bfacff')
    }
  }
  // Four cut faces meet at a raised ridge. The open back sits against the ribs.
  function jewel(points: Vector3[], tip: Vector3, palette: string[]) {
    points.forEach((a, i) => {
      for (const p of [a, points[(i + 1) % 4], tip]) vertex(p, palette[i])
    })
  }
  const ice = ['#55e9ff', '#ecfcff', '#8060ee', '#3849a1']
  const rose = ['#ff85cc', '#fff5fa', '#c64299', '#7f398e']
  function diamond(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    palette: string[],
  ) {
    jewel(
      [v(x + w, y, z), v(x, y + h, z), v(x - w, y, z), v(x, y - h, z)],
      v(x, y, z + w * 0.65),
      palette,
    )
  }

  // Recess successive elliptical arches toward the back of the stage.
  for (let layer = 0; layer < 4; layer++) {
    const z = 4.4 - layer * 1.65
    const radius = 11.6 - layer * 1.85
    const height = 16 - layer * 2.15
    const point = (i: number, offset: number) => {
      const a = (i * Math.PI) / 32
      return v(
        (radius + offset) * Math.cos(a),
        2 + (height + offset) * Math.sin(a),
        z,
      )
    }
    for (let i = 0; i < 32; i++) {
      const a = point(i, 0),
        b = point(i + 1, 0),
        c = point(i + 1, 1),
        d = point(i, 1)
      const tip = point(i + 0.5, 0.5)
      tip.z += 0.58
      jewel([a, d, c, b], tip, layer % 2 ? rose : ice)
      beam(a, b, 0.18, layer % 2 ? '#ffabe2' : '#c1faff')
      beam(c, d, 0.16, trim)
      if (i % 2 === 0) beam(a, d, 0.085, trim)
    }
    if (layer === 0) {
      for (let i = 2; i <= 30; i += 2) {
        const p = point(i, 1)
        diamond(p.x, p.y, z + 0.12, 0.32, 0.5, rose)
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = s * (11.4 + i * 0.86)
      const h = 6 + i * 2.35
      diamond(x, 2 + h / 2, 5, 0.52, h / 2, i % 2 ? rose : ice)
      beam(v(x, 2, 5), v(x, 2 + h, 5), 0.07, trim)
    }
    for (let i = 1; i <= 3; i++) {
      diamond(s * i * 1.3, 18.55 - i * 0.33, 5.12, 0.75, 2.25 - i * 0.35, ice)
    }
  }
  diamond(0, 18.45, 5.4, 1.45, 2.9, rose)
  diamond(0, 18.45, 6.28, 0.52, 1.42, [trim, '#fff3ca', '#ffd584', '#ff9c77'])

  // Separate display faces mount just ahead of these cabinets.
  for (const x of [-24, 24]) {
    box(x, 10.5, 2, 14, 15, 1, '#090a1a')
    for (const dx of [-6.9, 6.9]) box(x + dx, 10.5, 2.52, 0.11, 15, 0.1, steel)
    for (const y of [3.1, 17.9]) box(x, y, 2.52, 14, 0.1, 0.1, steel)
    for (const dx of [-6, 0, 6]) {
      for (const z of [-2, 1.4]) box(x + dx, 11, z, 0.22, 18, 0.22, steel)
      for (let j = 0; j < 6; j++) {
        const z = j % 2 ? -2 : 1.4
        beam(v(x + dx, 2 + j * 3, z), v(x + dx, 5 + j * 3, -0.6 - z), 0.15)
      }
    }
    for (let j = 0; j <= 6; j++) {
      box(x, 2 + j * 3, -2, 12, 0.18, 0.2, steel)
      if (j < 6)
        for (const dx of [-6, 0])
          beam(v(x + dx, 2 + j * 3, -2), v(x + dx + 6, 5 + j * 3, -2), 0.13)
    }
    box(x, 20.15, -0.3, 12, 0.35, 3.7, steel)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('surface', new Float32BufferAttribute(surfaces, 1))
  geometry.computeVertexNormals()
  return geometry
}
