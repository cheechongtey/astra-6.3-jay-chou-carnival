import { frame } from './playback'
import { useFrame } from '@react-three/fiber'
import { useRef, useEffect } from 'react'
import {
  HalfFloatType,
  WebGLRenderTarget,
  ShaderMaterial,
  Vector2,
  Vector3,
  MathUtils,
} from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { levels, type Graphics } from './graphics'
import { stageZ } from './layout'

function post() {
  const scene = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 })
  const blur = () =>
    new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false })
  const x = blur(),
    y = blur()
  const uniforms = {
    source: { value: scene.texture },
    glow: { value: y.texture },
    stepUV: { value: new Vector2() },
    extract: { value: true },
    exposure: { value: 1 },
    bloom: { value: false },
  }
  function pass(fragmentShader: string) {
    return new ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader:
        'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 v; uniform sampler2D source;' + fragmentShader,
    })
  }
  const diffuse = pass(`
 uniform vec2 stepUV;
 uniform bool extract;
 vec3 sampleAt(float offset){
   vec3 c=texture2D(source,v+stepUV*offset).rgb;
   return extract ? c*smoothstep(.32,.88,max(c.r,max(c.b,c.g))) : c;
 }
 void main(){
   vec3 c=.227*sampleAt(0.)+.316*(sampleAt(1.38)+sampleAt(-1.38))+.0705*(sampleAt(3.23)+sampleAt(-3.23));
   gl_FragColor=vec4(c,1.);
 }`)
  const finish = pass(`
 uniform float exposure;
 uniform bool bloom;
 uniform sampler2D glow;
 void main(){
   vec3 c=texture2D(source,v).rgb;
   if(bloom)c+=texture2D(glow,v).rgb*.33;
   c*=exposure;
   vec3 high=max(c-.68,0.);
   gl_FragColor=vec4(min(c,.68)+.32*high/(high+.32),1.);
   #include <colorspace_fragment>
 }`)
  const quad = new FullScreenQuad(finish)
  return {
    scene,
    x,
    y,
    quad,
    uniforms,
    diffuse,
    finish,
    size: new Vector2(),
    direction: new Vector3(),
    center: new Vector3(0, 11, stageZ),
    dispose() {
      for (const item of [scene, x, y, quad, diffuse, finish]) item.dispose()
    },
  }
}
export function Lighting({ settings: s }: { settings: Graphics }) {
  const pipeline = useRef<ReturnType<typeof post> | null>(null)
  useEffect(
    () => () => {
      pipeline.current?.dispose()
      pipeline.current = null
    },
    [],
  )
  const revision = useRef(-1)
  useFrame(({ gl, camera, scene }, dt) => {
    pipeline.current ??= post()
    const {
      scene: target,
      x,
      y,
      quad,
      uniforms: u,
      diffuse,
      finish,
      size,
      direction,
      center,
    } = pipeline.current
    gl.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    gl.setRenderTarget(target)
    gl.render(scene, camera)
    u.bloom.value = s.bloom
    if (s.bloom) {
      const scale = [6, 4, 2][levels.indexOf(s.quality)]
      const w = Math.max(1, Math.floor(size.x / scale)),
        h = Math.max(1, Math.floor(size.y / scale))
      x.setSize(w, h)
      y.setSize(w, h)
      quad.material = diffuse
      u.extract.value = true
      u.stepUV.value.set(1.5 / w, 0)
      gl.setRenderTarget(x)
      quad.render(gl)
      u.source.value = x.texture
      u.extract.value = false
      u.stepUV.value.set(0, 1.5 / h)
      gl.setRenderTarget(y)
      quad.render(gl)
      u.source.value = target.texture
    }
    direction.copy(center).project(camera)
    const coverage =
      direction.z > 1
        ? 0
        : 1 -
          MathUtils.smoothstep(
            Math.max(Math.abs(direction.x), Math.abs(direction.y)),
            0.25,
            1.15,
          )
    const goal = 1 + 0.65 * (1 - coverage)
    const adapted =
      revision.current === frame.revision
        ? MathUtils.damp(u.exposure.value, goal, 3, dt)
        : goal
    revision.current = frame.revision
    // Stop subpixel changes after the transition so comparisons are repeatable.
    u.exposure.value = !s.adaptation
      ? 1
      : Math.abs(goal - adapted) < 0.003
        ? goal
        : adapted
    quad.material = finish
    gl.setRenderTarget(null)
    quad.render(gl)
  }, 1)
  return null
}
