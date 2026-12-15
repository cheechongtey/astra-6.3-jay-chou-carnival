// A drifting dust lane and two star fields at different depths.
export const nebula = `
uniform float seconds;
varying vec2 uv0;
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float stars(vec2 p){
 float r=hash(floor(p));
 vec2 d=fract(p)-.15-.7*vec2(hash(floor(p)+4.),hash(floor(p)+8.));
 return step(.81,r)*exp(-dot(d,d)*290.)*(.63+.37*sin(seconds*1.7+420.*r));
}
void main(){
 vec2 p=uv0-0.5;
 vec2 q=p*3.+vec2(.017,-.006)*seconds;
 float f=0.,amp=.53;
 for(int i=0;i<5;i++){
 f+=amp*noise(q);
 q=mat2(1.6,1.2,-1.2,1.6)*q+2.2;
 amp*=.5;
 }
 float band=exp(-11.*pow(abs(p.y-.62*p.x+.65*(f-.5)),2.));
 vec3 sky=vec3(.008,.004,.069)+band*f*mix(vec3(.029,.087,.83),vec3(.43,.05,.64),smoothstep(.3,.7,f));
 gl_FragColor=vec4(sky+stars(p*47.+seconds*.085)+.52*stars(p*84.+seconds*.05),1.);
}`
