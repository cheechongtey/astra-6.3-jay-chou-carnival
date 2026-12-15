import { lighting } from './timeline'
import type { DirectionalLight } from 'three'
import { useShowFrame } from './playback'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  DoubleSide,
  Group,
  Object3D,
  SpotLight,
  Vector3,
} from 'three'
import { singer, band } from './ensemble'
import { walk } from './show'
import type { Graphics } from './graphics'
const vertical = new Vector3(0, 1, 0)
const key = new Vector3(-3, 15, 12),
  rim = new Vector3(1, 13, -3)
export function Performance({ settings }: { settings: Graphics }) {
  const bandLight = useRef<DirectionalLight>(null)
  const lead = useMemo(() => singer(), []),
    players = useMemo(() => band(), [])
  const target = useMemo(() => new Object3D(), [])
  const pool = useRef<Group>(null),
    front = useRef<SpotLight>(null),
    rear = useRef<SpotLight>(null)
  useShowFrame((t) => {
    const { gold } = lighting(t)
    bandLight.current!.color.setRGB(
      0.47 + 0.63 * gold,
      0.62 + 0.25 * gold,
      1 - 0.45 * gold,
    )
    lead.update(t)
    players.update(t)
    const x = walk(Math.max(0, t - 0.085)).x
    target.position.set(x, 3.15, 4)
    pool.current!.position.set(x, 2.013, 4)
    for (const lamp of [front.current!, rear.current!]) {
      const dir = lamp.position.clone().sub(target.position)
      lamp.angle = Math.atan(1.6 / dir.length())
      const shaft = lamp.children[0]
      if (!shaft) continue
      // SpotLight itself stays unrotated. The cone tip is at its origin.
      shaft.scale.y = dir.length()
      shaft.position.copy(dir).multiplyScalar(-0.5)
      shaft.quaternion.setFromUnitVectors(vertical, dir.normalize())
    }
  })
  return (
    <>
      <primitive object={lead.surface} />
      <primitive object={players.surface} />
      <hemisphereLight args={['#d4dfff', '#9d70ce', 0.72]} />
      <directionalLight
        ref={bandLight}
        position={[0, 8, 6]}
        intensity={1.15}
        color="#b7cfff"
      />
      <primitive object={target} />
      {[key, rim].map((pos, i) => (
        <spotLight
          key={i}
          ref={i ? rear : front}
          position={pos}
          target={target}
          color={i ? '#af47ff' : '#ffecd2'}
          intensity={i ? 6 : 2.25}
          decay={0}
          penumbra={0.65}
        >
          {settings.haze && settings.beams && (
            <mesh>
              <coneGeometry args={[1.55, 1, 32, 1, true]} />
              <meshBasicMaterial
                transparent
                blending={AdditiveBlending}
                opacity={0.028}
                depthWrite={false}
                side={DoubleSide}
                color={i ? '#a447ff' : '#fff0dd'}
              />
            </mesh>
          )}
        </spotLight>
      ))}
      <group ref={pool}>
        <mesh rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.65, 48]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
            fragmentShader="varying vec2 v;void main(){gl_FragColor=vec4(1.,.82,.63,.31*(1.-smoothstep(.14,.5,length(v-.5))));}"
          />
        </mesh>
      </group>
    </>
  )
}
