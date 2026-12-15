import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { MathUtils, Vector3 } from 'three'
import { stageZ, tiers, tread, steps } from './layout'
import { bowl } from './venue'

const tier = tiers[1]
const row = 3
const eye = bowl(
  0,
  tier.radius + row * tread,
  tier.base + row * tier.rise + 1.2,
)
const pitch = Math.atan2(11 - eye.y, eye.z - stageZ)
const { clamp, damp } = MathUtils
const target = new Vector3(0, 16, 0)
function start() {
  return {
    yaw: 0,
    tilt: 0.41,
    radius: 76,
    distance: 76,
    dx: 0,
    dy: 0,
    offsetX: 0,
    offsetY: 0,
  }
}
type Props = { orbit: boolean; zoom: number; onZoom: (index: number) => void }
export function Camera({ orbit, zoom, onZoom }: Props) {
  const get = useThree((s) => s.get)
  const view = useRef(start())
  useLayoutEffect(() => {
    const { camera } = get()
    camera.zoom = orbit ? 1 : steps[zoom]
    camera.updateProjectionMatrix()
  }, [get, orbit, zoom])
  useLayoutEffect(() => {
    const { camera, gl } = get()
    const canvas = gl.domElement
    const state = (view.current = start())
    camera.position.copy(eye)
    camera.rotation.set(pitch, 0, 0, 'YXZ')
    let drag: PointerEvent | null = null
    function down(e: PointerEvent) {
      if (e.button !== 0) return
      canvas.setPointerCapture(e.pointerId)
      drag = e
    }
    function move(e: PointerEvent) {
      if (!drag) {
        state.dx = (e.offsetX / canvas.clientWidth - 0.5) * 0.014
        state.dy = (e.offsetY / canvas.clientHeight - 0.5) * 0.014
        return
      }
      const dx = e.clientX - drag.clientX,
        dy = e.clientY - drag.clientY
      drag = e
      if (orbit) {
        state.yaw -= dx * 0.005
        state.tilt = clamp(state.tilt + dy * 0.005, 0.035, 1.56)
      } else {
        camera.rotation.y += (dx * 0.003) / camera.zoom
        camera.rotation.x = clamp(
          camera.rotation.x + (dy * 0.003) / camera.zoom,
          -1.56,
          1.56,
        )
      }
    }
    function up() {
      drag = null
    }
    let last = -Infinity
    function wheel(e: WheelEvent) {
      e.preventDefault()
      if (!e.deltaY) return
      if (orbit) {
        state.distance = clamp(
          state.distance * Math.exp(clamp(e.deltaY * 0.0015, -0.7, 0.7)),
          30,
          600,
        )
      } else if (e.timeStamp - last > 95) {
        onZoom(-Math.sign(e.deltaY))
        last = e.timeStamp
      }
    }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('lostpointercapture', up)
    canvas.addEventListener('wheel', wheel, { passive: false })
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('lostpointercapture', up)
      canvas.removeEventListener('wheel', wheel)
    }
  }, [get, orbit, onZoom])
  useFrame(({ camera }, dt) => {
    if (!orbit) return
    const s = view.current
    s.radius = damp(s.radius, s.distance, 8, dt)
    s.offsetX = damp(s.offsetX, s.dx, 5, dt)
    s.offsetY = damp(s.offsetY, s.dy, 5, dt)
    camera.position
      .setFromSphericalCoords(
        s.radius,
        Math.PI / 2 - s.tilt + s.offsetY,
        s.yaw + s.offsetX,
      )
      .add(target)
    camera.lookAt(target)
  })
  return null
}
