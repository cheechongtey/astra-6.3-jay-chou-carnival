import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  Vector3,
} from 'three'
import { walk, offering } from './show.ts'
const { sin, cos, PI } = Math
const v = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
const up = v(0, 1, 0)
const black = '#131225',
  silver = '#c9dcff',
  blue = '#418bd5',
  skin = '#e7ab8a',
  hair = '#160f21'
function joint(parent: Object3D, x = 0, y = 0, z = 0) {
  const node = new Group()
  parent.add(node)
  node.position.set(x, y, z)
  return node
}
function faceGeometry() {
  const g = new SphereGeometry(1, 80, 84),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      c = p.getZ(i)
    const y = b * 0.116 + 0.004
    const x = a * 0.082 * (1 - 0.14 * Math.max(0, -b))
    const bump = (u: number, h: number, w: number, d: number) =>
      Math.exp(-(((Math.abs(x) - u) / w) ** 2 + ((y - h) / d) ** 2))
    const z =
      c < 0
        ? c * 0.095
        : c * 0.087 +
          Math.min(1, c * 4) *
            (0.01 * bump(0.042, -0.033, 0.024, 0.021) +
              0.016 * bump(0, -0.078, 0.049, 0.036) +
              0.014 * bump(0, -0.021, 0.01, 0.036) +
              0.015 * bump(0, -0.035, 0.014, 0.009) +
              0.006 * bump(0.013, -0.038, 0.007, 0.006) -
              0.004 * bump(0.034, -0.006, 0.019, 0.011) +
              0.005 * bump(0.035, 0.01, 0.028, 0.009))
    p.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals()
  return g
}
// Author conventional joint hierarchies, stream transforms in batches by surface.
function rig() {
  const root = new Group(),
    surface = new Group()
  const shapes = {
    oval: new SphereGeometry(0.5, 16, 12),
    box: new BoxGeometry(),
    rod: new CylinderGeometry(0.5, 0.5, 1, 16),
    lock: new SphereGeometry(0.5, 10, 8),
    face: faceGeometry(),
  }
  const groups = new Map<string, { mesh: InstancedMesh; nodes: Group[] }>()
  function part(
    parent: Object3D,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    shape: keyof typeof shapes = 'oval',
  ) {
    const metal = color === silver || color === blue
    const key = shape + metal
    if (!groups.has(key)) {
      const mesh = new InstancedMesh(
        shapes[shape],
        new MeshStandardMaterial({
          roughness: metal ? 0.29 : 0.68,
          metalness: metal ? 0.46 : 0,
        }),
        512,
      )
      mesh.frustumCulled = false
      mesh.count = 0
      surface.add(mesh)
      groups.set(key, { mesh, nodes: [] })
    }
    const { mesh, nodes } = groups.get(key)!
    const node = joint(parent, x, y, z)
    node.scale.set(w, h, d)
    nodes.push(node)
    mesh.setColorAt(mesh.count++, new Color(color))
    return node
  }
  function link(
    parent: Object3D,
    color: string,
    width: number,
    shape: 'rod' | 'oval' = 'rod',
  ) {
    const node = part(parent, color, 0, 0, 0, width, 1, width, shape)
    return (a: Vector3, b: Vector3) => {
      node.position.lerpVectors(a, b, 0.5)
      node.scale.y = a.distanceTo(b) + (shape === 'oval' ? width * 0.65 : 0)
      node.quaternion.setFromUnitVectors(up, v().subVectors(b, a).normalize())
    }
  }
  function flush() {
    root.updateMatrixWorld()
    for (const { mesh, nodes } of groups.values()) {
      nodes.forEach((node, i) => mesh.setMatrixAt(i, node.matrixWorld))
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  return { root, surface, part, link, flush }
}
type Rig = ReturnType<typeof rig>
function portrait({ part }: Rig, head: Group) {
  part(head, skin, 0, 0, 0, 1, 1, 1, 'face')
  const eyes: Group[] = []
  for (const side of [-1, 1]) {
    part(head, skin, side * 0.081, -0.022, -0.003, 0.027, 0.054, 0.028)
    part(head, blue, side * 0.092, -0.017, 0.001, 0.013, 0.025, 0.019)
    part(head, silver, side * 0.098, -0.017, 0.003, 0.005, 0.011, 0.009)
    part(head, '#6e3e37', side * 0.009, -0.04, 0.098, 0.006, 0.003, 0.006)
    const eye = joint(head, side * 0.032, -0.007, 0.078)
    eye.rotation.y = side * 0.43
    eye.rotation.z = 0.09 * side
    part(eye, '#eddcd0', 0, 0, 0, 0.036, 0.009, 0.006)
    part(eye, '#28181c', 0, 0, 0.003, 0.01, 0.009, 0.004)
    part(eye, '#ffffff', -0.002, 0.002, 0.005, 0.002, 0.002, 0.001)
    part(eye, hair, 0, 0.004, 0.002, 0.039, 0.003, 0.005)
    eyes.push(eye)
    const brow = part(
      head,
      '#30202a',
      side * 0.034,
      0.009,
      0.083,
      0.046,
      0.007,
      0.008,
    )
    brow.rotation.set(0, side * 0.36, side * 0.01)
  }
  const mouth = part(head, '#421426', 0, -0.062, 0.085, 0.046, 0.012, 0.008)
  const lip = part(head, '#b15a52', 0, -0.068, 0.085, 0.042, 0.006, 0.007)
  const teeth = part(head, '#ffe8dc', 0, -0.059, 0.088, 0.033, 0.004, 0.003)
  part(head, hair, 0, 0.058, -0.008, 0.182, 0.168, 0.19)
  for (let i = 0; i < 63; i++) {
    const a = i * 2.4,
      r = 0.051 + 0.012 * sin(i * 8)
    const lock = part(
      head,
      i % 4 ? '#171025' : '#281830',
      r * sin(a),
      0.074 + 0.009 * cos(i),
      r * cos(a),
      0.046,
      0.091,
      0.051,
      'lock',
    )
    lock.rotation.set(-0.34 * cos(a), 0, 0.34 * sin(a) + 0.23)
  }
  for (let i = 0; i < 59; i++) {
    const x = (i - 29) * 0.0028
    const lock = part(
      head,
      i % 3 ? hair : '#241834',
      x,
      0.052 + 0.012 * sin(i * 1.4) + 0.006 * cos(i * 0.52),
      0.068 - x * x * 5,
      0.021,
      0.108,
      0.031,
      'lock',
    )
    lock.rotation.set(
      -0.72 + 0.18 * sin(i * 0.6),
      0,
      0.18 + 0.49 * cos(i * 0.084) + 0.12 * sin(i * 1.8),
    )
  }
  return (t: number, offer: number) => {
    const blink = 1 - 0.97 * Math.pow(Math.max(0, cos(2.2 * t + 2)), 260)
    for (const eye of eyes) eye.scale.y = blink
    const open = (0.52 + 0.28 * sin(14 * t) + 0.2 * sin(23 * t)) * (1 - offer)
    mouth.scale.y = 0.004 + 0.019 * open
    lip.position.y = -0.064 - mouth.scale.y * 0.5
    teeth.scale.y = 0.0001 + 0.004 * open
  }
}
export function singer() {
  const model = rig(),
    { root, part, link, flush } = model
  const body = joint(root),
    head = joint(body, 0, 1.61, 0)
  const face = portrait(model, head)
  part(body, skin, 0, 1.475, 0, 0.109, 0.16, 0.103, 'rod')
  part(body, black, 0, 1.136, 0, 0.377, 0.546, 0.241, 'rod')
  part(body, black, 0, 1.39, 0, 0.435, 0.179, 0.248)
  part(body, black, 0, 0.91, 0, 0.37, 0.21, 0.25)
  type Bone = ReturnType<Rig['link']>
  const arm: { hand: Group; upper: Bone; lower: Bone; trim: Bone }[] = []
  for (const s of [-1, 1]) {
    const panel = part(
      body,
      blue,
      s * 0.149,
      1.186,
      0.006,
      0.165,
      0.462,
      0.284,
      'rod',
    )
    panel.rotation.z = -s * 0.042
    part(
      body,
      silver,
      s * 0.084,
      1.205,
      0.111,
      0.012,
      0.46,
      0.014,
      'rod',
    ).rotation.z = -s * 0.05
    part(body, blue, s * 0.157, 1.383, 0, 0.218, 0.189, 0.26)
    for (let i = 0; i < 50; i++) {
      const u = (i * 0.618) % 1
      part(
        body,
        i % 3 ? silver : blue,
        s * (0.093 + 0.112 * u),
        0.99 + 0.436 * ((i * 0.357) % 1),
        0.155 - 0.85 * (u - 0.5) ** 2 * 0.19,
        0.009,
        0.012,
        0.005,
        'box',
      ).rotation.z = i
    }
    for (let i = 0; i < 5; i++)
      part(
        body,
        blue,
        s * 0.149,
        1.012 + i * 0.022,
        0.005,
        0.172,
        0.033,
        0.295,
      ).rotation.z = s * 0.09 * sin(i)
    part(body, black, s * 0.149, 0.947, 0.006, 0.164, 0.04, 0.284, 'rod')
    part(body, blue, s * 0.095, 1.436, 0.056, 0.068, 0.181, 0.113).rotation.z =
      s * 0.35
    const upper = link(body, blue, 0.152, 'oval'),
      lower = link(body, blue, 0.128, 'oval')
    const trim = link(body, silver, 0.013)
    const hand = joint(body)
    part(hand, skin, 0, 0, 0, 0.078, 0.105, 0.088)
    for (let i = 0; i < 4; i++)
      part(hand, skin, 0, 0.032 - i * 0.02, 0.026, 0.072, 0.022, 0.042)
    part(hand, skin, -s * 0.033, 0.02, 0.002, 0.031, 0.07, 0.03).rotation.z =
      -s * 0.36
    arm.push({ hand, upper, lower, trim })
  }
  const mic = joint(arm[0].hand)
  part(mic, silver, 0, -0.016, 0, 0.036, 0.19, 0.036, 'rod')
  part(mic, black, 0, 0.079, 0, 0.043, 0.012, 0.043, 'rod')
  part(mic, silver, 0, 0.108, 0, 0.053, 0.057, 0.053)
  const legs = [-1, 1].map(() => ({
    thigh: link(root, black, 0.187),
    knee: part(root, black, 0, 0, 0, 0.186, 0.184, 0.188),
    shin: link(root, black, 0.175),
    shoe: part(root, black, 0, 0, 0, 0.135, 0.115, 0.254),
  }))
  function update(t: number) {
    const { x, yaw, feet, bob } = walk(t)
    root.position.set(x, 2, 4)
    body.position.y = bob + 0.005 * sin(3 * t)
    body.rotation.y = yaw
    head.rotation.set(
      0.06 * sin(t * 3),
      0.21 * sin(t * 1.6) - yaw * 0.29,
      0.05 * sin(t * 2),
    )
    const offer = offering(t)
    const ending = Math.min(1, Math.max(0, (t - 278) / 2))
    head.rotation.x += ending * 0.21 * (1 + sin(t * 0.82))
    head.rotation.y += ending * 0.58 * sin(t * 0.56)
    face(t, Math.max(offer, ending))
    const mouth = v(-0.012, -0.068, 0.13)
      .applyQuaternion(head.quaternion)
      .add(head.position)
    const axis = v(0.54, 0.52, -0.65)
      .lerp(v(0, 0.18, 1), offer)
      .normalize()
    const grip = mouth
      .addScaledVector(axis, -0.108)
      .lerp(v(-0.18, 1.44, 0.555), offer)
      .lerp(v(-0.27, 1.09, 0.29), ending)
    mic.quaternion
      .setFromUnitVectors(up, axis)
      .premultiply(
        arm[0].hand.quaternion.clone().setFromAxisAngle(v(0, 0, 1), -0.58),
      )
    const reach = 0.5 + 0.5 * sin(1.62 * t)
    arm.forEach(({ hand, upper, lower, trim }, i) => {
      const s = i ? 1 : -1,
        shoulder = v(0.21 * s, 1.403, 0)
      const goal = i
        ? v(
            0.255 + 0.19 * reach,
            0.894 + (t >= 148 ? 0.79 : 0.51) * reach,
            0.1 + 0.39 * reach,
          )
        : grip
      const elbow = shoulder.clone().lerp(goal, 0.5)
      const bend = v(s * 0.32, -1, 0.19),
        line = goal.clone().sub(shoulder).normalize()
      bend.addScaledVector(line, -bend.dot(line)).normalize()
      elbow.addScaledVector(
        bend,
        Math.sqrt(
          Math.max(0.001, 0.31 ** 2 - shoulder.distanceToSquared(goal) * 0.25),
        ),
      )
      hand.position.copy(goal)
      hand.rotation.z = i ? -0.34 : 0.58
      upper(shoulder, elbow)
      lower(elbow, goal)
      trim(
        shoulder.clone().add(v(s * 0.055, 0, 0)),
        elbow.clone().add(v(s * 0.055, 0, 0)),
      )
      const ankle = v(feet[i].x, 0.085 + feet[i].lift, feet[i].z)
      const hip = v(s * 0.1, 0.92, 0).applyQuaternion(body.quaternion)
      const knee = hip
        .clone()
        .lerp(ankle, 0.49)
        .add(v(0, 0, 0.046 + feet[i].lift).applyQuaternion(body.quaternion))
      const leg = legs[i]
      leg.knee.position.copy(knee)
      leg.thigh(hip, knee)
      leg.shin(knee, ankle)
      leg.shoe.position
        .copy(ankle)
        .add(v(0, -0.027, 0.046).applyQuaternion(body.quaternion))
      leg.shoe.rotation.y = yaw
    })
    flush()
  }
  return { surface: model.surface, update }
}

// Offset the players laterally so the principal instruments read between ribs.
export function band() {
  const model = rig(),
    { root, part, link, flush } = model
  const play: ((t: number) => void)[] = []
  const gold = '#e9b968'
  for (const s of [-1, 1])
    for (let row = 0; row < 3; row++) {
      const x = s * [7.54, 9.18, 10.98][row],
        z = -1.7 - row * 2
      const base = 2.6 + 1.2 * row
      const kit = row === 2,
        keys = row === 1 && s < 0
      const station = joint(root, x, base, z)
      const y = kit && s < 0 ? -0.32 : 0
      const player = joint(station, 0, y, -0.09)
      const tone = s === 1 ? '#b87a58' : '#d9a082'
      const box = (
        c: string,
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
      ) => part(station, c, x, y, z, w, h, d, 'box')
      const rod = (a: Vector3, b: Vector3, d = 0.023, c = silver) =>
        link(station, c, d)(a, b)
      if (kit) box(black, 0, -0.064, 0.51, 2.5, 0.13, 2)
      const head = joint(player, 0, 1.57, 0)
      part(head, tone, 0, 0, 0, 0.178, 0.223, 0.177)
      part(head, hair, 0, 0.065, -0.02, 0.205, 0.143, 0.222)
      part(player, tone, 0, 1.46, 0, 0.118, 0.157, 0.118, 'rod')
      if (kit && s < 0) {
        part(station, black, 0, 0.56, -0.09, 0.37, 0.12, 0.37, 'rod')
        rod(v(0, 0, -0.09), v(0, 0.56, -0.09), 0.095)
      }
      part(player, '#2c2440', 0, 1.19, 0, 0.434, 0.657, 0.276)
      for (const side of [-1, 1]) {
        part(head, black, side * 0.039, 0, 0.087, 0.024, 0.009, 0.009)
        const knee = v(side * 0.13, 0.47 - y, 0.084 - y)
        link(player, black, 0.164)(v(side * 0.1, 0.92, 0), knee)
        link(player, black, 0.143)(knee, v(side * 0.146, 0.07 - y, 0.12 - y))
        part(player, black, side * 0.146, 0.06 - y, 0.16 - y, 0.147, 0.12, 0.24)
      }
      if (keys) {
        box(black, 0, 1, 0.29, 1.39, 0.146, 0.36)
        for (let i = 0; i < 36; i++) {
          const x = (i - 17.5) * 0.036
          box('#ebe3ff', x, 1.081, 0.235, 0.033, 0.018, 0.19)
          if (![2, 6].includes(i % 7))
            box(black, x + 0.016, 1.104, 0.28, 0.023, 0.038, 0.104)
        }
        for (const a of [-1, 1])
          rod(v(a * 0.42, 0, 0.29), v(-a * 0.42, 1, 0.29), 0.055)
      } else if (kit) {
        if (s < 0) {
          part(
            station,
            '#803375',
            0,
            0.337,
            0.95,
            0.68,
            0.478,
            0.68,
            'rod',
          ).rotation.x = PI / 2
          part(
            station,
            '#ebdaf7',
            0,
            0.337,
            1.195,
            0.64,
            0.016,
            0.64,
            'rod',
          ).rotation.x = PI / 2
          part(
            station,
            black,
            0,
            0.337,
            1.209,
            0.19,
            0.021,
            0.19,
            'rod',
          ).rotation.x = PI / 2
        }
        for (const a of [-1, 1]) {
          const h = s < 0 ? 0.76 : 1
          part(
            station,
            s < 0 ? '#9244ad' : '#c07839',
            a * 0.28,
            h * 0.5,
            0.53,
            0.43,
            h,
            0.43,
            'rod',
          )
          part(station, silver, a * 0.28, h, 0.53, 0.448, 0.046, 0.448, 'rod')
          rod(v(a * 0.77, 0, 0.5), v(a * 0.77, 1.36, 0.5))
          part(
            station,
            gold,
            a * 0.77,
            1.31,
            0.5,
            0.562,
            0.048,
            0.562,
          ).rotation.z = a * 0.17
        }
      } else {
        const wood = row === 1 ? '#308284' : s === 1 ? '#dc903e' : '#c62154'
        part(station, wood, -0.196, 1, 0.17, 0.39, 0.446, 0.131)
        part(station, wood, 0.015, 1.05, 0.17, 0.309, 0.337, 0.123)
        if (row === 0 && s === 1)
          part(station, black, -0.065, 1.04, 0.229, 0.108, 0.108, 0.024)
        else {
          box('#f9eee2', -0.08, 1.05, 0.229, 0.155, 0.172, 0.018).rotation.z =
            0.4
          box(black, -0.12, 1.03, 0.241, 0.023, 0.134, 0.01).rotation.z = 0.4
          box(black, -0.038, 1.066, 0.241, 0.023, 0.134, 0.01).rotation.z = 0.4
        }
        rod(v(0, 1.04, 0.21), v(0.66, 1.31, 0.21), 0.065, '#5e3935')
        box(gold, 0.663, 1.312, 0.214, 0.151, 0.078, 0.053).rotation.z = 0.39
        for (let i = 0; i < 4; i++)
          rod(
            v(-0.25, 0.97 + i * 0.009, 0.243),
            v(0.65, 1.3 + i * 0.009, 0.243),
            0.003,
          )
        rod(v(-0.33, 1.05, 0), v(0.12, 1.44, 0.06), 0.047, black)
      }
      for (const a of [-1, 1]) {
        const upper = link(player, '#332946', 0.111, 'oval'),
          lower = link(player, tone, 0.073, 'oval')
        const palm = part(player, tone, 0, 0, 0, 0.09, 0.108, 0.082)
        const stick = kit && s < 0 ? link(station, gold, 0.015) : null
        play.push((time) => {
          const t = time * (6.8 + row * 0.7 + s * 0.31) + x
          head.rotation.x = 0.12 + 0.105 * sin(t * 0.5)
          const beat = sin(t + (a * PI) / 2)
          let target: Vector3
          if (kit) {
            const hit = v(
              a * 0.28,
              (s < 0 ? 0.79 : 1.05) + 0.132 * (1 + beat),
              0.53,
            )
            target = hit.clone()
            if (stick) {
              target.add(v(0, 0.09, -0.28))
              stick(target, hit)
            }
          } else if (keys)
            target = v(
              a * 0.224 + 0.114 * sin(t * 0.46),
              1.133 + 0.025 * beat,
              0.207,
            )
          else
            target =
              a === 1
                ? v(
                    0.355 + 0.088 * sin(t * 0.24),
                    1.195 + 0.036 * sin(t * 0.24),
                    0.232,
                  )
                : v(-0.136, 1.02 + 0.086 * beat, 0.271)
          target.sub(player.position)
          const elbow = v(a * 0.302, 1.094 + 0.044 * beat, 0.019)
          upper(v(a * 0.18, 1.391, 0), elbow)
          lower(elbow, target)
          palm.position.copy(target)
        })
      }
    }
  return {
    surface: model.surface,
    update(t: number) {
      for (const fn of play) fn(t)
      flush()
    },
  }
}
