import { useMemo, useRef } from 'react'
import { Mesh, Vector2 } from 'three'
import { useShowFrame } from './playback'
import { ageAt, density, seeds } from './flakes'
import { lighting } from './timeline'
import type { Graphics } from './graphics'

const seed = seeds()
// Keep attribute identity across React renders and preset changes.
const corners = new Float32Array([
  -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0,
])
const indices = new Uint16Array([0, 1, 2, 0, 2, 3])
// One quad per flake. Analytic drag and gravity allow direct access to
// every point in the flight without maintaining a simulation buffer.
const vertex = `
attribute vec4 seed;
uniform vec2 cue;
varying vec3 metal;
void main(){
 float a=cue.x-6.*seed.w*seed.w;
 float phase=seed.z*6.283185;
 float rise=1.-exp(-max(a,0.)*.66);
 float drift=1.-exp(-max(a,0.)*.16);
 float height=2.4+(14.+18.*seed.y)*rise;
 float speed=.22+1.08*seed.x;
 float y=height-speed*max(0.,a-3.)+.38*sin(a*1.5+phase);
 if(a<0.||y<.2){gl_Position=vec4(2.,2.,2.,1.);return;}
 float x=(mod(float(gl_InstanceID),6.)-2.5)*8.;
 x+=drift*(19.*cos(phase)+3.*sin(.33*a+seed.x*7.));
 float z=6.+drift*(16.+13.*sin(phase)+6.*seed.y)+sin(.9*a+phase);
 float spin=a*(2.+seed.z*6.)+seed.y*20.;
 float tilt=sin(spin*.7+phase)*1.5;
 vec3 u=vec3(cos(spin),sin(spin),0.);
 vec3 v=vec3(-u.y*cos(tilt),u.x*cos(tilt),sin(tilt));
 vec3 p=vec3(x,y,z)+(u*position.x*.085+v*position.y*.185)*(.7+seed.w*.72);
 vec3 n=cross(u,v);
 vec3 eye=normalize(cameraPosition-(modelMatrix*vec4(p,1.)).xyz);
 vec3 lamp=normalize(vec3(14.*sin(.83*a+x*.12),20.,5.)-p);
 float glint=pow(abs(dot(n,normalize(eye+lamp))),18.);
 float sweep=pow(.5+.5*sin(.34*x+.3*z-a*1.8),4.);
 vec3 foil=mix(vec3(1.,.95,.86),vec3(1.,.52,.07),step(.5,seed.w));
 metal=foil*mix(vec3(.69,.76,1.),vec3(1.5,.99,.5),cue.y)*(.42+abs(n.z)*.76+glint*5.+sweep);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
export function Confetti({ quality }: { quality: Graphics['quality'] }) {
  const ref = useRef<Mesh>(null)
  const cue = useMemo(() => new Vector2(), [])
  useShowFrame((t) => {
    ref.current!.visible = ageAt(t) >= 0
    cue.set(ageAt(t), lighting(t).gold)
  })
  return (
    <mesh ref={ref} frustumCulled={false}>
      <instancedBufferGeometry instanceCount={density[quality]}>
        <bufferAttribute attach="attributes-position" args={[corners, 3]} />
        <bufferAttribute attach="index" args={[indices, 1]} />
        <instancedBufferAttribute attach="attributes-seed" args={[seed, 4]} />
      </instancedBufferGeometry>
      <shaderMaterial
        side={2}
        uniforms={{ cue: { value: cue } }}
        vertexShader={vertex}
        fragmentShader="varying vec3 metal;void main(){gl_FragColor=vec4(metal,1.);}"
      />
    </mesh>
  )
}
