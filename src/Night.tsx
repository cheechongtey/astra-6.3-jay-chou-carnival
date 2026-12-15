import type { Hue } from './wands'
import { useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  Float32BufferAttribute,
} from 'three'
import { Crowd } from './Crowd'
import { trusses } from './layout'
import { bowl } from './venue'

const fixtures = new BufferGeometry()
const lamps = Array.from({ length: trusses }, (_, i) =>
  bowl((i * 2 * Math.PI) / trusses, 56.7, 49.4),
)
fixtures.setAttribute(
  'position',
  new Float32BufferAttribute(
    lamps.flatMap((p) => p.toArray()),
    3,
  ),
)

export function Night({ lit, hue }: { lit: boolean; hue: Hue }) {
  const height = useThree((s) => s.size.height * s.viewport.dpr)
  return (
    <>
      <mesh>
        <sphereGeometry args={[800, 48, 32]} />
        <shaderMaterial
          side={BackSide}
          depthWrite={false}
          vertexShader={`
          varying vec3 direction;
          void main(){
            direction=position;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`}
          fragmentShader={`
          varying vec3 direction;
          void main(){
            vec3 ray=normalize(direction);
            float glow=exp(-abs(ray.y)*5.);
            vec3 sky=mix(vec3(.012,.019,.065),vec3(.18,.19,.39),glow);
            vec2 uv=ray.xy*180.;
            float star=fract(sin(dot(floor(uv),vec2(21.78,78.23)))*372.4);
            if(star>.97) sky+=vec3(.42)*(1.-smoothstep(0.,.15,length(fract(uv)-.5)));
            gl_FragColor=sRGBTransferEOTF(vec4(sky,1.));
          }`}
        />
      </mesh>
      <points geometry={fixtures}>
        <shaderMaterial
          uniforms={{ height: { value: height } }}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          vertexShader={`
          uniform float height;
          void main(){
            vec4 p=modelViewMatrix*vec4(position,1.);
            gl_Position=projectionMatrix*p;
            gl_PointSize=clamp(height*6.*projectionMatrix[1][1]/(-p.z),6.,200.);
          }`}
          fragmentShader={`
          void main(){
            vec2 p=gl_PointCoord-.5;
            float r=dot(p,p);
            float glow=exp(-r*20.)*.18+exp(-r*220.)*.4+exp(-r*1700.);
            gl_FragColor=vec4(.28,.38,.96,glow*.34);
          }`}
        />
      </points>
      <Crowd lit={lit} hue={hue} />
      <Crowd lit={lit} hue={hue} feed />
    </>
  )
}
