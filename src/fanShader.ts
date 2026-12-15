// Shared skeletal pose for the four body meshes, phone surfaces and glow sprites.
export const fanVertex = `
attribute vec4 anchor; // xyz, yaw
attribute vec4 traits; // standing, style, phase, group
attribute vec3 props; // phone, wand hand, paired turn direction
#ifndef SPRITE
attribute vec3 part;
#else
varying vec2 vUv;
uniform float pixels;
#endif
varying vec3 paint;
uniform float seconds;
uniform vec3 hue;
#if LEVEL < 2
varying vec3 decal;
#endif
uniform bool lit;

mat2 rotate2(float a){
 float c=cos(a),s=sin(a);
 return mat2(c,s,-s,c);
}
void main(){
 #if LEVEL < 2
 decal=vec3(0.);
 if(part.y==7.){
 float face=step(0.,position.z);
 decal=vec3((position.x*(face-.5)/.135+.25)+face*.5,(position.y-.23)/.125+.5,1.);
 }
 #endif
 float style=traits.y, phase=traits.z, group=traits.w;
 float t=seconds, seated=1.-traits.x;
 float size=.965+.065*phase;
 float side=props.y;
 float slot=fract(t/12.+group);
 float action=fract(group*17.+floor(slot*4.)*.37);
 float blend=smoothstep(0.,.18,fract(slot*4.))*(1.-smoothstep(.8,1.,fract(slot*4.)));
 float wave=sin(t*(2.618+.035*(phase-.5))+group*18.+phase*1.15);
 float cheer=step(.85,action)*(1.-step(.95,action))*blend;
 float friendTurn=step(.95,action)*blend*props.z;
 float swing=(1.-step(.45,action))*blend;
 float at=t-phase*.87;
 float invite=smoothstep(123.,125.,at)-smoothstep(146.,148.,at);
 float chorus=smoothstep(148.,192.,at)-smoothstep(263.,265.,at);
 float burst=smoothstep(263.,264.,at)-smoothstep(272.,279.,at);
 float applause=smoothstep(276.,281.,at)*(1.-.72*smoothstep(283.,384.,at));
 float response=max(invite,burst);
 float syncWave=sin(t*2.15+phase+anchor.x*.08+anchor.z*.055);
 wave=mix(wave,syncWave,.18+.54*chorus+.43*response);
 swing=mix(swing,.9,.55*chorus);
 cheer=max(cheer,max(response*(.68+.32*phase),applause*(.73+.25*sin(at*8.))));
 float sway=wave*(.022+.045*blend*(1.-step(.7,action)));
 float raise=.38+.34*swing+.47*cheer+.08*wave+.09*phase;
 raise=mix(.23+.1*phase,min(1.,raise+.15*chorus),smoothstep(0.,16.,at));
 float lean=wave*(.11+.53*swing+.2*response);
 // Two front-row gestures alternate with long rests. Use a periodic clock
 // so the entire foreground crossing sequence can be inspected in 12 s.
 if(abs(anchor.x)<1.2 && anchor.z>117. && anchor.z<119.5 && traits.x>.5){
  float pulse=smoothstep(.78,.99,cos(t*.52359878+sign(anchor.x)*1.570796));
  raise=.20+.79*pulse;
  lean=-sign(anchor.x)*.51*pulse;
  sway=0.;
 }
 float shift=.45*seated;
 float yaw=anchor.w;
 mat2 facing=rotate2(yaw);
 vec3 p=position,n=normal;
 float wand=0.;
 #ifndef SPRITE
 float joint=part.x;
 float tint=part.y;
 if((joint==7. && seated>.5)||(joint==8. && seated<.5)||
   (part.z>0. && part.z!=floor(style*5.)+1.)){
   gl_Position=vec4(2.,2.,2.,1.);return;
 }
 bool upper=joint<7.;
 if(joint==1.){
   mat2 turn=rotate2(friendTurn*.87+sway);
   p.xz=turn*p.xz;n.xz=turn*n.xz;
 }
 #if LEVEL == 3
 p.y=max(p.y-shift,.02);
 upper=false;
 p.x+=sway*p.y;
 p.xz=vec2(viewMatrix[0][0],viewMatrix[2][0])*p.x;
 facing=mat2(1.);
 #endif
 bool arm=joint>=2. && joint<=6.;
 float hand=joint<4.?-1.:1.;
 wand=float(joint==6.);
 if(wand>.5)hand=side;
 #else
 bool arm=true,upper=true;
 #ifdef PHONE
 float hand=-side;
 #else
 float hand=side;
 #endif
 p=vec3(0.);
 #endif
 if(arm){
  bool holding=hand==side;
  bool recording=!holding && props.x>.5;
  float lift=holding?raise:recording?mix(.16,.59+.24*sin(t*.93+phase*31.)+.16*max(chorus,response),smoothstep(phase*12.,phase*12.+3.,t)):.035+.87*cheer;
  float angle=holding?lean:hand*.09;
  mat2 tilt=rotate2(-angle);
  mat2 shoulder=rotate2(mix(-2.94,-.18,lift));
  mat2 elbow=rotate2(mix(-1.47,.06,lift));
  vec3 fore=vec3(0.,.31,0.);
  fore.yz=shoulder*fore.yz;
  #ifndef SPRITE
  if(wand>.5){
    if(!lit){gl_Position=vec4(2.,2.,2.,1.);return;}
    p.y+=.306;
  }
  bool lower=joint==3.||joint==5.||joint==6.;
  #else
  bool lower=true;
  #ifdef PHONE
  p.y=.371;
  #else
  p.y=.535;
  #endif
  #endif
  if(lower){
    // Keep the handle upright in the fist even when the elbow drops.
    #ifdef SPRITE
    bool handle=holding;
    #else
    bool handle=wand>.5;
    #endif
    if(handle){
     p.y-=.306;
     mat2 wrist=rotate2(mix(-.31,.06,lift));
     p.yz=wrist*p.yz+elbow*vec2(.306,0.);
     n.yz=wrist*n.yz;
    }else{
     p.yz=elbow*p.yz;n.yz=elbow*n.yz;
    }
    p+=fore;
  }else{
    p.yz=shoulder*p.yz;n.yz=shoulder*n.yz;
  }
  p.xy=tilt*p.xy;n.xy=tilt*n.xy;
  p+=vec3(hand*.204,1.365,0.);
 }
 if(upper){
  p.x+=sway*(p.y-.91);
  p.y-=shift;
 }
 p.x*=.94+.12*style;
 p*=size;
 p.xz=facing*p.xz;
 vec4 eye=modelViewMatrix*vec4(p+anchor.xyz,1.);
 #ifdef SPRITE
 vUv=uv-.5;
 #ifdef PHONE
 vec2 dims=phase>.56?vec2(.164,.081):vec2(.081,.164);
 eye.xy+=position.xy*max(dims,vec2(2.9)*(-eye.z)/(pixels*projectionMatrix[1][1]));
 paint=vec3(smoothstep(15.,25.,-eye.z));
 #else
 float diameter=clamp(.75*pixels*projectionMatrix[1][1]/max(.1,-eye.z),3.,160.);
 eye.xy+=position.xy*diameter*2.*(-eye.z)/(pixels*projectionMatrix[1][1]);
 paint=hue*(.76+.3*style)*(.45+phase*.91)*mix(.32,1.,smoothstep(4.,24.,-eye.z));
 #endif
 #else
 n.xz=facing*n.xz;
 vec3 skin=mix(vec3(.32,.134,.094),vec3(.9,.53,.36),style);
 vec3 cloth=mix(vec3(.017,.021,.068),vec3(.21,.24,.38),phase);
 if(style<.24)cloth=vec3(.33,.045,.128);
 if(style>.79)cloth=vec3(.52,.42,.55);
 if(phase<.25)cloth*=.17;
 vec3 hair=mix(vec3(.012,.008,.017),vec3(.15,.059,.03),phase*phase);
 vec3 base=tint==0.?skin:tint==1.?cloth:tint==2.?vec3(.035,.04,.09):tint==3.?hair:tint==4.?vec3(.01):tint==5.?vec3(.52,.4,.55):vec3(.32,.045,.07);
 float rim=pow(1.-abs(dot(normalize(cameraPosition-anchor.xyz),n)),3.);
 paint=base*(vec3(.075,.069,.19)+max(0.,dot(n,vec3(.25,.67,-.67)))*vec3(.32,.27,.64))
  +rim*vec3(.011,.009,.042);
 paint*=1.+.68*invite+.42*burst;
 if(lit)paint+=max(0.,n.x*side+n.y*.5)*hue*.075*(base+.15);
 if(tint==7.)paint=hue*(1.34-.52*rim+.18*n.y)+.083;
 if(tint==8.)paint=vec3(.58,.57,.72)*(.55+.22*n.y+.14*n.x);
 #if LEVEL == 3
 paint=cloth*.071;
 #endif
 #endif
 gl_Position=projectionMatrix*eye;
}
`
export const fanFragment = `
#if LEVEL < 2
uniform sampler2D lettering;
varying vec3 decal;
#endif
varying vec3 paint;
#ifdef SPRITE
varying vec2 vUv;
#endif
void main(){
 #ifdef PHONE
 vec2 q=abs(vUv);
 // Static miniature of the arch, side screens and dark stage apron.
 vec3 c=vec3(.026,.045,.23);
 if(abs(length(vec2(vUv.x,vUv.y+.14))-.24)<.04)c=vec3(.88,.56,1.);
 if(abs(q.x-.34)<.076 && q.y<.21)c=vec3(1.,.15,.51);
 if(q.y>.44||q.x>.44)c=vec3(.009);
 gl_FragColor=vec4(mix(c,vec3(.83,.92,1.),paint.x),1.);
 #elif defined(SPRITE)
 float r=dot(vUv,vUv);
 float core=exp(-r*125.)*(1.-smoothstep(85.,155.,gl_FragCoord.w*800.));
 gl_FragColor=vec4(paint,core+.029*exp(-r*27.));
 #else
 vec3 result=paint;
 #if LEVEL < 2
 if(decal.z>.5&&abs(decal.y-.5)<.48&&abs(fract(decal.x*2.)-.5)<.49){
 result=mix(result,vec3(.58,.006,.025),texture2D(lettering,decal.xy).a);
 }
 #endif
 gl_FragColor=vec4(result,1.);
 #endif
}
`
