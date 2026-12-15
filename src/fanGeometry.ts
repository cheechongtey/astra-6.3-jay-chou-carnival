// Original procedural meshes in metres, looking down -Z. Joint IDs match fan.vert.
import {
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  SphereGeometry,
  CylinderGeometry,
  CatmullRomCurve3,
  TorusGeometry,
  Vector3,
} from 'three'

export function fanGeometry(level: number) {
  const positions: number[] = [],
    normals: number[] = [],
    parts: number[] = []
  const fine = level === 0,
    mid = level < 2
  function add(g: BufferGeometry, joint: number, tint: number, variant = 0) {
    const { position, normal } = g.attributes
    for (let i = 0; i < (g.index?.count ?? position.count); i++) {
      const j = g.index ? g.index.getX(i) : i
      positions.push(position.getX(j), position.getY(j), position.getZ(j))
      normals.push(normal.getX(j), normal.getY(j), normal.getZ(j))
      parts.push(joint, tint, variant)
    }
    g.dispose()
  }
  function oval(
    j: number,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    v = 0,
  ) {
    const g =
      level >= 2
        ? new BoxGeometry(w, h, d)
        : new SphereGeometry(0.5, fine ? 10 : 5, fine ? 8 : 4).scale(w, h, d)
    add(g.translate(x, y, z), j, c, v)
  }
  function limb(j: number, c: number, a: Vector3, b: Vector3, w: number) {
    const len = a.distanceTo(b)
    const g = new SphereGeometry(0.5, fine ? 8 : 5, fine ? 6 : 4).scale(
      w,
      len + w * 0.65,
      w,
    )

    g.rotateX(Math.PI / 2)
    g.lookAt(b.clone().sub(a))
    add(g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), j, c)
  }
  // Lower body, with separate hip, knee and foot anchors for each posture.
  for (const s of [-1, 1]) {
    const x = 0.102 * s
    if (mid) {
      for (const seated of [false, true]) {
        const j = seated ? 8 : 7
        const hip = new Vector3(x, seated ? 0.48 : 0.93, 0),
          knee = new Vector3(x, seated ? 0.48 : 0.5, seated ? -0.34 : -0.04),
          ankle = new Vector3(x, 0.105, seated ? -0.33 : 0.02)
        limb(j, 2, hip, knee, 0.175)
        limb(j, 2, knee, ankle, 0.139)
        oval(j, 5, x, 0.067, ankle.z - 0.055, 0.15, 0.13, 0.26)
      }
    } else if (level === 2) oval(7, 2, x, 0.45, 0, 0.16, 0.9, 0.17)
  }
  if (level === 3) {
    // Camera-facing contour with neck and shoulder breaks.
    const outline = [
      [-0.16, 0.04],
      [0.16, 0.04],
      [0.2, 1.37],
      [0.09, 1.48],
      [0.1, 1.69],
      [0, 1.73],
      [-0.1, 1.69],
      [-0.09, 1.48],
      [-0.2, 1.37],
    ]
    for (let i = 0; i < outline.length; i++)
      for (const [x, y] of [
        [0, 1],
        outline[i],
        outline[(i + 1) % outline.length],
      ]) {
        positions.push(x, y, 0)
        normals.push(0, 0, 1)
        parts.push(0, 1, 0)
      }
  } else {
    oval(0, 1, 0, 1.16, 0, 0.432, 0.7, 0.295)
    if (mid) oval(0, 2, 0, 0.934, 0, 0.39, 0.218, 0.29)
    oval(0, 1, 0, 1.334, 0, 0.486, 0.264, 0.275)
    oval(1, 3, 0, 1.61, 0.012, 0.215, 0.28, 0.215)
    if (mid) {
      oval(0, 0, 0, 1.47, 0, 0.136, 0.22, 0.13)
      oval(1, 0, 0, 1.586, -0.033, 0.206, 0.268, 0.204)
      oval(1, 3, 0, 1.676, 0.012, 0.235, 0.182, 0.25)
      oval(1, 3, 0, 1.485, 0.088, 0.247, 0.444, 0.16, 1)
      oval(1, 3, 0, 1.532, 0.107, 0.204, 0.351, 0.105, 5)
      oval(1, 3, 0, 1.739, 0.089, 0.15, 0.155, 0.16, 2)
      for (const s of [-1, 1]) {
        oval(1, 0, s * 0.101, 1.578, 0, 0.036, 0.064, 0.051)
        oval(1, 3, s * 0.094, 1.58, 0.045, 0.052, 0.24, 0.145, 1)
        if (fine) {
          oval(1, 4, s * 0.043, 1.604, -0.13, 0.032, 0.009, 0.009)
          oval(1, 3, s * 0.044, 1.631, -0.127, 0.044, 0.008, 0.012)
          oval(1, 5, s * 0.11, 1.547, 0, 0.012, 0.025, 0.012, 3)
        }
      }
      if (fine) {
        oval(1, 0, 0, 1.577, -0.136, 0.03, 0.051, 0.034)
        oval(1, 6, 0, 1.534, -0.129, 0.052, 0.009, 0.014)
        oval(1, 1, 0, 1.714, 0, 0.25, 0.128, 0.27, 4)
        oval(1, 1, 0, 1.68, -0.116, 0.24, 0.018, 0.22, 4)
        oval(0, 5, 0, 1.06, 0.105, 0.318, 0.387, 0.108, 3)
        add(
          new TorusGeometry(0.103, 0.014, 5, 18)
            .rotateX(Math.PI / 2)
            .translate(0, 1.45, 0),
          0,
          5,
        )
      }
    }
    for (const s of [-1, 1]) {
      const j = s < 0 ? 2 : 4
      // Arm coordinates local to shoulder or elbow, +Y along bone.
      oval(j, 0, 0, 0.15, 0, 0.1, 0.36, 0.101)
      oval(j, 1, 0, 0.07, 0, 0.145, 0.27, 0.148)
      oval(j + 1, 0, 0, 0.135, 0, 0.086, 0.34, 0.087)
      oval(j + 1, 0, 0, 0.306, 0, 0.085, 0.12, 0.064)
      if (fine) {
        for (let k = 0; k < 4; k++)
          oval(j + 1, 0, 0.032, 0.272 + k * 0.021, -0.017, 0.045, 0.019, 0.059)
        oval(j + 1, 0, -0.015, 0.324, -0.03, 0.061, 0.04, 0.036)
        add(
          new TorusGeometry(0.042, 0.009, 5, 12)
            .rotateX(Math.PI / 2)
            .translate(0, 0.245, 0),
          j + 1,
          5,
        )
      }
    }
  }
  if (mid) {
    add(
      new CylinderGeometry(0.019, 0.013, 0.207, 12).translate(0, 0.024, 0),
      6,
      8,
    )
    add(
      new CylinderGeometry(0.035, 0.02, 0.023, 16).translate(0, 0.137, 0),
      6,
      8,
    )
    add(
      new CylinderGeometry(0.037, 0.035, 0.009, 16).translate(0, 0.151, 0),
      6,
      8,
    )
    add(heartGeometry(fine), 6, 7)
  }
  const geometry = new BufferGeometry()
  for (const [key, data] of Object.entries({
    position: positions,
    normal: normals,
    part: parts,
  }))
    geometry.setAttribute(key, new Float32BufferAttribute(data, 3))
  return geometry
}

// Rounded cross-sections sweep both faces of a shallow heart-shaped diffuser.
export function heartGeometry(fine: boolean) {
  const outline = new CatmullRomCurve3(
    [
      [0, 61],
      [43, 76],
      [78, 65],
      [93, 27],
      [84, -18],
      [54, -54],
      [24, -73],
      [0, -78],
      [-24, -73],
      [-54, -54],
      [-84, -18],
      [-93, 27],
      [-78, 65],
      [-43, 76],
    ].map(([x, y]) => new Vector3(x * 0.001, y * 0.001, 0)),
    true,
  )
  const rings = fine ? 12 : 6,
    columns = fine ? 40 : 16
  const points: Vector3[] = [],
    index: number[] = []
  for (let i = 0; i <= rings; i++) {
    const angle = (Math.PI * i) / rings
    for (let j = 0; j < columns; j++) {
      const p = outline.getPoint(j / columns).multiplyScalar(Math.sin(angle))
      points.push(p.add(new Vector3(0, 0.229, 0.048 * Math.cos(angle))))
      const a = i * columns + j,
        b = i * columns + ((j + 1) % columns)
      if (i < rings) index.push(a, b, a + columns, b, b + columns, a + columns)
    }
  }
  const geometry = new BufferGeometry().setFromPoints(points).setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
