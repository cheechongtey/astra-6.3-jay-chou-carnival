import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import {
  NormalBlending,
  PerspectiveCamera,
  ShaderMaterial,
  WebGLRenderTarget,
} from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { feeds, shots, shotAt, walk, type Shot } from './show'
import type { Graphics } from './graphics'
import { stageZ } from './layout'

export const audienceCam = new PerspectiveCamera(31, 1, 0.04, 1000)
const params = new URLSearchParams(location.search)
const frozen = params.get('lightingTime')
const requested = shots.find((s) => s === params.get('shot'))
const inspect = params.get('inspect')
function direct(cam: PerspectiveCamera, t: number, shot: Shot) {
  const { x, yaw } = walk(t)
  const z = stageZ + 4
  cam.layers.set(0)
  if (shot === 'audience') {
    cam.layers.enable(2)
    cam.position.set(0, 4.8, stageZ + 7)
    cam.lookAt(-9, 1.38, stageZ + 29)
  } else if (shot === 'wide') {
    cam.position.set(0, 10, stageZ + 58)
    cam.lookAt(0, 9, stageZ)
  } else {
    const h = shot === 'close' ? 3.528 : 3.265
    const distance = shot === 'close' ? 0.93 : 2.02
    const angle = yaw * 0.85 + (shot === 'profile' ? 1.18 : 0.09 * Math.sin(t))
    cam.position.set(
      x + Math.sin(angle) * distance,
      h + 0.056,
      z + Math.cos(angle) * distance,
    )
    cam.lookAt(x, h, z)
  }
  cam.updateMatrixWorld()
}
// Average a stratified grid in linear space, smoothing with destination blending.
function createFeed(quality: Graphics['quality']) {
  const [width, height, fps] = feeds[quality]
  const camera = new PerspectiveCamera(31, width / height, 0.04, 1000)
  const target = new WebGLRenderTarget(width, height)
  const spill = new WebGLRenderTarget(1, 1, { depthBuffer: false })
  const material = new ShaderMaterial({
    transparent: true,
    blending: NormalBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: { image: { value: target.texture }, weight: { value: 1 } },
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D image;uniform float weight;
 void main(){vec3 c=vec3(0.);
 for(int i=0;i<16;i++)for(int j=0;j<16;j++)c+=texture2D(image,(vec2(float(i),float(j))+.5)/16.).rgb;
 gl_FragColor=vec4(c/256.,weight);}`,
  })
  const quad = new FullScreenQuad(material)
  return {
    target,
    spill,
    quad,
    material,
    camera,
    fps,
    width,
    height,
    last: -1,
    count: 0,
    dispose() {
      quad.dispose()
      material.dispose()
      target.dispose()
      spill.dispose()
    },
  }
}
export function useLive(quality: Graphics['quality']) {
  const feed = useMemo(() => createFeed(quality), [quality])
  const timeline = useMemo(
    () => ({
      seconds: 0,
      now() {
        return timeline.seconds
      },
    }),
    [],
  )
  useEffect(() => () => feed.dispose(), [feed])
  useFrame(({ clock }) => {
    if (audienceCam.userData.height !== feed.height) {
      audienceCam.aspect = feed.width / feed.height
      audienceCam.userData.height = feed.height
      audienceCam.updateProjectionMatrix()
      direct(audienceCam, 0, 'audience')
    }
    timeline.seconds =
      frozen !== null && Number.isFinite(+frozen)
        ? Math.max(0, +frozen)
        : clock.elapsedTime
  }, -1)
  useFrame(({ gl, scene, camera, clock }) => {
    camera.layers.enable(1)
    const t = timeline.seconds,
      shot = requested ?? shotAt(t)
    const tick = Math.floor(clock.elapsedTime * feed.fps + 0.0001)
    if (feed.last === tick) return
    const { target, spill, camera: cam, material } = feed
    direct(cam, t, shot)
    if (inspect !== null) {
      camera.position.copy(cam.position)
      camera.quaternion.copy(cam.quaternion)
      // Fixed review angles for checking the risers, grip printing and footfalls.
      if (inspect === 'players' || inspect === 'kit') {
        const side = inspect === 'players' ? -1 : 1
        camera.position.set(side * 9, 7.95, stageZ + 1.95)
        camera.lookAt(side * 9, 4.85, stageZ - 3.36)
      } else if (inspect === 'feet') {
        camera.position.set(walk(t).x, 3, stageZ + 8)
        camera.lookAt(walk(t).x, 2.93, stageZ + 4)
      } else if (inspect === 'wand') {
        camera.position.set(-4.4, 2.2, -52.35)
        camera.lookAt(-4.4, 1.79, -50.55)
      }
      if ('fov' in camera) {
        const c = camera as PerspectiveCamera
        c.fov = inspect === 'players' || inspect === 'kit' ? 64 : cam.fov
        c.updateProjectionMatrix()
      }
    }
    const previous = gl.getRenderTarget(),
      clear = gl.autoClear
    gl.setRenderTarget(target)
    gl.render(scene, cam)
    gl.setRenderTarget(spill)
    gl.autoClear = false
    material.uniforms.weight.value = feed.last < 0 || frozen !== null ? 1 : 0.23
    feed.quad.render(gl)
    gl.autoClear = clear
    gl.setRenderTarget(previous)
    feed.last = tick
    feed.count++
    const data = gl.domElement.dataset
    data.shot = shot
    data.feed = String(feed.count)
    data.resolution = feed.width + 'x' + feed.height
    data.textures = String(gl.info.memory.textures)
  }, 0.75)
  return { feed, time: timeline.now }
}
