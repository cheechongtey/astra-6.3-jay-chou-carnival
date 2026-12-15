import { lighting } from './timeline'
import { useShowFrame } from './playback'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, Vector2, DoubleSide, Group, Vector3 } from 'three'
import { levels, type Graphics } from './graphics'

const noise = `
float hash(vec2 p){
 vec3 v=fract(p.xyx*.1031);
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float mist(vec2 p){
 vec2 i=floor(p), f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
`
const vertex = `
varying vec2 v;
void main(){
 v=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const shaft = `
varying vec2 v;
uniform vec2 motion;uniform vec3 beam;
#define time motion.x
#define haze motion.y
${noise}
void main(){
 float r=abs(v.x-.5)*2.;
 float edge=exp(-r*r*5.)*(1.-smoothstep(.72,1.,r));
 float air=mix(1.,.64+.76*mist(vec2(v.y*11.-time*.27,time*.13+v.x*.32)),haze);
 float fade=pow(max(0.,1.-v.y),2.4);
 gl_FragColor=vec4(beam,edge*air*fade*.39);
}`
const cloud = `
varying vec2 v;
uniform float detail;
uniform vec2 motion;uniform vec3 beam;
#define time motion.x
${noise}
void main(){
 vec2 p=v*vec2(7.,4.)-vec2(.095,.027)*time;
 float n=mist(p)*.65+.25*mist(p*2.4+time*.07);
 if(detail>1.)n+=.1*mist(p*5.5);
 float falloff=pow(max(0.,1.-length((v-.5)*2.)),1.7);
 gl_FragColor=vec4(mix(vec3(.19,.051,.85),beam*.65,.54),falloff*(.012+.102*n));
}`
const flare = `
varying vec2 v;
void main(){
 if(!gl_FrontFacing) discard;
 vec2 p=abs(2.*v-1.);
 float a=exp(-length(p)*7.)+.42*exp(-p.y*64.-p.x*3.);
 gl_FragColor=vec4(.64,.68,1.,a*(1.-smoothstep(.6,1.,length(p))));
}`
// Taper in the vertex shader. The local Z axis follows the lamp.
const ribbon = `
varying vec2 v;
void main(){
 v=uv;
 vec3 axis=modelMatrix[2].xyz;
 vec3 source=modelMatrix[3].xyz;
 vec3 across=normalize(cross(axis,cameraPosition-source));
 vec3 pos=source+axis*(.48+v.y*91.)+across*(v.x-.5)*(.69+v.y*8.);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
const warm = new Vector3(1.8, 0.87, 0.25)
const front = new Vector3(0, 0, 1)
const blend = {
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  side: DoubleSide,
  forceSinglePass: true,
}
export function Rig({
  settings: s,
  directions,
}: {
  settings: Graphics
  directions: Vector3[]
}) {
  const heads = useRef<Group>(null)
  const count = s.quality === 'High' ? 14 : 12
  // Fiber copies uniform entries. Share the mutable vector across every pass.
  const motion = useMemo(() => new Vector2(), [])
  const uniforms = useMemo(
    () => ({
      motion: { value: motion },
      beam: { value: new Vector3() },
      detail: { value: levels.indexOf(s.quality) },
    }),
    [s.quality, motion],
  )
  useShowFrame((t) => {
    if (!s.beams && !s.haze) return
    const { energy, gold, purple, verse } = lighting(t)
    uniforms.beam.value
      .set(
        0.8 - 0.55 * verse + 0.7 * purple,
        0.83 + 0.13 * verse - 0.65 * purple,
        1.1,
      )
      .lerp(warm, gold)
      .multiplyScalar(0.84 + energy)
    motion.set(t, Number(s.haze))
    if (!s.beams) return
    heads.current?.children.forEach((lamp, i) => {
      const side = i % 2 ? 1 : -1
      const spread = Math.floor(i / 2) / (count / 2 - 1)
      const fan = Math.sin(t * 0.39)
      const dir = directions[i]
        .set(
          side *
            ((spread - 0.37) * (0.8 + 0.32 * fan) +
              (0.18 + energy * 0.44) * Math.sin(t * 0.34 + spread * 2)),
          0.12 + 0.38 * (1 - spread) + 0.16 * Math.sin(t * 0.51 + spread * 4),
          1,
        )
        .normalize()
      lamp.quaternion.setFromUnitVectors(front, dir)
    })
  })
  return (
    <>
      {s.haze &&
        [-3, 12, 33].map((z, i) => (
          <mesh key={z} position={[0, 17 + i * 5, z]} scale={[121, 52, 1]}>
            <planeGeometry />
            <shaderMaterial
              {...blend}
              vertexShader={vertex}
              fragmentShader={cloud}
              uniforms={uniforms}
            />
          </mesh>
        ))}
      <group ref={heads}>
        {Array.from({ length: count }, (_, i) => (
          <group
            key={i}
            position={[
              (i % 2 ? 1 : -1) * (3 + Math.floor(i / 2) * 4.6),
              19.96,
              5.52,
            ]}
          >
            <mesh>
              <boxGeometry args={[0.85, 0.74, 0.86]} />
              <meshBasicMaterial color="#252749" />
            </mesh>
            {s.beams && (
              <>
                <mesh position-z={0.45}>
                  <circleGeometry args={[0.32, 12]} />
                  <meshBasicMaterial color={[4, 4, 5]} />
                </mesh>
                <mesh frustumCulled={false}>
                  <planeGeometry />
                  <shaderMaterial
                    {...blend}
                    vertexShader={ribbon}
                    fragmentShader={shaft}
                    uniforms={uniforms}
                  />
                </mesh>
                {s.flare && (
                  <mesh position-z={0.5} scale={[8, 4, 1]}>
                    <planeGeometry />
                    <shaderMaterial
                      {...blend}
                      vertexShader={vertex}
                      fragmentShader={flare}
                    />
                  </mesh>
                )}
              </>
            )}
          </group>
        ))}
      </group>
    </>
  )
}
