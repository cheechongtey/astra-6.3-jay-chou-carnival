import { colors, wandCue, type Hue } from './wands'
import { audienceCam } from './live'
import { CanvasTexture, Color } from 'three'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import {
  AdditiveBlending,
  DoubleSide,
  Frustum,
  Group,
  InstancedBufferGeometry,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  Matrix4,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Sphere,
  Vector3,
} from 'three'
import { audience } from './audience'
import { fanGeometry } from './fanGeometry'
import { fanFragment, fanVertex } from './fanShader'

import { frame, invalidateShow } from './playback'
const diagnostics = new URLSearchParams(location.search).has('crowdStats')
const lavender = new Color(colors.Lavender)
const population = audience()
function branding() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const ctx = c.getContext('2d')!
  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  function text(x: number, y: number, size: number, label: string) {
    ctx.font = 'bold ' + size + 'px "PingFang SC", sans-serif'
    ctx.fillText(label, x, y, 436)
  }
  text(256, 251, 92, '马来西亚')
  text(256, 322, 59, 'MALAYSIA')
  text(768, 161, 70, 'JAY')
  text(768, 289, 140, '20')
  text(768, 387, 86, '嘉年华')
  return new CanvasTexture(c)
}
const lettering = branding()
function build() {
  const uniforms = {
    seconds: { value: 0 },
    hue: { value: new Color() },
    lettering: { value: lettering },
    lit: { value: true },
    pixels: { value: 0 },
  }
  function batch(level: number, capacity: number) {
    const source = level < 4 ? fanGeometry(level) : new PlaneGeometry()
    const geometry = new InstancedBufferGeometry()
    geometry.index = source.index
    for (const [key, value] of Object.entries(source.attributes))
      geometry.setAttribute(key, value)
    const data = new InstancedInterleavedBuffer(
      new Float32Array(capacity * 11),
      11,
    )
    for (const [i, key] of ['anchor', 'traits', 'props'].entries())
      geometry.setAttribute(
        key,
        new InterleavedBufferAttribute(data, i === 2 ? 3 : 4, i * 4),
      )
    const material = new ShaderMaterial({
      vertexShader: fanVertex,
      fragmentShader: fanFragment,
      uniforms,
      defines: { LEVEL: level, SPRITE: level >= 4, PHONE: level === 5 },
      side: DoubleSide,
      transparent: level === 4,
      depthWrite: level !== 4,
      ...(level === 4 ? { blending: AdditiveBlending } : {}),
    })
    const mesh = new Mesh(geometry, material)
    mesh.frustumCulled = false
    geometry.instanceCount = 0
    return { mesh, data, geometry, material }
  }
  const batches = [
    population.length,
    population.length,
    population.length,
    population.length,
    population.length,
    population.filter((p) => p.phone).length,
  ].map((n, i) => batch(i, n))
  const tiles = new Map<string, { bounds: Sphere; ids: number[] }>()
  const records = new Float32Array(population.length * 11)
  const levels = new Int8Array(population.length).fill(-1)
  population.forEach((p, i) => {
    const { x, y, z, style, standing, phone, phase, group } = p
    const key = [x, y, z].map((n) => Math.floor(n / 8)).join('/')
    const tile = tiles.get(key) ?? { bounds: new Sphere(), ids: [] as number[] }
    tile.bounds.expandByPoint(new Vector3(x, y + 1, z))
    tile.ids.push(i)
    tiles.set(key, tile)
    const side =
      Math.abs(x) < 1.2 && z > 117 ? -Math.sign(x) : style > 0.5 ? 1 : -1
    records.set(
      [
        x,
        y,
        z,
        Math.atan2(-x, z + 64),
        +standing,
        style,
        phase,
        group,
        +phone,
        side,
        p.column % 2 ? -1 : 1,
      ],
      i * 11,
    )
  })
  for (const tile of tiles.values()) tile.bounds.radius += 1.6
  const previous = new Matrix4(),
    current = new Matrix4(),
    frustum = new Frustum()
  const bounds = new Sphere(new Vector3(), 1.55)
  const thresholds = [5, 20, 60]
  function sort(position: Vector3, zoom: number) {
    for (const b of batches) b.geometry.instanceCount = 0
    for (const tile of tiles.values()) {
      if (!frustum.intersectsSphere(tile.bounds)) continue
      for (const i of tile.ids) {
        const j = i * 11
        const distance =
          Math.sqrt(
            (position.x - records[j]) ** 2 +
              (position.y - records[j + 1] - 1) ** 2 +
              (position.z - records[j + 2]) ** 2,
          ) / zoom
        if (distance < 24) {
          bounds.center.set(records[j], records[j + 1] + 1.25, records[j + 2])
          if (!frustum.intersectsSphere(bounds)) continue
        }
        let l = levels[i]
        if (l < 0)
          l = distance < 5 ? 0 : distance < 20 ? 1 : distance < 60 ? 2 : 3
        while (l < 3 && distance > thresholds[l] * 1.05) l++
        while (l > 0 && distance < thresholds[l - 1] * 0.95) l--
        levels[i] = l
        for (let k = l; k <= (records[j + 8] ? 5 : 4); k = k < 4 ? 4 : k + 1) {
          const b = batches[k],
            offset = b.geometry.instanceCount++ * 11
          for (let f = 0; f < 11; f++) b.data.array[offset + f] = records[j + f]
        }
      }
    }
    for (const b of batches) {
      b.data.clearUpdateRanges()
      b.data.addUpdateRange(0, b.geometry.instanceCount * 11)
      b.data.needsUpdate = b.geometry.instanceCount > 0
    }
  }
  return { batches, uniforms, previous, current, frustum, sort }
}

export function Crowd({
  lit,
  hue,
  feed = false,
}: {
  lit: boolean
  hue: Hue
  feed?: boolean
}) {
  useEffect(invalidateShow, [lit, hue])
  const root = useRef<Group>(null)
  const ref = useRef<ReturnType<typeof build> | null>(null)
  useEffect(() => {
    const group = root.current!
    const state = build()
    ref.current = state
    for (const b of state.batches) {
      b.mesh.layers.set(feed ? 2 : 1)
      group.add(b.mesh)
    }
    return () => {
      ref.current = null
      for (const b of state.batches) {
        group.remove(b.mesh)
        b.geometry.dispose()
        b.material.dispose()
      }
    }
  }, [feed])
  useFrame(({ camera: viewer, gl }) => {
    const state = ref.current
    if (!state) return
    const camera = feed ? audienceCam : viewer

    const { uniforms, batches, previous, current, frustum } = state
    uniforms.seconds.value = feed ? frame.capture : frame.seconds
    const cue = wandCue(uniforms.seconds.value, hue)
    uniforms.hue.value
      .set(cue.base)
      .lerp(lavender, cue.lavender)
      .multiplyScalar(cue.brightness)
    uniforms.lit.value = lit
    uniforms.pixels.value = feed
      ? audienceCam.userData.height
      : gl.domElement.height
    batches[4].mesh.visible = lit
    camera.updateMatrixWorld()
    current.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    if (!previous.equals(current)) {
      frustum.setFromProjectionMatrix(current)
      state.sort(camera.position, camera.zoom)
      previous.copy(current)
      if (diagnostics && !feed)
        gl.domElement.dataset.crowd = JSON.stringify(
          batches.map((b) => b.geometry.instanceCount),
        )
    }
  }, 0.5)
  return <group ref={root} />
}
