import { Confetti } from './Confetti'
import { lighting } from './timeline'
import { useShowFrame, invalidateShow } from './playback'
import { useEffect } from 'react'
import { Performance } from './Performance'
import { useLive } from './live'
import { Scenery } from './Scenery'
import { useMemo } from 'react'
import { Rig } from './Rig'
import { levels, type Graphics } from './graphics'

import { ShaderMaterial, DoubleSide, Vector3 } from 'three'
import { stageZ } from './layout'
import { buildStage } from './stageGeometry'

const structure = buildStage()
const vertex = `
attribute float surface;
varying float kind;
varying vec3 p, n, base, eye;
void main(){
 kind=surface;
 p=position;
 n=normal;
 base=color;
 eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragment = `
varying float kind;
varying vec3 p,n,base,eye;
uniform bool broadcast; uniform vec3 washColor; uniform sampler2D spillMap; uniform vec3 dirs[14];
uniform float spill,reflection,beams,detail;
void main(){
 vec3 normalDir=normalize(n)*(gl_FrontFacing?1.:-1.);
 vec3 V=normalize(eye);
 vec3 R=reflect(-V,normalDir);
 float side=sign(p.x);
 vec3 delta=vec3(24.*side,10.5,2.54)-p;
 vec3 led=broadcast?vec3(0.):texture2D(spillMap,vec2(.5)).rgb;
 float facing=.35+.65*abs(dot(normalDir,normalize(delta)));
 float falloff=1.-smoothstep(5.,17.,length(delta));
 vec3 light=led*spill*falloff*facing*smoothstep(-3.,3.,p.z);
 vec3 wash=washColor*(.36+.64*max(0.,normalDir.z+normalDir.y));
 vec3 c=base*(vec3(.44,.32,.62)+washColor)+wash+light*.75;
 float shine=0.;
 if(reflection>0. && beams>0.){
   for(int i=0;i<14;i++){
     if(i>=12 && detail<2.)break;
     vec3 L=vec3((i%2==0?-1.:1.)*(3.+float(i/2)*4.6),19.96,5.52)-p;
     vec3 H=normalize(normalize(L)+V);
     float spec=max(0.,dot(normalDir,H));
     shine+=pow(spec,detail>0.?32.:12.)*(.5+.5*dirs[i].x)+
       pow(max(dot(R,dirs[i]),0.),48.)*.48;
   }
 }
 if(kind>3.5)c=base*1.02+light;
 else if(kind>2.5)c+=reflection*vec3(.47,.59,.83)*shine;
 else if(kind>1.5){
    float angle=abs(dot(normalDir,V));
    c=mix(c, mix(vec3(.0,.48,1.3),vec3(1.,.012,.42),smoothstep(.1,.9,sin(p.z*2.)*.5+.5)),.63);c+=base*.08+reflection*(.082+.08*cos(6.*angle+vec3(0.,2.,4.))+shine*vec3(.65,.66,1.));
 }else if(kind>.5 && normalDir.y>.7){
    float band=exp(-.03*delta.x*delta.x)*smoothstep(1.,5.,p.z);
    float streak=.78+.22*sin(p.x*4.+p.z*1.3);
    c+=reflection*(band*led*streak*1.6+vec3(.37,.36,.64)*shine*streak);
 }
 gl_FragColor=vec4(c,1.);
}`
export function Stage({ settings: s }: { settings: Graphics }) {
  const { feed } = useLive(s.quality)
  const directions = useMemo(
    () => Array.from({ length: 14 }, () => new Vector3()),
    [],
  )
  const uniforms = useMemo(
    () => ({
      broadcast: { value: false },
      dirs: { value: directions },
      washColor: { value: new Vector3() },
      spillMap: { value: feed.spill.texture },

      spill: { value: Number(s.spill) },
      reflection: { value: Number(s.reflections) },
      beams: { value: Number(s.beams) },
      detail: { value: levels.indexOf(s.quality) },
    }),
    [directions, s, feed],
  )
  useEffect(invalidateShow, [s])
  useShowFrame((t) => {
    const { purple, verse, blue, gold } = lighting(t)
    uniforms.washColor.value.set(
      0.006 + 0.4 * purple + 0.57 * gold,
      0.019 + 0.028 * verse + 0.24 * gold,
      0.24 + 0.14 * verse + 0.35 * blue + 0.2 * purple - 0.34 * gold,
    )
  })
  return (
    <group position={[0, 0, stageZ]}>
      <Performance settings={s} />
      <Confetti quality={s.quality} />
      <Scenery /> <Rig settings={s} directions={directions} />
      <mesh
        geometry={structure}
        onBeforeRender={(_, __, camera, ___, material) => {
          if (material instanceof ShaderMaterial)
            material.uniforms.broadcast.value = camera === feed.camera
        }}
      >
        <shaderMaterial
          side={DoubleSide}
          vertexColors
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={fragment}
        />
      </mesh>
      {[-24, 24].map((x) => (
        <mesh layers-mask={2} key={x} position={[x, 10.5, 2.54]}>
          <planeGeometry args={[13.6, 14.6]} />
          <shaderMaterial
            uniforms={{ art: { value: feed.target.texture } }}
            vertexShader={`
 varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
            fragmentShader={`
 varying vec2 v;
 uniform sampler2D art;
 void main(){
 vec2 grid=v*vec2(160.,170.);
 float blend=1.-smoothstep(.22,.6,length(fwidth(grid)));
 float dots=smoothstep(.34,.5,length(fract(grid)-.5));
 gl_FragColor=vec4(texture2D(art,v).rgb*(1.32-.32*blend*dots),1.);
 }`}
          />
        </mesh>
      ))}
    </group>
  )
}
