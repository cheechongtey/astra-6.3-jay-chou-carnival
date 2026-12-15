import {
  ShaderMaterial,
  VideoTexture,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// One low-resolution cover image for both cabinets. The centered foreground
// samples the original frame directly, including all four edges.
export function videoScreen(video: HTMLVideoElement) {
  const texture = new VideoTexture(video)
  const background = new WebGLRenderTarget(48, 52, { depthBuffer: false })
  const aspect = video.videoWidth / video.videoHeight / (13.6 / 14.6)
  const material = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      movie: { value: texture },
      fill: { value: null as typeof background.texture | null },
      aspect: { value: aspect },
      cover: { value: true },
    },
    vertexShader:
      'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
   varying vec2 st;
   uniform sampler2D movie,fill;
   uniform float aspect;
   uniform bool cover;
   vec3 readFrame(vec2 uv){
     return sRGBTransferEOTF(texture2D(movie,uv)).rgb;
   }
   void main(){
     vec2 ratio=vec2(1./aspect,aspect);
     vec2 uv=(st-.5)*(cover?min(ratio,1.):max(ratio,1.))+.5;
     vec3 color=vec3(0.);
     if(cover){
       for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
         color+=readFrame(uv+vec2(float(i),float(j))*.005)/9.;
     }else if(all(lessThanEqual(abs(uv-.5),vec2(.5)))){
       color=readFrame(uv);
     }else{
       for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)
         color+=texture2D(fill,st+vec2(float(i),float(j))*.024).rgb*.022;
     }
     gl_FragColor=vec4(color,1.);
   }`,
  })
  const quad = new FullScreenQuad(material)
  return {
    video,
    draw(gl: WebGLRenderer, target: WebGLRenderTarget) {
      texture.needsUpdate = true
      material.uniforms.cover.value = true
      material.uniforms.fill.value = null
      gl.setRenderTarget(background)
      quad.render(gl)
      material.uniforms.cover.value = false
      material.uniforms.fill.value = background.texture
      gl.setRenderTarget(target)
      quad.render(gl)
    },
    dispose() {
      texture.dispose()
      background.dispose()
      material.dispose()
      quad.dispose()
    },
  }
}
