import { videoScreen } from './videoScreen'
import { nebula } from './nebula'
import { outro, lighting } from './timeline'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import {
  Vector3,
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
import { clock, frame } from './playback'
const requested = shots.find((s) => s === params.get('shot'))
const inspect = params.get('inspect')
function direct(cam: PerspectiveCamera, t: number, shot: Shot) {
  const { x, yaw } = walk(t)
  const z = stageZ + 4
  cam.fov = shot === 'audience' ? 31 : 31 + 1.8 * Math.sin(t * 0.4)
  cam.updateProjectionMatrix()
  cam.layers.set(0)
  if (shot === 'audience') {
    cam.layers.enable(2)
    cam.position.set(0, 4.8, stageZ + 7)
    cam.lookAt(-9, 1.38, stageZ + 29)
  } else if (shot === 'band') {
    const x = t < 100 ? -7.54 : 7.54
    cam.position.set(x + 0.45, 4.02, stageZ + 1.7)
    cam.lookAt(x, 3.72, stageZ - 1.7)
  } else if (shot === 'wide') {
    cam.position.set(
      6 * Math.sin(t * 0.19),
      t < 8 ? 22 : 10,
      stageZ + (t < 8 ? 105 : 58),
    )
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
// Average a stratified grid in linear space, using a time-keyed tint.
function createFeed(quality: Graphics['quality']) {
  const [width, height, fps] = feeds[quality]
  const camera = new PerspectiveCamera(31, width / height, 0.04, 1000)
  const target = new WebGLRenderTarget(width, height)
  const spill = new WebGLRenderTarget(1, 1, { depthBuffer: false })
  const material = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      image: { value: target.texture },
      tint: { value: new Vector3() },
    },
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D image;uniform vec3 tint;
 void main(){vec3 c=vec3(0.);
 for(int i=0;i<16;i++)for(int j=0;j<16;j++)c+=texture2D(image,(vec2(float(i),float(j))+.5)/16.).rgb;
 gl_FragColor=vec4(c/256.*tint,1.);}`,
  })
  const stars = new FullScreenQuad(
    new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { seconds: { value: 0 } },
      vertexShader:
        'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: nebula,
    }),
  )
  const quad = new FullScreenQuad(material)
  let screen: ReturnType<typeof videoScreen> | undefined
  return {
    target,
    spill,
    quad,
    stars,
    material,
    camera,
    fps,
    width,
    height,
    last: -1,
    revision: -1,
    count: 0,
    record(tick: number, t: number) {
      this.last = tick
      this.revision = frame.revision
      if (t < outro) this.count++
    },
    screenFor(video: HTMLVideoElement | null) {
      if (screen && screen.video !== video) {
        screen.dispose()
        screen = undefined
      }
      if (video && !screen) screen = videoScreen(video)
      return screen
    },
    drawStars(t: number, renderer: import('three').WebGLRenderer) {
      ;(stars.material as ShaderMaterial).uniforms.seconds.value = t - outro
      stars.render(renderer)
    },
    dispose() {
      screen?.dispose()
      screen = undefined
      stars.material.dispose()
      stars.dispose()
      quad.dispose()
      material.dispose()
      target.dispose()
      spill.dispose()
    },
  }
}
export function useLive(quality: Graphics['quality']) {
  const feed = useMemo(() => createFeed(quality), [quality])
  useEffect(() => () => feed.dispose(), [feed])
  useFrame(({ gl }) => {
    if (audienceCam.userData.height !== feed.height) {
      audienceCam.aspect = feed.width / feed.height
      audienceCam.userData.height = feed.height
      audienceCam.updateProjectionMatrix()
      direct(audienceCam, 0, 'audience')
    }
    frame.seconds = clock.sample(performance.now())
    gl.domElement.dataset.time = String(frame.seconds)
    const tick = Math.floor(frame.seconds * feed.fps)
    frame.capture = tick / feed.fps
    frame.due = feed.last !== tick || feed.revision !== frame.revision
  }, -1)
  useFrame(({ gl, scene, camera }) => {
    camera.layers.enable(1)
    if (!frame.due) return
    const t = frame.capture,
      shot = requested ?? shotAt(t)
    const tick = Math.round(t * feed.fps)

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
    const screen = feed.screenFor(t < outro ? clock.image : null)
    if (t >= outro) {
      feed.drawStars(t, gl)
    } else if (screen) screen.draw(gl, target)
    else gl.render(scene, cam)
    gl.setRenderTarget(spill)
    gl.autoClear = false
    const { gold } = lighting(t)
    material.uniforms.tint.value.set(1 + 0.25 * gold, 1, 1 - 0.22 * gold)
    feed.quad.render(gl)
    gl.autoClear = clear
    gl.setRenderTarget(previous)
    feed.record(tick, t)
    const data = gl.domElement.dataset
    data.shot = t >= outro ? 'nebula' : screen ? 'video' : shot
    data.feed = String(feed.count)
    data.resolution = feed.width + 'x' + feed.height
    data.textures = String(gl.info.memory.textures)
  }, 0.75)
  return { feed }
}
